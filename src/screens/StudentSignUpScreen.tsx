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
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../theme/theme';
import { supabase } from '../services/supabase';

const { width } = Dimensions.get('window');

interface StudentSignUpScreenProps {
    onBack: () => void;
    onSignUpSuccess: () => void;
}

const PREFERENCE_OPTIONS = [
    { label: 'Single Room', value: 'single_room' },
    { label: 'Shared Room', value: 'shared_room' },
    { label: 'Boys Only', value: 'boys_only' },
    { label: 'Girls Only', value: 'girls_only' },
    { label: 'Mixed', value: 'mixed' },
    { label: 'Any', value: 'any' },
];

export default function StudentSignUpScreen({ onBack, onSignUpSuccess }: StudentSignUpScreenProps) {
    const [fullName, setFullName] = useState('');
    const [university, setUniversity] = useState('');
    const [faculty, setFaculty] = useState('');
    const [studentId, setStudentId] = useState('');
    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    const togglePreference = (val: string) => {
        if (selectedPreferences.includes(val)) {
            setSelectedPreferences(selectedPreferences.filter((p) => p !== val));
        } else {
            setSelectedPreferences([...selectedPreferences, val]);
        }
    };

    const handleSignUp = async () => {
        // Validate inputs
        if (
            !fullName.trim() ||
            !university.trim() ||
            !faculty.trim() ||
            !email.trim() ||
            !phoneNumber.trim() ||
            !password ||
            !confirmPassword
        ) {
            Alert.alert('Error', 'Please fill in all required fields.');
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
            // 1. Sign up user via Supabase Auth
            const { data: authData, error: authErr } = await supabase.auth.signUp({
                email: email.trim(),
                password: password,
                options: {
                    data: {
                        full_name: fullName.trim(),
                        phone_number: phoneNumber.trim(),
                        role: 'student',
                    },
                },
            });

            if (authErr) throw authErr;
            if (!authData.user) throw new Error('Sign up failed.');

            // 2. Insert into student_details table
            const { error: detailsErr } = await supabase.from('student_details').insert({
                id: authData.user.id,
                university: university.trim(),
                faculty: faculty.trim(),
                student_id: studentId.trim() || null,
                preferred_room_types: selectedPreferences,
            });

            if (detailsErr) throw detailsErr;

            Alert.alert('Success', 'Student Account Created Successfully! Welcome to UniStay.', [
                { text: 'OK', onPress: onSignUpSuccess },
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
                            <Ionicons name="book" size={24} color={Theme.colors.primary} />
                        </View>
                        <View style={styles.headerTitles}>
                            <Text style={styles.headline}>Student Sign Up</Text>
                            <Text style={styles.subhead}>Find your perfect boarding place</Text>
                        </View>
                    </View>

                    {/* Inputs */}
                    <View style={styles.form}>
                        <TextInput
                            style={styles.input}
                            placeholder="Full Name"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={fullName}
                            onChangeText={setFullName}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="University / Institute"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={university}
                            onChangeText={setUniversity}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Faculty"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={faculty}
                            onChangeText={setFaculty}
                        />

                        <TextInput
                            style={styles.input}
                            placeholder="Student ID (optional)"
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={studentId}
                            onChangeText={setStudentId}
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

                        {/* Preferences Checkbox Layout */}
                        <Text style={styles.sectionTitle}>Preferred Room Type</Text>
                        <View style={styles.checkboxGrid}>
                            {PREFERENCE_OPTIONS.map((opt) => {
                                const isChecked = selectedPreferences.includes(opt.value);
                                return (
                                    <TouchableOpacity
                                        key={opt.value}
                                        style={[styles.checkboxCard, isChecked && styles.checkboxCardChecked]}
                                        onPress={() => togglePreference(opt.value)}
                                        activeOpacity={0.7}
                                    >
                                        <Ionicons
                                            name={isChecked ? 'checkbox' : 'square-outline'}
                                            size={20}
                                            color={isChecked ? Theme.colors.primary : Theme.colors.textPlaceholder}
                                            style={styles.checkboxIcon}
                                        />
                                        <Text style={[styles.checkboxLabel, isChecked && styles.checkboxLabelChecked]}>
                                            {opt.label}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {/* Submit Button */}
                        <TouchableOpacity
                            style={styles.submitButton}
                            onPress={handleSignUp}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#ffffff" size="small" />
                            ) : (
                                <Text style={styles.submitButtonText}>Create Student Account</Text>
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
        backgroundColor: Theme.colors.primaryLight,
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
    sectionTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: Theme.colors.textDark,
        marginTop: 15,
        marginBottom: 12,
        fontWeight: '700',
    },
    checkboxGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    checkboxCard: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '48%',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 12,
        paddingVertical: 14,
        paddingHorizontal: 12,
        backgroundColor: '#f8faf9',
        marginBottom: 10,
    },
    checkboxCardChecked: {
        borderColor: '#b2d8c3',
        backgroundColor: '#f1faf5',
    },
    checkboxIcon: {
        marginRight: 8,
    },
    checkboxLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 13,
        color: Theme.colors.textMuted,
    },
    checkboxLabelChecked: {
        color: Theme.colors.textDark,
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
        marginTop: 10,
    },
    submitButtonText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 15,
        color: '#ffffff',
        fontWeight: '600',
    },
});
