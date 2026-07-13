import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Switch,
    Alert,
    Dimensions,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Theme } from '../theme/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../services/supabase';

const { width } = Dimensions.get('window');

interface SettingsScreenProps {
    isDarkMode?: boolean;
    onToggleDarkMode?: (value: boolean) => void;
}

export default function SettingsScreen({ isDarkMode = false, onToggleDarkMode }: SettingsScreenProps) {
    // Interactive state for all toggles
    const [pushNotifications, setPushNotifications] = useState(true);
    const [emailAlerts, setEmailAlerts] = useState(false);
    const [locationAccess, setLocationAccess] = useState(true);
    const [loading, setLoading] = useState(false);

    const handleChangePassword = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user || !user.email) {
                Alert.alert('Error', 'No logged-in user session found.');
                return;
            }

            const { error } = await supabase.auth.resetPasswordForEmail(user.email);
            if (error) throw error;

            Alert.alert(
                'Success',
                `A password reset email has been sent successfully to ${user.email}. Please follow the link in your email to change your password.`
            );
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to send password reset email.');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        Alert.alert(
            'Delete Account',
            'Are you absolutely sure you want to permanently delete your account? This action is irreversible and will delete all your details, listings, and inquiries.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            setLoading(true);
                            // Call RPC function to delete current user and cascade delete properties
                            const { error: deleteError } = await supabase.rpc('delete_user');
                            if (deleteError) throw deleteError;

                            // Sign out to clear session locally
                            await supabase.auth.signOut();
                            Alert.alert('Account Deleted', 'Your account and details have been permanently deleted.');
                        } catch (error: any) {
                            Alert.alert('Error', error.message || 'Failed to delete account.');
                        } finally {
                            setLoading(false);
                        }
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={[styles.container, isDarkMode && { backgroundColor: '#121212' }]} edges={['bottom']}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Title Section */}
                <View style={styles.titleSection}>
                    <Text style={[styles.screenTitle, isDarkMode && { color: '#ffffff' }]}>Settings</Text>
                    <Text style={[styles.screenSub, isDarkMode && { color: '#888888' }]}>Manage your preferences</Text>
                </View>

                {/* Section Appearance */}
                <Text style={[styles.groupLabel, isDarkMode && { color: '#888888' }]}>APPEARANCE</Text>
                <View style={[styles.settingCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <View style={[styles.rowItem, isDarkMode && { borderBottomColor: '#2b2b2b' }]}>
                        <View style={styles.rowLeft}>
                            <Text style={[styles.rowTitle, isDarkMode && { color: '#ffffff' }]}>Dark Mode</Text>
                            <Text style={[styles.rowDesc, isDarkMode && { color: '#888888' }]}>Switch to dark theme</Text>
                        </View>
                        <Switch
                            trackColor={{ false: '#d1d5db', true: '#b2d8c3' }}
                            thumbColor={isDarkMode ? Theme.colors.primary : '#f4f3f4'}
                            onValueChange={(val) => {
                                if (onToggleDarkMode) {
                                    onToggleDarkMode(val);
                                }
                            }}
                            value={isDarkMode}
                        />
                    </View>
                </View>

                {/* Section Notifications */}
                <Text style={[styles.groupLabel, isDarkMode && { color: '#888888' }]}>NOTIFICATIONS</Text>
                <View style={[styles.settingCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <View style={[styles.rowItem, isDarkMode && { borderBottomColor: '#2b2b2b' }]}>
                        <View style={styles.rowLeft}>
                            <Text style={[styles.rowTitle, isDarkMode && { color: '#ffffff' }]}>Push Notifications</Text>
                            <Text style={[styles.rowDesc, isDarkMode && { color: '#888888' }]}>New listings & updates</Text>
                        </View>
                        <Switch
                            trackColor={{ false: '#d1d5db', true: '#b2d8c3' }}
                            thumbColor={pushNotifications ? Theme.colors.primary : '#f4f3f4'}
                            onValueChange={setPushNotifications}
                            value={pushNotifications}
                        />
                    </View>

                    <View style={[styles.rowItem, isDarkMode && { borderBottomColor: '#2b2b2b' }, { borderBottomWidth: 0, marginTop: 10 }]}>
                        <View style={styles.rowLeft}>
                            <Text style={[styles.rowTitle, isDarkMode && { color: '#ffffff' }]}>Email Alerts</Text>
                            <Text style={[styles.rowDesc, isDarkMode && { color: '#888888' }]}>Listings matching your criteria</Text>
                        </View>
                        <Switch
                            trackColor={{ false: '#d1d5db', true: '#b2d8c3' }}
                            thumbColor={emailAlerts ? Theme.colors.primary : '#f4f3f4'}
                            onValueChange={setEmailAlerts}
                            value={emailAlerts}
                        />
                    </View>
                </View>

                {/* Section Privacy */}
                <Text style={[styles.groupLabel, isDarkMode && { color: '#888888' }]}>PRIVACY & LOCATION</Text>
                <View style={[styles.settingCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <View style={[styles.rowItem, isDarkMode && { borderBottomColor: '#2b2b2b' }]}>
                        <View style={styles.rowLeft}>
                            <Text style={[styles.rowTitle, isDarkMode && { color: '#ffffff' }]}>Location Access</Text>
                            <Text style={[styles.rowDesc, isDarkMode && { color: '#888888' }]}>Find nearby boardings</Text>
                        </View>
                        <Switch
                            trackColor={{ false: '#d1d5db', true: '#b2d8c3' }}
                            thumbColor={locationAccess ? Theme.colors.primary : '#f4f3f4'}
                            onValueChange={setLocationAccess}
                            value={locationAccess}
                        />
                    </View>
                </View>

                {/* Language Dropdown Select */}
                <Text style={[styles.groupLabel, isDarkMode && { color: '#888888' }]}>LANGUAGE</Text>
                <View style={[styles.settingCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <TouchableOpacity
                        style={styles.rowItemDropdown}
                        onPress={() => Alert.alert('App Language', 'Available languages: English, Sinhalese, Tamil.')}
                    >
                        <View style={styles.rowLeft}>
                            <Text style={[styles.rowTitle, isDarkMode && { color: '#ffffff' }]}>App Language</Text>
                            <Text style={[styles.rowDesc, isDarkMode && { color: '#888888' }]}>English</Text>
                        </View>
                        <View style={[styles.dropdownBadge, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#3d3d3d' }]}>
                            <Text style={[styles.dropdownText, isDarkMode && { color: '#ffffff' }]}>English</Text>
                            <Ionicons name="chevron-down" size={14} color={Theme.colors.textMuted} style={{ marginLeft: 4 }} />
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Section Account Verification */}
                <Text style={[styles.groupLabel, isDarkMode && { color: '#888888' }]}>ACCOUNT</Text>
                <View style={[styles.settingCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <TouchableOpacity
                        style={[styles.rowItem, isDarkMode && { borderBottomColor: '#2b2b2b' }]}
                        onPress={handleChangePassword}
                        disabled={loading}
                    >
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.rowTitle, isDarkMode && { color: '#ffffff' }]}>Change Password</Text>
                            <Text style={[styles.rowDesc, isDarkMode && { color: '#888888' }]}>Update your password</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={Theme.colors.textMuted} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.rowItem, isDarkMode && { borderBottomColor: '#2b2b2b' }, { borderBottomWidth: 0, marginTop: 10 }]}
                        onPress={handleDeleteAccount}
                        disabled={loading}
                    >
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.rowTitle, isDarkMode && { color: '#ffffff' }]}>Delete Account</Text>
                            <Text style={[styles.rowDesc, isDarkMode && { color: '#888888' }]}>Permanently remove account</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#dc2626" />
                    </TouchableOpacity>
                </View>

                {/* App Version Info Card Footer */}
                <View style={[styles.infoBanner, isDarkMode && { backgroundColor: '#143323', borderColor: '#1b5a3a' }]}>
                    <Text style={[styles.infoTitle, isDarkMode && { color: '#ffffff' }]}>UniStay v1.0.0</Text>
                    <Text style={[styles.infoSubtitle, isDarkMode && { color: '#a3bfae' }]}>Made for Sri Lankan university students</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    titleSection: {
        marginTop: 15,
        marginBottom: 20,
    },
    screenTitle: {
        fontFamily: Theme.fonts.heading,
        fontSize: 26,
        color: Theme.colors.textDark,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    screenSub: {
        fontFamily: Theme.fonts.body,
        fontSize: 14,
        color: Theme.colors.textMuted,
    },
    groupLabel: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        fontWeight: '700',
        color: Theme.colors.textMuted,
        letterSpacing: 1,
        marginBottom: 10,
        marginTop: 10,
    },
    settingCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 6,
        elevation: 1,
    },
    rowItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f2',
        paddingBottom: 10,
    },
    rowItemDropdown: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    rowLeft: {
        flex: 1,
    },
    rowTitle: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 14,
        color: Theme.colors.textDark,
        fontWeight: '600',
        marginBottom: 4,
    },
    rowDesc: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
    },
    dropdownBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#f8faf9',
    },
    dropdownText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 13,
        color: Theme.colors.textDark,
    },
    infoBanner: {
        borderWidth: 1,
        borderColor: '#e8f3ee',
        borderRadius: 16,
        paddingVertical: 16,
        paddingHorizontal: 12,
        backgroundColor: '#f3faf6',
        alignItems: 'center',
        marginTop: 20,
    },
    infoTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: Theme.colors.primary,
        fontWeight: '700',
        marginBottom: 2,
    },
    infoSubtitle: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
    },
});
