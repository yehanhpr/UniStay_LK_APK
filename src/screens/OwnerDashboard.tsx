import React from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Theme } from '../theme/theme';
import { supabase } from '../services/supabase';

const { width } = Dimensions.get('window');

interface OwnerDashboardProps {
    onLogout: () => void;
}

export default function OwnerDashboard({ onLogout }: OwnerDashboardProps) {
    const handleLogout = async () => {
        await supabase.auth.signOut();
        onLogout();
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.welcomeText}>Welcome Landlord,</Text>
                        <Text style={styles.titleText}>Owner Dashboard</Text>
                    </View>
                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <Ionicons name="log-out-outline" size={22} color="#d97706" />
                    </TouchableOpacity>
                </View>

                {/* Verification Notice Status Banner */}
                <View style={styles.verifyBanner}>
                    <Feather name="clock" size={20} color="#b45309" style={styles.bannerIcon} />
                    <View style={styles.bannerTexts}>
                        <Text style={styles.bannerTitle}>Account Verification Pending</Text>
                        <Text style={styles.bannerSub}>Your uploaded NIC proof is under review. Our admins will approve your portal shortly!</Text>
                    </View>
                </View>

                {/* Listings Summary Stats */}
                <Text style={styles.sectionHeader}>Overview</Text>
                <View style={styles.statsGrid}>
                    <View style={styles.statBox}>
                        <Text style={styles.statNumber}>0</Text>
                        <Text style={styles.statLabel}>Active Properties</Text>
                    </View>

                    <View style={styles.statBox}>
                        <Text style={styles.statNumber}>1</Text>
                        <Text style={[styles.statNumber, { color: '#d97706' }]}>Pending Audit</Text>
                    </View>
                </View>

                {/* Publish property actions */}
                <TouchableOpacity style={styles.publishActionCard}>
                    <View style={styles.publishIconWrapper}>
                        <Ionicons name="add-circle" size={32} color={Theme.colors.primary} />
                    </View>
                    <View style={styles.publishTexts}>
                        <Text style={styles.publishTitle}>List Your Boarding House</Text>
                        <Text style={styles.publishSubtitle}>Add rooms, amenities, prices, and upload photos to attract nearby students.</Text>
                    </View>
                </TouchableOpacity>

                {/* Inquiries list */}
                <Text style={styles.sectionHeader}>Pending Inquiries</Text>
                <View style={styles.emptyStateCard}>
                    <Ionicons name="chatbubbles-outline" size={36} color={Theme.colors.dotInactive} />
                    <Text style={styles.emptyStateText}>Verify your profile to open chat channels and receive boarding inquiries from college students.</Text>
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
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
        marginTop: 15,
    },
    welcomeText: {
        fontFamily: Theme.fonts.body,
        fontSize: 14,
        color: Theme.colors.textMuted,
    },
    titleText: {
        fontFamily: Theme.fonts.heading,
        fontSize: 24,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
        marginTop: 4,
    },
    logoutButton: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#fffbeb',
        justifyContent: 'center',
        alignItems: 'center',
    },
    verifyBanner: {
        flexDirection: 'row',
        backgroundColor: '#fffbeb',
        borderColor: '#fef3c7',
        borderWidth: 1,
        borderRadius: 14,
        padding: 16,
        marginBottom: 25,
        alignItems: 'flex-start',
    },
    bannerIcon: {
        marginRight: 12,
        marginTop: 2,
    },
    bannerTexts: {
        flex: 1,
    },
    bannerTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: '#b45309',
        fontWeight: '700',
        marginBottom: 4,
    },
    bannerSub: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: '#b45309',
        lineHeight: 18,
    },
    sectionHeader: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 18,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginBottom: 15,
        marginTop: 5,
    },
    statsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    statBox: {
        width: '48%',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 14,
        paddingVertical: 20,
        alignItems: 'center',
        backgroundColor: '#f8faf9',
    },
    statNumber: {
        fontFamily: Theme.fonts.heading,
        fontSize: 28,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
        marginBottom: 4,
    },
    statLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textMuted,
    },
    publishActionCard: {
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 18,
        backgroundColor: '#ffffff',
        alignItems: 'center',
        marginBottom: 25,
    },
    publishIconWrapper: {
        width: 58,
        height: 58,
        borderRadius: 14,
        backgroundColor: Theme.colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    publishTexts: {
        flex: 1,
    },
    publishTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 15,
        color: Theme.colors.textDark,
        fontWeight: '600',
        marginBottom: 4,
    },
    publishSubtitle: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
        lineHeight: 18,
    },
    emptyStateCard: {
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fbfdfc',
    },
    emptyStateText: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textMuted,
        textAlign: 'center',
        lineHeight: 20,
        marginTop: 12,
    },
});
