import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../theme/theme';

const { width } = Dimensions.get('window');

interface AdminLoginScreenProps {
    onBack: () => void;
    onLoginSuccess: () => void;
}

export default function AdminLoginScreen({ onBack, onLoginSuccess }: AdminLoginScreenProps) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [twoFactorCode, setTwoFactorCode] = useState('');

    const handleAccessDashboard = () => {
        if (!email.trim() || !password || !twoFactorCode.trim()) {
            Alert.alert('Fields Required', 'Please provide Admin Email, Password, and 2FA Code.');
            return;
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Admin verification logic
        if (
            (normalizedEmail === 'yeshravi1@gmail.com') &&
            password === '123456' &&
            twoFactorCode.trim() === '123456'
        ) {
            Alert.alert('Success', 'Admin authentication verified successfully!');
            onLoginSuccess();
        } else {
            Alert.alert(
                'Access Denied',
                'Invalid admin credentials or incorrect 2FA security key. Please check again.'
            );
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header: Back navigation */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={onBack}>
                    <Ionicons name="arrow-back" size={20} color="#156a37" />
                    <Text style={styles.backButtonText}>Back</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.keyboardView}
            >
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {/* Dark shield badge */}
                    <View style={styles.badgeContainer}>
                        <View style={styles.shieldBadge}>
                            <Ionicons name="shield-checkmark" size={32} color="#ffffff" />
                        </View>
                    </View>

                    {/* Titles */}
                    <Text style={styles.pageTitle}>Admin Portal</Text>
                    <Text style={styles.pageSubtitle}>Restricted access — UniStay administrators only</Text>

                    {/* Inputs */}
                    <View style={styles.form}>
                        {/* Admin Email */}
                        <View style={styles.inputWrapper}>
                            <Ionicons
                                name="lock-closed-outline"
                                size={18}
                                color={Theme.colors.textPlaceholder}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                placeholder="Admin Email"
                                placeholderTextColor={Theme.colors.textPlaceholder}
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>

                        {/* Admin Password */}
                        <View style={styles.inputWrapper}>
                            <Ionicons
                                name="key-outline"
                                size={18}
                                color={Theme.colors.textPlaceholder}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                placeholder="Admin Password"
                                placeholderTextColor={Theme.colors.textPlaceholder}
                                secureTextEntry
                                value={password}
                                onChangeText={setPassword}
                                autoCapitalize="none"
                            />
                        </View>

                        {/* 2FA Code */}
                        <View style={styles.inputWrapper}>
                            <Ionicons
                                name="key-outline"
                                size={18}
                                color={Theme.colors.textPlaceholder}
                                style={styles.inputIcon}
                            />
                            <TextInput
                                style={styles.textInput}
                                placeholder="2FA Code"
                                placeholderTextColor={Theme.colors.textPlaceholder}
                                value={twoFactorCode}
                                onChangeText={setTwoFactorCode}
                                autoCapitalize="none"
                                keyboardType="numeric"
                            />
                        </View>
                    </View>

                    {/* Access Action button */}
                    <TouchableOpacity style={styles.submitBtn} onPress={handleAccessDashboard}>
                        <Text style={styles.submitBtnText}>Access Admin Dashboard</Text>
                    </TouchableOpacity>

                    {/* Unauthorized Warning Panel */}
                    <View style={styles.warningBox}>
                        <Ionicons name="alert-circle-outline" size={16} color="#ef4444" style={{ marginRight: 8 }} />
                        <Text style={styles.warningText}>
                            Unauthorized access attempts are logged and reported.
                        </Text>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8faf9',
    },
    header: {
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 5,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 8,
    },
    backButtonText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 14,
        color: '#156a37',
        marginLeft: 6,
        fontWeight: '600',
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: width * 0.08,
        paddingTop: 20,
        paddingBottom: 40,
        alignItems: 'center',
    },
    badgeContainer: {
        alignItems: 'center',
        marginVertical: 14,
    },
    shieldBadge: {
        width: 68,
        height: 68,
        backgroundColor: '#0b1c13',
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
        elevation: 3,
    },
    pageTitle: {
        fontFamily: Theme.fonts.heading,
        fontSize: 26,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
        textAlign: 'center',
    },
    pageSubtitle: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textMuted,
        textAlign: 'center',
        marginTop: 6,
        marginBottom: 28,
    },
    form: {
        width: '100%',
        marginBottom: 20,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        height: 52,
        borderWidth: 1,
        borderColor: '#e2ece7',
        borderRadius: 14,
        marginBottom: 14,
        paddingHorizontal: 16,
        backgroundColor: '#ffffff',
    },
    inputIcon: {
        marginRight: 10,
    },
    textInput: {
        flex: 1,
        fontFamily: Theme.fonts.body,
        fontSize: 14,
        color: Theme.colors.textDark,
        height: '100%',
    },
    submitBtn: {
        width: '100%',
        height: 52,
        backgroundColor: '#0b1c13',
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 5,
        elevation: 2,
    },
    submitBtnText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        fontWeight: 'bold',
        color: '#ffffff',
    },
    warningBox: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        borderWidth: 1,
        borderColor: '#fca5a5',
        backgroundColor: '#fff5f5',
        borderRadius: 14,
        paddingVertical: 12,
        paddingHorizontal: 14,
        marginTop: 22,
    },
    warningText: {
        flex: 1,
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: '#ef4444',
        lineHeight: 16,
    },
});
