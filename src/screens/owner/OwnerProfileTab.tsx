import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Modal,
    TextInput,
    Alert,
    Dimensions,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../../theme/theme';
import * as DocumentPicker from 'expo-document-picker';
import { supabase } from '../../services/supabase';

const { width } = Dimensions.get('window');

const AVATAR_PRESETS = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80',
];

interface LandlordProfile {
    fullName: string;
    phone: string;
    email: string;
    nic: string;
    address: string;
    avatarUrl?: string;
}

interface OwnerProfileTabProps {
    profile: LandlordProfile;
    onUpdateProfile: (updatedProfile: LandlordProfile) => void;
    onLogout: () => void;
    isDarkMode: boolean;
}

export default function OwnerProfileTab({
    profile,
    onUpdateProfile,
    onLogout,
    isDarkMode,
}: OwnerProfileTabProps) {
    const [editModalVisible, setEditModalVisible] = useState(false);
    const [passwordModalVisible, setPasswordModalVisible] = useState(false);

    // Dynamic values modals
    const [sectionModalVisible, setSectionModalVisible] = useState(false);
    const [sectionTitle, setSectionTitle] = useState('');
    const [sectionContent, setSectionContent] = useState('');

    // Edit Profile Inputs
    const [fullName, setFullName] = useState(profile.fullName);
    const [phone, setPhone] = useState(profile.phone);
    const [address, setAddress] = useState(profile.address);
    const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl || '');

    // Password fields
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handlePickAvatar = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['image/*'],
                copyToCacheDirectory: true,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const asset = result.assets[0];
                if (asset.size && asset.size > 5 * 1024 * 1024) {
                    Alert.alert('Error', 'File size exceeds the 5MB limit. Please select a smaller photo.');
                    return;
                }
                setAvatarUrl(asset.uri);
            }
        } catch (error: any) {
            Alert.alert('Error', 'Failed to pick profile picture. Please try again.');
            console.error('Avatar picker error:', error);
        }
    };

    const handleDeleteAccount = async () => {
        Alert.alert(
            'Delete Account',
            'Are you absolutely sure you want to permanently delete your owner account? This action is irreversible and will delete all your details, listings, and inquiries.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const { error: deleteError } = await supabase.rpc('delete_user');
                            if (deleteError) throw deleteError;

                            // Sign out to clear session locally
                            await supabase.auth.signOut();
                            Alert.alert('Account Deleted', 'Your account and details have been permanently deleted.', [
                                { text: 'OK', onPress: onLogout }
                            ]);
                        } catch (error: any) {
                            Alert.alert('Error', error.message || 'Failed to delete account.');
                        }
                    },
                },
            ]
        );
    };

    const handleSaveProfile = () => {
        if (!fullName.trim() || !phone.trim() || !address.trim()) {
            Alert.alert('Error', 'Please fill in all mandatory fields.');
            return;
        }

        onUpdateProfile({
            fullName: fullName.trim(),
            phone: phone.trim(),
            email: profile.email,
            nic: profile.nic,
            address: address.trim(),
            avatarUrl: avatarUrl,
        });

        Alert.alert('Success', 'Profile details updated successfully!');
        setEditModalVisible(false);
    };

    const handleChangePasswordSubmit = () => {
        if (!oldPassword || !newPassword || !confirmPassword) {
            Alert.alert('Error', 'Please fill in all fields.');
            return;
        }

        if (newPassword !== confirmPassword) {
            Alert.alert('Password Mismatch', 'New password and confirm password do not match.');
            return;
        }

        // Mock password update
        Alert.alert('Success', 'Your password was updated successfully!');
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setPasswordModalVisible(false);
    };

    const handleOpenSectionText = (type: 'payment' | 'verification' | 'support') => {
        if (type === 'payment') {
            setSectionTitle('Payment Details');
            setSectionContent('Manage your banking information for direct student transfers. Bank: Bank of Ceylon, Account: 843XXXXX20, Holder: Nimal Silva. To modify this, please contact admin support.');
        } else if (type === 'verification') {
            setSectionTitle('Verification Status');
            setSectionContent('Status: VERIFIED\n\nYour landlord credentials and NIC documentation have been audited and approved by UniStay moderators. You have full listing publication rights!');
        } else if (type === 'support') {
            setSectionTitle('Help & Support');
            setSectionContent('Having issues with room inquiries or tenant bookings? Reach us at:\n\n📧 support@unistay.lk\n📞 +94 11 234 5678\n🕒 Mon-Fri 8:00 AM - 5:00 PM');
        }
        setSectionModalVisible(true);
    };

    return (
        <ScrollView style={[styles.container, isDarkMode && { backgroundColor: '#121212' }]} showsVerticalScrollIndicator={false}>
            {/* Orange Gradient Banner */}
            <View style={styles.gradientBanner}>
                {/* Profile Info Details Block */}
                <View style={styles.avatarOutline}>
                    {profile.avatarUrl ? (
                        <Image source={{ uri: profile.avatarUrl }} style={styles.avatarImage} />
                    ) : (
                        <Ionicons name="person" size={40} color={Theme.colors.primary} />
                    )}
                </View>

                <View style={styles.topInfo}>
                    <Text style={styles.profileName}>{profile.fullName}</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>Verified Owner</Text>
                    </View>
                </View>
            </View>

            {/* General Info block */}
            <View style={[styles.detailsCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, isDarkMode && { color: '#888888' }]}>Phone</Text>
                    <Text style={[styles.detailValue, isDarkMode && { color: '#ffffff' }]}>{profile.phone}</Text>
                </View>
                <View style={[styles.divider, isDarkMode && { backgroundColor: '#2b2b2b' }]} />
                <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, isDarkMode && { color: '#888888' }]}>Email</Text>
                    <Text style={[styles.detailValue, isDarkMode && { color: '#ffffff' }]}>{profile.email}</Text>
                </View>
                <View style={[styles.divider, isDarkMode && { backgroundColor: '#2b2b2b' }]} />
                <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, isDarkMode && { color: '#888888' }]}>NIC</Text>
                    <Text style={[styles.detailValue, isDarkMode && { color: '#ffffff' }]}>{profile.nic}</Text>
                </View>
                <View style={[styles.divider, isDarkMode && { backgroundColor: '#2b2b2b' }]} />
                <View style={styles.detailRow}>
                    <Text style={[styles.detailLabel, isDarkMode && { color: '#888888' }]}>Address</Text>
                    <Text style={[styles.detailValue, isDarkMode && { color: '#ffffff' }]}>{profile.address}</Text>
                </View>
            </View>

            {/* Menu List */}
            <View style={[styles.menuCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                {/* Edit Profile */}
                <TouchableOpacity style={styles.menuItem} onPress={() => setEditModalVisible(true)}>
                    <View style={styles.menuIconWrap}>
                        <Ionicons name="create-outline" size={18} color="#f97316" />
                    </View>
                    <Text style={[styles.menuLabel, isDarkMode && { color: '#ffffff' }]}>Edit Profile</Text>
                    <Ionicons name="chevron-forward" size={16} color={Theme.colors.textPlaceholder} />
                </TouchableOpacity>

                <View style={[styles.menuSubDivider, isDarkMode && { backgroundColor: '#2b2b2b' }]} />

                {/* Change Password */}
                <TouchableOpacity style={styles.menuItem} onPress={() => setPasswordModalVisible(true)}>
                    <View style={styles.menuIconWrap}>
                        <Ionicons name="lock-closed-outline" size={18} color="#b45309" />
                    </View>
                    <Text style={[styles.menuLabel, isDarkMode && { color: '#ffffff' }]}>Change Password</Text>
                    <Ionicons name="chevron-forward" size={16} color={Theme.colors.textPlaceholder} />
                </TouchableOpacity>

                <View style={[styles.menuSubDivider, isDarkMode && { backgroundColor: '#2b2b2b' }]} />

                {/* Payment Details */}
                <TouchableOpacity style={styles.menuItem} onPress={() => handleOpenSectionText('payment')}>
                    <View style={styles.menuIconWrap}>
                        <Ionicons name="trending-up-outline" size={18} color="#2563eb" />
                    </View>
                    <Text style={[styles.menuLabel, isDarkMode && { color: '#ffffff' }]}>Payment Details</Text>
                    <Ionicons name="chevron-forward" size={16} color={Theme.colors.textPlaceholder} />
                </TouchableOpacity>

                <View style={[styles.menuSubDivider, isDarkMode && { backgroundColor: '#2b2b2b' }]} />

                {/* Verification Status */}
                <TouchableOpacity style={styles.menuItem} onPress={() => handleOpenSectionText('verification')}>
                    <View style={styles.menuIconWrap}>
                        <Ionicons name="checkmark-circle-outline" size={18} color="#10b981" />
                    </View>
                    <Text style={[styles.menuLabel, isDarkMode && { color: '#ffffff' }]}>Verification Status</Text>
                    <Ionicons name="chevron-forward" size={16} color={Theme.colors.textPlaceholder} />
                </TouchableOpacity>

                <View style={[styles.menuSubDivider, isDarkMode && { backgroundColor: '#2b2b2b' }]} />

                {/* Help & Support */}
                <TouchableOpacity style={styles.menuItem} onPress={() => handleOpenSectionText('support')}>
                    <View style={styles.menuIconWrap}>
                        <Ionicons name="help-buoy-outline" size={18} color="#6b7280" />
                    </View>
                    <Text style={[styles.menuLabel, isDarkMode && { color: '#ffffff' }]}>Help & Support</Text>
                    <Ionicons name="chevron-forward" size={16} color={Theme.colors.textPlaceholder} />
                </TouchableOpacity>
            </View>

            {/* Logout Button */}
            <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
                <Ionicons name="log-out-outline" size={18} color="#e11d48" style={{ marginRight: 6 }} />
                <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>

            {/* Delete Account Button */}
            <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
                <Ionicons name="trash-outline" size={18} color="#dc2626" style={{ marginRight: 6 }} />
                <Text style={styles.deleteButtonText}>Delete Account</Text>
            </TouchableOpacity>

            <View style={{ height: 40 }} />

            {/* Modal: Edit Profile */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={editModalVisible}
                onRequestClose={() => setEditModalVisible(false)}
            >
                <View style={[styles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
                    <View style={[styles.modalContent, isDarkMode && { backgroundColor: '#1e1e1e' }]}>
                        <View style={[styles.modalHeader, isDarkMode && { borderBottomColor: '#2b2b2b' }]}>
                            <Text style={[styles.modalHeaderTitle, isDarkMode && { color: '#ffffff' }]}>Edit Profile Info</Text>
                            <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                                <Ionicons name="close" size={24} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} />
                            </TouchableOpacity>
                        </View>

                        <Text style={[styles.inputLabel, isDarkMode && { color: '#888888' }]}>Profile Image</Text>
                        <View style={styles.avatarEditContainer}>
                            <View style={styles.avatarPreviewOutline}>
                                {avatarUrl ? (
                                    <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
                                ) : (
                                    <Ionicons name="person" size={32} color={Theme.colors.primary} />
                                )}
                            </View>
                            <TouchableOpacity
                                style={styles.changeAvatarBtn}
                                onPress={handlePickAvatar}
                            >
                                <Ionicons name="camera" size={16} color="#ffffff" style={{ marginRight: 4 }} />
                                <Text style={styles.changeAvatarBtnText}>Change Photo</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={[styles.inputLabel, isDarkMode && { color: '#888888' }]}>Full Name</Text>
                        <TextInput
                            style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                            value={fullName}
                            onChangeText={setFullName}
                        />

                        <Text style={[styles.inputLabel, isDarkMode && { color: '#888888' }]}>Phone Number</Text>
                        <TextInput
                            style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                            value={phone}
                            onChangeText={setPhone}
                        />

                        <Text style={[styles.inputLabel, isDarkMode && { color: '#888888' }]}>Property Address</Text>
                        <TextInput
                            style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                            value={address}
                            onChangeText={setAddress}
                        />

                        <View style={[styles.modalFooter, isDarkMode && { borderTopColor: '#2b2b2b' }]}>
                            <TouchableOpacity
                                style={styles.footerCancelBtn}
                                onPress={() => setEditModalVisible(false)}
                            >
                                <Text style={styles.footerCancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.footerSaveBtn}
                                onPress={handleSaveProfile}
                            >
                                <Text style={styles.footerSaveText}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Modal: Change Password */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={passwordModalVisible}
                onRequestClose={() => setPasswordModalVisible(false)}
            >
                <View style={[styles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
                    <View style={[styles.modalContent, isDarkMode && { backgroundColor: '#1e1e1e' }]}>
                        <View style={[styles.modalHeader, isDarkMode && { borderBottomColor: '#2b2b2b' }]}>
                            <Text style={[styles.modalHeaderTitle, isDarkMode && { color: '#ffffff' }]}>Change Password</Text>
                            <TouchableOpacity onPress={() => setPasswordModalVisible(false)}>
                                <Ionicons name="close" size={24} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} />
                            </TouchableOpacity>
                        </View>

                        <Text style={[styles.inputLabel, isDarkMode && { color: '#888888' }]}>Current Password</Text>
                        <TextInput
                            style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                            secureTextEntry
                            value={oldPassword}
                            onChangeText={setOldPassword}
                        />

                        <Text style={[styles.inputLabel, isDarkMode && { color: '#888888' }]}>New Password</Text>
                        <TextInput
                            style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                            secureTextEntry
                            value={newPassword}
                            onChangeText={setNewPassword}
                        />

                        <Text style={[styles.inputLabel, isDarkMode && { color: '#888888' }]}>Confirm New Password</Text>
                        <TextInput
                            style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                            secureTextEntry
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                        />

                        <View style={[styles.modalFooter, isDarkMode && { borderTopColor: '#2b2b2b' }]}>
                            <TouchableOpacity
                                style={styles.footerCancelBtn}
                                onPress={() => setPasswordModalVisible(false)}
                            >
                                <Text style={styles.footerCancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.footerSaveBtn}
                                onPress={handleChangePasswordSubmit}
                            >
                                <Text style={styles.footerSaveText}>Update</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Modal: Section Information */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={sectionModalVisible}
                onRequestClose={() => setSectionModalVisible(false)}
            >
                <View style={[styles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
                    <View style={[styles.modalContent, isDarkMode && { backgroundColor: '#1e1e1e' }]}>
                        <View style={[styles.modalHeader, { borderBottomWidth: 0 }]}>
                            <Text style={[styles.modalHeaderTitle, isDarkMode && { color: '#ffffff' }]}>{sectionTitle}</Text>
                            <TouchableOpacity onPress={() => setSectionModalVisible(false)}>
                                <Ionicons name="close" size={24} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.sectionBody}>
                            <Text style={[styles.sectionBodyText, isDarkMode && { color: '#ffffff' }]}>{sectionContent}</Text>
                        </View>

                        <TouchableOpacity
                            style={[styles.footerSaveBtn, { width: '100%', marginTop: 20 }]}
                            onPress={() => setSectionModalVisible(false)}
                        >
                            <Text style={styles.footerSaveText}>Done</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8faf9',
    },
    gradientBanner: {
        backgroundColor: '#f59e0b',
        height: 140,
        paddingHorizontal: 20,
        justifyContent: 'flex-end',
        paddingBottom: 24,
        position: 'relative',
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
    },
    avatarOutline: {
        position: 'absolute',
        bottom: 24,
        left: 20,
        width: 64,
        height: 64,
        borderRadius: 16,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#e2ece7',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 3,
    },
    topInfo: {
        marginLeft: 80,
    },
    profileName: {
        fontFamily: Theme.fonts.heading,
        fontSize: 22,
        fontWeight: 'bold',
        color: '#ffffff',
    },
    badge: {
        backgroundColor: '#fffbeb',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        alignSelf: 'flex-start',
        marginTop: 4,
    },
    badgeText: {
        fontSize: 10,
        color: '#d97706',
        fontWeight: 'bold',
    },
    detailsCard: {
        margin: 20,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        padding: 16,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
    },
    detailLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textMuted,
    },
    detailValue: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: Theme.colors.textDark,
        fontWeight: '700',
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f2',
        marginVertical: 4,
    },
    menuCard: {
        marginHorizontal: 20,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        paddingVertical: 8,
        paddingHorizontal: 16,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
    },
    menuIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 10,
        backgroundColor: '#f8faf9',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    menuLabel: {
        flex: 1,
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 13,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    menuSubDivider: {
        height: 1,
        backgroundColor: '#f1f5f2',
    },
    logoutButton: {
        marginHorizontal: 20,
        marginTop: 24,
        marginBottom: 20,
        height: 48,
        backgroundColor: '#fff1f2',
        borderWidth: 1,
        borderColor: '#ffe4e6',
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoutText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: '#e11d48',
        fontWeight: '700',
    },
    deleteButton: {
        marginHorizontal: 20,
        marginTop: 8,
        marginBottom: 20,
        height: 48,
        backgroundColor: '#fef2f2',
        borderWidth: 1,
        borderColor: '#fee2e2',
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    deleteButtonText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: '#dc2626',
        fontWeight: '700',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 24,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f2',
        paddingBottom: 14,
        marginBottom: 16,
    },
    modalHeaderTitle: {
        fontFamily: Theme.fonts.heading,
        fontSize: 18,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
    },
    inputLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 13,
        color: Theme.colors.textDark,
        fontWeight: '600',
        marginBottom: 6,
        marginTop: 10,
    },
    textInput: {
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        backgroundColor: '#f9fbf9',
        borderRadius: 10,
        height: 44,
        paddingHorizontal: 12,
        fontSize: 13,
        color: Theme.colors.textDark,
        fontFamily: Theme.fonts.body,
    },
    modalFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    footerCancelBtn: {
        flex: 1,
        height: 48,
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    footerCancelText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 14,
        color: Theme.colors.textMuted,
    },
    footerSaveBtn: {
        flex: 1,
        height: 48,
        backgroundColor: Theme.colors.primary,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    footerSaveText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: '#ffffff',
        fontWeight: '700',
    },
    sectionBodyText: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textMuted,
        lineHeight: 20,
    },
    sectionBody: {
        marginTop: 10,
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 35,
        resizeMode: 'cover',
    },
    avatarEditContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatarPreviewOutline: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#f1f5f2',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#e2ece7',
    },
    changeAvatarBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Theme.colors.primary,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        marginLeft: 16,
    },
    changeAvatarBtnText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: '#ffffff',
        fontWeight: '700',
    },
});
