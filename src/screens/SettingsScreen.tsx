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

const { width } = Dimensions.get('window');

export default function SettingsScreen() {
    // Interactive state for all toggles
    const [darkMode, setDarkMode] = useState(false);
    const [pushNotifications, setPushNotifications] = useState(true);
    const [emailAlerts, setEmailAlerts] = useState(false);
    const [locationAccess, setLocationAccess] = useState(true);

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Title Section */}
                <View style={styles.titleSection}>
                    <Text style={styles.screenTitle}>Settings</Text>
                    <Text style={styles.screenSub}>Manage your preferences</Text>
                </View>

                {/* Section Appearance */}
                <Text style={styles.groupLabel}>APPEARANCE</Text>
                <View style={styles.settingCard}>
                    <View style={styles.rowItem}>
                        <View style={styles.rowLeft}>
                            <Text style={styles.rowTitle}>Dark Mode</Text>
                            <Text style={styles.rowDesc}>Switch to dark theme</Text>
                        </View>
                        <Switch
                            trackColor={{ false: '#d1d5db', true: '#b2d8c3' }}
                            thumbColor={darkMode ? Theme.colors.primary : '#f4f3f4'}
                            onValueChange={() => {
                                setDarkMode(!darkMode);
                                Alert.alert('Dark Mode', 'This theme preference will be applied locally.');
                            }}
                            value={darkMode}
                        />
                    </View>
                </View>

                {/* Section Notifications */}
                <Text style={styles.groupLabel}>NOTIFICATIONS</Text>
                <View style={styles.settingCard}>
                    <View style={styles.rowItem}>
                        <View style={styles.rowLeft}>
                            <Text style={styles.rowTitle}>Push Notifications</Text>
                            <Text style={styles.rowDesc}>New listings & updates</Text>
                        </View>
                        <Switch
                            trackColor={{ false: '#d1d5db', true: '#b2d8c3' }}
                            thumbColor={pushNotifications ? Theme.colors.primary : '#f4f3f4'}
                            onValueChange={setPushNotifications}
                            value={pushNotifications}
                        />
                    </View>

                    <View style={[styles.rowItem, { borderBottomWidth: 0, marginTop: 10 }]}>
                        <View style={styles.rowLeft}>
                            <Text style={styles.rowTitle}>Email Alerts</Text>
                            <Text style={styles.rowDesc}>Listings matching your criteria</Text>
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
                <Text style={styles.groupLabel}>PRIVACY & LOCATION</Text>
                <View style={styles.settingCard}>
                    <View style={styles.rowItem}>
                        <View style={styles.rowLeft}>
                            <Text style={styles.rowTitle}>Location Access</Text>
                            <Text style={styles.rowDesc}>Find nearby boardings</Text>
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
                <Text style={styles.groupLabel}>LANGUAGE</Text>
                <View style={styles.settingCard}>
                    <TouchableOpacity
                        style={styles.rowItemDropdown}
                        onPress={() => Alert.alert('App Language', 'Available languages: English, Sinhalese, Tamil.')}
                    >
                        <View style={styles.rowLeft}>
                            <Text style={styles.rowTitle}>App Language</Text>
                            <Text style={styles.rowDesc}>English</Text>
                        </View>
                        <View style={styles.dropdownBadge}>
                            <Text style={styles.dropdownText}>English</Text>
                            <Ionicons name="chevron-down" size={14} color={Theme.colors.textMuted} style={{ marginLeft: 4 }} />
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Section Account Verification */}
                <Text style={styles.groupLabel}>ACCOUNT</Text>
                <View style={styles.settingCard}>
                    <TouchableOpacity
                        style={styles.rowItem}
                        onPress={() => Alert.alert('Change Password', 'An email link will be sent to reset your password.')}
                    >
                        <View style={{ flex: 1 }}>
                            <Text style={styles.rowTitle}>Change Password</Text>
                            <Text style={styles.rowDesc}>Update your password</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={Theme.colors.textMuted} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.rowItem, { borderBottomWidth: 0, marginTop: 10 }]}
                        onPress={() => Alert.alert('Delete Account', 'Are you sure you want to permanently delete your account?', [
                            { text: 'Cancel', style: 'cancel' },
                            { text: 'Delete', style: 'destructive', onPress: () => { } }
                        ])}
                    >
                        <View style={{ flex: 1 }}>
                            <Text style={styles.rowTitle}>Delete Account</Text>
                            <Text style={styles.rowDesc}>Permanently remove account</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#dc2626" />
                    </TouchableOpacity>
                </View>

                {/* App Version Info Card Footer */}
                <View style={styles.infoBanner}>
                    <Text style={styles.infoTitle}>UniStay v1.0.0</Text>
                    <Text style={styles.infoSubtitle}>Made for Sri Lankan university students</Text>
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
