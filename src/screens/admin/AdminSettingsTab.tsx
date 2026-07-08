import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    Switch,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../../theme/theme';

interface AdminSettingsTabProps {
    maintenanceMode: boolean;
    onToggleMaintenanceMode: (value: boolean) => void;
    onLogout: () => void;
    isDarkMode?: boolean;
}

export default function AdminSettingsTab({
    maintenanceMode,
    onToggleMaintenanceMode,
    onLogout,
    isDarkMode = false,
}: AdminSettingsTabProps) {
    const [commissionRate, setCommissionRate] = useState('5.0');
    const [bookingFee, setBookingFee] = useState('200');
    const [autoVerifyHosts, setAutoVerifyHosts] = useState(false);

    const handleSaveConfigs = () => {
        Alert.alert(
            'Settings Saved',
            `Platform parameters successfully updated:\n· Rate: ${commissionRate}%\n· Fee: Rs. ${bookingFee}`
        );
    };

    const handleDatabaseExport = () => {
        Alert.alert(
            'Logs Exported',
            'Database schema logs and analytics snapshot saved to local storage directories.'
        );
    };

    const viewStyles = {
        container: [styles.container, isDarkMode && { backgroundColor: '#121212' }],
        header: [styles.header, isDarkMode && { borderBottomColor: '#2b2b2b' }],
        tabTitle: [styles.tabTitle, isDarkMode && { color: '#ffffff' }],
        panelCard: [styles.panelCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        panelTitle: [styles.panelTitle, isDarkMode && { color: '#ffffff' }],
        rowTextLabel: [styles.rowTextLabel, isDarkMode && { color: '#ffffff' }],
        rowDesc: [styles.rowDesc, isDarkMode && { color: '#aaaaaa' }],
        inputBox: [styles.inputBox, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#3d3d3d', color: '#ffffff' }],
        unitText: [styles.unitText, isDarkMode && { color: '#ffffff' }],
        divider: [styles.divider, isDarkMode && { backgroundColor: '#2b2b2b' }],
        exportBtn: [styles.exportBtn, isDarkMode && { borderColor: '#444444' }],
        exportBtnText: [styles.exportBtnText, isDarkMode && { color: '#ffffff' }],
    };

    return (
        <ScrollView style={viewStyles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={viewStyles.header}>
                <Text style={viewStyles.tabTitle}>Settings</Text>
                <Text style={styles.tabSubtitle}>Audit configurations and administrative overrides</Text>
            </View>

            <View style={{ paddingHorizontal: 20, paddingTop: 16 }}>
                {/* Configuration Panel */}
                <View style={viewStyles.panelCard}>
                    <Text style={viewStyles.panelTitle}>Platform Parameters</Text>

                    {/* Booking Fee */}
                    <View style={styles.configRowField}>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                            <Text style={viewStyles.rowTextLabel}>Base Booking Fee</Text>
                            <Text style={viewStyles.rowDesc}>Flat charge added to student checkout invoices</Text>
                        </View>
                        <View style={styles.inputContainer}>
                            <Text style={viewStyles.unitText}>LKR </Text>
                            <TextInput
                                style={viewStyles.inputBox}
                                keyboardType="numeric"
                                value={bookingFee}
                                onChangeText={setBookingFee}
                            />
                        </View>
                    </View>

                    {/* Commission Rate */}
                    <View style={styles.configRowField}>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                            <Text style={viewStyles.rowTextLabel}>Owner Commission Rate</Text>
                            <Text style={viewStyles.rowDesc}>Percentage fee deducted from landlord earnings</Text>
                        </View>
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={viewStyles.inputBox}
                                keyboardType="numeric"
                                value={commissionRate}
                                onChangeText={setCommissionRate}
                            />
                            <Text style={viewStyles.unitText}> %</Text>
                        </View>
                    </View>

                    {/* Auto-verify hosts */}
                    <View style={styles.configRowField}>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                            <Text style={viewStyles.rowTextLabel}>Auto-Verify Landlords</Text>
                            <Text style={viewStyles.rowDesc}>Skip manual admin approval checks on registrations</Text>
                        </View>
                        <Switch
                            value={autoVerifyHosts}
                            onValueChange={setAutoVerifyHosts}
                            trackColor={{ false: '#d1d5db', true: '#86efac' }}
                            thumbColor={autoVerifyHosts ? '#156a37' : '#f3f4f6'}
                        />
                    </View>

                    <TouchableOpacity style={styles.saveBtn} onPress={handleSaveConfigs}>
                        <Text style={styles.saveBtnText}>Save Parameters</Text>
                    </TouchableOpacity>
                </View>

                {/* Overrides Panel */}
                <View style={viewStyles.panelCard}>
                    <Text style={viewStyles.panelTitle}>Administrative Overrides</Text>

                    {/* Maintenance Mode */}
                    <View style={styles.configRowField}>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                            <Text style={viewStyles.rowTextLabel}>Emergency Maintenance</Text>
                            <Text style={viewStyles.rowDesc}>Put UniStay mobile clients offline for server upgrades</Text>
                        </View>
                        <Switch
                            value={maintenanceMode}
                            onValueChange={onToggleMaintenanceMode}
                            trackColor={{ false: '#d1d5db', true: '#fca5a5' }}
                            thumbColor={maintenanceMode ? '#dc2626' : '#f3f4f6'}
                        />
                    </View>

                    <View style={viewStyles.divider} />

                    {/* Export DB */}
                    <Text style={[viewStyles.rowTextLabel, { fontSize: 13, fontWeight: '600', marginBottom: 4 }]}>
                        System Operations logs
                    </Text>
                    <Text style={[viewStyles.rowDesc, { marginBottom: 12 }]}>
                        Acquire database backup file and system activity files (timeline registers, log details).
                    </Text>
                    <TouchableOpacity style={viewStyles.exportBtn} onPress={handleDatabaseExport}>
                        <Ionicons name="download-outline" size={16} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} style={{ marginRight: 6 }} />
                        <Text style={viewStyles.exportBtnText}>Export System Diagnostics</Text>
                    </TouchableOpacity>
                </View>

                {/* Log Out */}
                <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
                    <Ionicons name="log-out-outline" size={18} color="#ffffff" style={{ marginRight: 8 }} />
                    <Text style={styles.logoutBtnText}>Logout Admin Session</Text>
                </TouchableOpacity>
                <View style={{ height: 40 }} />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f2',
    },
    tabTitle: {
        fontFamily: Theme.fonts.heading,
        fontSize: 20,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
    },
    tabSubtitle: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    panelCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
    },
    panelTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 15,
        fontWeight: '700',
        color: Theme.colors.textDark,
        marginBottom: 16,
    },
    configRowField: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    rowTextLabel: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        fontWeight: '600',
        color: Theme.colors.textDark,
    },
    rowDesc: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    unitText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        color: Theme.colors.textDark,
        fontWeight: '700',
    },
    inputBox: {
        width: 60,
        height: 34,
        backgroundColor: '#f8faf9',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 8,
        textAlign: 'center',
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
    },
    saveBtn: {
        backgroundColor: '#0b1c13',
        height: 38,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 4,
    },
    saveBtnText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: '#ffffff',
        fontWeight: '700',
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f2',
        marginVertical: 14,
    },
    exportBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 10,
        height: 38,
    },
    exportBtnText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    logoutBtn: {
        flexDirection: 'row',
        backgroundColor: '#dc2626',
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoutBtnText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: '#ffffff',
        fontWeight: '700',
    },
});
