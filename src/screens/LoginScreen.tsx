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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Theme } from '../theme/theme';
import { supabase } from '../services/supabase';

const { width } = Dimensions.get('window');

interface LoginScreenProps {
    onNavigateToStudentSignUp: () => void;
    onNavigateToOwnerSignUp: () => void;
    onNavigateToAdminPortal: () => void;
    onLoginSuccess: (role: 'student' | 'owner' | 'admin') => void;
}

export default function LoginScreen({
    onNavigateToStudentSignUp,
    onNavigateToOwnerSignUp,
    onNavigateToAdminPortal,
    onLoginSuccess,
}: LoginScreenProps) {
    const [userType, setUserType] = useState<'student' | 'owner'>('student');
    const [identifier, setIdentifier] = useState(''); // Email or phone
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async () => {
        if (!identifier.trim() || !password) {
            Alert.alert('Error', 'Please fill in all fields.');
            return;
        }

        setLoading(true);
        try {
            let emailToUse = identifier.trim();

            // Setup phone login workaround
            if (!emailToUse.includes('@')) {
                const { data: profile, error: profileErr } = await supabase
                    .from('profiles')
                    .select('email')
                    .eq('phone_number', emailToUse)
                    .single();

                if (profileErr || !profile) {
                    throw new Error('No profile matches this phone number.');
                }
                emailToUse = profile.email;
            }

            const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
                email: emailToUse,
                password,
            });

            if (authErr) throw authErr;
            if (!authData.user) throw new Error('Authentication failed.');

            // Fetch user profile to verify role
            const { data: profileData, error: profileErr } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', authData.user.id)
                .single();

            if (profileErr || !profileData) {
                throw new Error('Failed to find user profile.');
            }

            const finalRole = profileData.role as 'student' | 'owner' | 'admin';

            // Verify they are logging in from the correct tab
            if (finalRole !== 'admin' && finalRole !== userType) {
                // Sign out if role mismatch
                await supabase.auth.signOut();
                throw new Error(`This account is registered as a ${finalRole}. Please select the correct tab.`);
            }

            onLoginSuccess(finalRole);
        } catch (error: any) {
            let userMsg = error.message || 'An error occurred.';
            if (userMsg.includes('Invalid login credentials') || userMsg === 'Invalid login credentials') {
                userMsg = 'Incorrect email or password. Please check your credentials and try again.';
            }
            Alert.alert('Login Failed', userMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {/* Header Branded Icon */}
                    <View style={styles.headerContainer}>
                        <View style={styles.appLogoBox}>
                            <Ionicons name="home" size={28} color="#ffffff" />
                        </View>
                        <Text style={styles.welcomeTitle}>Welcome Back</Text>
                        <Text style={styles.welcomeSubtitle}>Sign in to your UniStay account</Text>
                    </View>

                    {/* Segmented Selection Tab */}
                    <View style={styles.segmentedContainer}>
                        <TouchableOpacity
                            style={[
                                styles.segmentButton,
                                userType === 'student' && styles.segmentButtonActive,
                            ]}
                            onPress={() => setUserType('student')}
                        >
                            <Text
                                style={[
                                    styles.segmentText,
                                    userType === 'student' && styles.segmentTextActive,
                                ]}
                            >
                                🎓 Student
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.segmentButton,
                                userType === 'owner' && styles.segmentButtonActive,
                            ]}
                            onPress={() => setUserType('owner')}
                        >
                            <Text
                                style={[
                                    styles.segmentText,
                                    userType === 'owner' && styles.segmentTextActive,
                                ]}
                            >
                                🏠 Owner
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* User inputs */}
                    <View style={styles.formContainer}>
                        <View style={styles.inputWrapper}>
                            <TextInput
                                style={styles.input}
                                placeholder="Email or phone number"
                                placeholderTextColor={Theme.colors.textPlaceholder}
                                value={identifier}
                                onChangeText={setIdentifier}
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>

                        <View style={styles.inputWrapper}>
                            <TextInput
                                style={[styles.input, { paddingRight: 50 }]}
                                placeholder="Password"
                                placeholderTextColor={Theme.colors.textPlaceholder}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                                autoCapitalize="none"
                            />
                            <TouchableOpacity
                                style={styles.eyeIcon}
                                onPress={() => setShowPassword(!showPassword)}
                            >
                                <Feather
                                    name={showPassword ? 'eye-off' : 'eye'}
                                    size={20}
                                    color={Theme.colors.textMuted}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Forgot Password Link */}
                        <TouchableOpacity
                            style={styles.forgotPasswordContainer}
                            onPress={() => Alert.alert('Forgot Password', 'Password recovery instructions have been sent to your email.')}
                        >
                            <Text style={styles.forgotPasswordText}>Forgot password?</Text>
                        </TouchableOpacity>

                        {/* Main Submission Button */}
                        <TouchableOpacity
                            style={styles.submitButton}
                            onPress={handleLogin}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#ffffff" size="small" />
                            ) : (
                                <Text style={styles.submitButtonText}>
                                    Sign In as {userType === 'student' ? 'Student' : 'Owner'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Divider OR */}
                    <View style={styles.dividerRow}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>OR</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Sign Up Actions */}
                    <View style={styles.signUpOptionsRow}>
                        <TouchableOpacity
                            style={styles.signUpBoxButton}
                            onPress={onNavigateToStudentSignUp}
                        >
                            <Ionicons name="book-outline" size={20} color={Theme.colors.primary} />
                            <Text style={styles.signUpBoxText}>Student Sign Up</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.signUpBoxButton}
                            onPress={onNavigateToOwnerSignUp}
                        >
                            <Ionicons name="business-outline" size={20} color={Theme.colors.primary} />
                            <Text style={styles.signUpBoxText}>Owner Sign Up</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Bottom Admin portal link */}
                    <TouchableOpacity
                        style={styles.adminLinkContainer}
                        onPress={onNavigateToAdminPortal}
                    >
                        <Ionicons name="shield-checkmark-outline" size={16} color={Theme.colors.textMuted} style={styles.adminIcon} />
                        <Text style={styles.adminLinkText}>Admin Portal</Text>
                    </TouchableOpacity>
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
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: width * 0.06,
        paddingTop: 60,
        paddingBottom: 40,
        alignItems: 'center',
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 35,
    },
    appLogoBox: {
        width: 58,
        height: 58,
        borderRadius: 16,
        backgroundColor: Theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: Theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 4,
    },
    welcomeTitle: {
        fontFamily: Theme.fonts.heading,
        fontSize: 30,
        color: Theme.colors.textDark,
        marginBottom: 8,
        fontWeight: 'bold',
    },
    welcomeSubtitle: {
        fontFamily: Theme.fonts.body,
        fontSize: 14,
        color: Theme.colors.textMuted,
    },
    segmentedContainer: {
        flexDirection: 'row',
        width: '100%',
        backgroundColor: '#f1f5f3',
        padding: 5,
        borderRadius: 14,
        marginBottom: 25,
    },
    segmentButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 10,
    },
    segmentButtonActive: {
        backgroundColor: '#ffffff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 2,
    },
    segmentText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 14,
        color: Theme.colors.textMuted,
    },
    segmentTextActive: {
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    formContainer: {
        width: '100%',
        marginBottom: 25,
    },
    inputWrapper: {
        width: '100%',
        height: 55,
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 12,
        marginBottom: 16,
        paddingHorizontal: 16,
        justifyContent: 'center',
        backgroundColor: '#f8faf9',
    },
    input: {
        fontFamily: Theme.fonts.body,
        fontSize: 14,
        color: Theme.colors.textDark,
        width: '100%',
        height: '100%',
    },
    eyeIcon: {
        position: 'absolute',
        right: 16,
        padding: 4,
    },
    forgotPasswordContainer: {
        alignSelf: 'flex-end',
        marginBottom: 24,
    },
    forgotPasswordText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 14,
        color: Theme.colors.primary,
        fontWeight: '600',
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
    },
    submitButtonText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 15,
        color: '#ffffff',
        fontWeight: '600',
    },
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        marginBottom: 25,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#e6ede8',
    },
    dividerText: {
        fontFamily: Theme.fonts.bodyMedium,
        color: Theme.colors.textPlaceholder,
        paddingHorizontal: 15,
        fontSize: 12,
        fontWeight: '600',
    },
    signUpOptionsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 35,
    },
    signUpBoxButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 12,
        width: '48%',
        paddingVertical: 14,
        backgroundColor: '#ffffff',
    },
    signUpBoxText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 13,
        color: Theme.colors.textDark,
        marginLeft: 8,
        fontWeight: '600',
    },
    adminLinkContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 10,
    },
    adminIcon: {
        marginRight: 6,
    },
    adminLinkText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 13,
        color: Theme.colors.textMuted,
        textDecorationLine: 'underline',
    },
});
