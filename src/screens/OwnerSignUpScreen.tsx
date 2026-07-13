import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { Theme } from '../theme/theme';
import { supabase } from '../services/supabase';

const { width } = Dimensions.get('window');

interface OwnerSignUpScreenProps {
    onBack: () => void;
    onSignUpSuccess: (session: any) => void;
}

export default function OwnerSignUpScreen({ onBack, onSignUpSuccess }: OwnerSignUpScreenProps) {
    const [fullName, setFullName] = useState('');
    const [nicNumber, setNicNumber] = useState('');
    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [whatsApp, setWhatsApp] = useState('');
    const [propertyAddress, setPropertyAddress] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Interactive File Upload State
    const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
    const [profileImageUri, setProfileImageUri] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(false);

    const handlePickProfileImage = async () => {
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
                setProfileImageUri(asset.uri);
                Alert.alert('Image Selected', 'Profile image has been attached successfully.');
            }
        } catch (error: any) {
            Alert.alert('Error', 'Failed to pick profile image. Please try again.');
            console.error('Profile image picker error:', error);
        }
    };

    const handleDocumentPick = async () => {
        try {
            setUploading(true);
            const result = await DocumentPicker.getDocumentAsync({
                type: ['image/*', 'application/pdf'],
                copyToCacheDirectory: true,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const asset = result.assets[0];

                // Enforce 5MB limit (5 * 1024 * 1024 bytes)
                if (asset.size && asset.size > 5 * 1024 * 1024) {
                    Alert.alert('Error', 'File size exceeds the 5MB limit. Please select a smaller file.');
                    return;
                }

                setUploadedFileName(asset.name);
                Alert.alert('File Selected', `${asset.name} has been attached successfully.`);
            }
        } catch (error: any) {
            Alert.alert('Error', 'Failed to select document. Please try again.');
            console.error('Document picker error:', error);
        } finally {
            setUploading(false);
        }
    };

    const handleSignUp = async () => {
        // Validate inputs
        if (
            !fullName.trim() ||
            !nicNumber.trim() ||
            !email.trim() ||
            !phoneNumber.trim() ||
            !propertyAddress.trim() ||
            !password ||
            !confirmPassword
        ) {
            Alert.alert('Error', 'Please fill in all required fields.');
            return;
        }

        if (!uploadedFileName) {
            Alert.alert('Error', 'Please upload your NIC or ownership proof document.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match.');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Error', 'Password should be at least 6 characters.');
            return;
        }

        setLoading(true);
        try {
            // 1. Sign up user via Supabase Auth (database trigger automatically creates profile and owner_details)
            const { data: authData, error: authErr } = await supabase.auth.signUp({
                email: email.trim(),
                password: password,
                options: {
                    data: {
                        full_name: fullName.trim(),
                        phone_number: phoneNumber.trim(),
                        role: 'owner',
                        nic_number: nicNumber.trim(),
                        whatsapp_number: whatsApp.trim() || null,
                        property_address: propertyAddress.trim(),
                        avatar_url: profileImageUri || '',
                    },
                },
            });

            if (authErr) throw authErr;
            if (!authData.user) throw new Error('Sign up failed.');

            Alert.alert('Registration Submitted', 'Your Owner account was created under review! We will send you an SMS once verified.', [
                { text: 'OK', onPress: () => onSignUpSuccess(authData.session) },
            ]);
        } catch (error: any) {
            Alert.alert('Registration Failed', error.message || 'An error occurred.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Top Navigation Back Action */}
            <View style={styles.topMenuBar}>
                <TouchableOpacity style={styles.backButton} onPress={onBack}>
                    <Ionicons name="arrow-back" size={20} color={Theme.colors.textMuted} />
                    <Text style={styles.backButtonText}>Back</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {/* Header */}
                    <View style={styles.headerRow}>
                        <View style={styles.iconCircle}>
                            <Ionicons name="business" size={24} color="#d97706" />
                        </View>
                        <View style={styles.headerTitles}>
                            <Text style={styles.headline}>Owner Sign Up</Text>
                            <Text style={styles.subhead}>List your property, reach students</Text>
                        </View>
                    </View>

                    {/* Inputs */}
                    <View style={styles.form}>
                        {/* Profile Image Picker Widget */}
                        <Text style={{ fontFamily: Theme.fonts.bodyMedium, fontSize: 13, color: Theme.colors.textDark, fontWeight: '600', marginBottom: 8, marginTop: 4 }}>
                            Profile Picture *
                        </Text>
                        <View style={styles.avatarPickerRow}>
                            <View style={styles.avatarPreview}>
                                {profileImageUri ? (
                                    <Image source={{ uri: profileImageUri }} style={styles.avatarImg} />
                                ) : (
                                    <Ionicons name="person" size={24} color={Theme.colors.textMuted} />
                                )}
                            </View>
                            <TouchableOpacity style={styles.pickAvatarBtn} onPress={handlePickProfileImage}>
                                <Ionicons name="camera-outline" size={16} color="#ffffff" style={{ marginRight: 4 }} />
                                <Text style={{ color: '#ffffff', fontSize: 12, fontFamily: Theme.fonts.bodyBold, fontWeight: '700' }}>Choose Photo</Text>
                            </TouchableOpacity>
                        </View>

                        <TextInput
                            style={styles.input}
                            placeholder="Full Name"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={fullName}
                            onChangeText={setFullName}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="NIC Number"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={nicNumber}
                            onChangeText={setNicNumber}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Email Address"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Phone Number"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={phoneNumber}
                            onChangeText={setPhoneNumber}
                            keyboardType="phone-pad"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="WhatsApp (optional)"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={whatsApp}
                            onChangeText={setWhatsApp}
                            keyboardType="phone-pad"
                        />

                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Property Address"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={propertyAddress}
                            onChangeText={setPropertyAddress}
                            multiline
                            numberOfLines={3}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Password"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            autoCapitalize="none"
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Confirm Password"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={confirmPassword}
                            onChangeText={setConfirmPassword}
                            secureTextEntry
                            autoCapitalize="none"
                        />

                        {/* Dashed Border Doc Upload Component */}
                        <TouchableOpacity
                            style={[
                                styles.uploadContainer,
                                uploadedFileName ? styles.uploadContainerActive : null,
                            ]}
                            onPress={handleDocumentPick}
                            disabled={uploading}
                        >
                            {uploading ? (
                                <ActivityIndicator color={Theme.colors.primary} size="small" />
                            ) : (
                                <View style={styles.uploadBody}>
                                    <Feather
                                        name={uploadedFileName ? 'check-circle' : 'upload'}
                                        size={22}
                                        color={uploadedFileName ? Theme.colors.primary : Theme.colors.textMuted}
                                    />
                                    <View style={styles.uploadTexts}>
                                        <Text style={styles.uploadTitle}>
                                            {uploadedFileName ? uploadedFileName : 'Upload NIC / Ownership Proof'}
                                        </Text>
                                        <Text style={styles.uploadSubt}>
                                            {uploadedFileName ? 'Click to replace attached document' : 'JPG, PNG or PDF · max 5MB'}
                                        </Text>
                                    </View>
                                </View>
                            )}
                        </TouchableOpacity>

                        {/* Warn Banner Description */}
                        <View style={styles.alertBanner}>
                            <Feather name="alert-circle" size={18} color="#b45309" style={styles.bannerIcon} />
                            <Text style={styles.alertText}>
                                Your account will be reviewed within 24 hours. You will receive an SMS once approved. Note: A 3.0% commission is deducted from listing monthly rent. Students get this service entirely free.
                            </Text>
                        </View>

                        {/* Submit Button */}
                        <TouchableOpacity
                            style={styles.submitButton}
                            onPress={handleSignUp}
                            disabled={loading || uploading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#ffffff" size="small" />
                            ) : (
                                <Text style={styles.submitButtonText}>Register as Owner</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    topMenuBar: {
        paddingHorizontal: 20,
        paddingTop: 15,
        paddingBottom: 5,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    backButtonText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 14,
        color: Theme.colors.textMuted,
        marginLeft: 6,
        fontWeight: '600',
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: width * 0.06,
        paddingTop: 15,
        paddingBottom: 40,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 25,
    },
    iconCircle: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: '#fef3c7',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    headerTitles: {
        flex: 1,
    },
    headline: {
        fontFamily: Theme.fonts.heading,
        fontSize: 22,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
        marginBottom: 4,
    },
    subhead: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textMuted,
    },
    avatarPickerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatarPreview: {
        width: 54,
        height: 54,
        borderRadius: 27,
        backgroundColor: '#eef2f0',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
    },
    avatarImg: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    pickAvatarBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Theme.colors.primary,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        marginLeft: 14,
    },
    form: {
        width: '100%',
    },
    input: {
        fontFamily: Theme.fonts.body,
        fontSize: 14,
        height: 55,
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 12,
        paddingHorizontal: 16,
        justifyContent: 'center',
        backgroundColor: '#f8faf9',
        color: Theme.colors.textDark,
        marginBottom: 14,
    },
    textArea: {
        height: 80,
        paddingTop: 15,
        textAlignVertical: 'top',
    },
    uploadContainer: {
        width: '100%',
        height: 80,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: Theme.colors.borderLight,
        borderStyle: 'dashed',
        backgroundColor: '#f8faf9',
        justifyContent: 'center',
        paddingHorizontal: 16,
        marginBottom: 16,
    },
    uploadContainerActive: {
        borderColor: '#b2d8c3',
        backgroundColor: '#f1faf5',
        borderStyle: 'solid',
    },
    uploadBody: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    uploadTexts: {
        flex: 1,
        marginLeft: 12,
    },
    uploadTitle: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 14,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    uploadSubt: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    alertBanner: {
        flexDirection: 'row',
        backgroundColor: '#fffbeb',
        borderColor: '#fef3c7',
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
        marginBottom: 20,
        alignItems: 'flex-start',
    },
    bannerIcon: {
        marginRight: 10,
        marginTop: 2,
    },
    alertText: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: '#b45309',
        flex: 1,
        lineHeight: 18,
    },
    submitButton: {
        backgroundColor: Theme.colors.primary,
        width: '100%',
        height: 55,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 3,
        marginTop: 10,
    },
    submitButtonText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 15,
        color: '#ffffff',
        fontWeight: '600',
    },
});
