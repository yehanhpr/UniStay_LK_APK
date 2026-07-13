import React from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Theme } from '../../theme/theme';

export interface Listing {
    id: string;
    name: string;
    hostName: string;
    address: string;
    price: number;
    status: 'active' | 'inactive' | 'pending' | 'suspended' | 'rejected';
    rating: number;
}

export interface Activity {
    id: string;
    type: 'owner_register' | 'flagged' | 'student_signup' | 'approve' | 'suspend' | 'resolve' | 'reject';
    message: string;
    timeAgo: string;
}

interface AdminDashboardTabProps {
    listings: Listing[];
    unresolvedReportsCount: number;
    totalUsersCount: number;
    activeListingsCount: number;
    recentActivities: Activity[];
    pendingOwners: any[];
    onApproveOwner: (id: string) => void;
    onRejectOwner: (id: string) => void;
    onSelectTab: (tabIndex: number) => void;
    isDarkMode?: boolean;
    totalRevenue: number;
}

export default function AdminDashboardTab({
    listings,
    unresolvedReportsCount,
    totalUsersCount,
    activeListingsCount,
    recentActivities,
    pendingOwners,
    onApproveOwner,
    onRejectOwner,
    onSelectTab,
    isDarkMode = false,
    totalRevenue = 0,
}: AdminDashboardTabProps) {
    const viewStyles = {
        container: [styles.container, isDarkMode && { backgroundColor: '#121212' }],
        sectionTitle: [styles.sectionTitle, isDarkMode && { color: '#ffffff' }],
        statCard: [styles.statCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        statNumber: [styles.statNumber, isDarkMode && { color: '#ffffff' }],
        shortcutBtn: [styles.shortcutBtn, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        shortcutBtnText: [styles.shortcutBtnText, isDarkMode && { color: '#ffffff' }],
        emptyCard: [styles.emptyCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        pendingCard: [styles.pendingCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        pendingName: [styles.pendingName, isDarkMode && { color: '#ffffff' }],
        activityTimeline: [styles.activityTimeline, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        activityMessage: [styles.activityMessage, isDarkMode && { color: '#dddddd' }],
    };

    return (
        <ScrollView style={viewStyles.container} showsVerticalScrollIndicator={false}>
            {/* Top dark banner header */}
            <View style={[styles.darkBanner, isDarkMode && { backgroundColor: '#1a1a1a', borderWidth: 1, borderColor: '#2b2b2b' }]}>
                <View style={styles.bannerHeader}>
                    <View>
                        <Text style={styles.bannerTitleSub}>ADMIN PORTAL</Text>
                        <Text style={styles.bannerTitle}>UniStay Dashboard</Text>
                    </View>
                    <View style={styles.bannerIconBadge}>
                        <Ionicons name="shield-checkmark" size={20} color="#ffffff" />
                    </View>
                </View>

                {/* System Status Pill */}
                <View style={styles.statusPill}>
                    <View style={styles.greenPulse} />
                    <Text style={styles.statusPillText}>All systems operational</Text>
                </View>
            </View>

            {/* Quick Stat Cards */}
            <View style={styles.statsContainer}>
                {/* Total Users */}
                <View style={viewStyles.statCard}>
                    <View style={[styles.statIconBox, { backgroundColor: isDarkMode ? '#1e293b' : '#eff6ff' }]}>
                        <Ionicons name="people-outline" size={20} color="#3b82f6" />
                    </View>
                    <Text style={viewStyles.statNumber}>{totalUsersCount.toLocaleString()}</Text>
                    <Text style={styles.statLabel}>Total Users</Text>
                    <Text style={[styles.statSub, { color: '#3b82f6' }]}>Live Profiles Registered</Text>
                </View>

                {/* Active Listings */}
                <View style={viewStyles.statCard}>
                    <View style={[styles.statIconBox, { backgroundColor: isDarkMode ? '#14532d' : '#f0fdf4' }]}>
                        <Ionicons name="business-outline" size={20} color="#16a34a" />
                    </View>
                    <Text style={viewStyles.statNumber}>{activeListingsCount.toLocaleString()}</Text>
                    <Text style={styles.statLabel}>Active Listings</Text>
                    <Text style={[styles.statSub, { color: '#16a34a' }]}>
                        {listings.filter((l) => l.status === 'inactive').length} suspended
                    </Text>
                </View>

                {/* Revenue */}
                <View style={viewStyles.statCard}>
                    <View style={[styles.statIconBox, { backgroundColor: isDarkMode ? '#115e59' : '#f0fdf4' }]}>
                        <Feather name="trending-up" size={20} color="#0d9488" />
                    </View>
                    <Text style={viewStyles.statNumber}>
                        {totalRevenue >= 1000000
                            ? `${(totalRevenue / 1000000).toFixed(1)}M`
                            : totalRevenue >= 1000
                                ? `${(totalRevenue / 1000).toFixed(0)}K`
                                : totalRevenue.toLocaleString()}
                    </Text>
                    <Text style={styles.statLabel}>Revenue (LKR)</Text>
                    <Text style={[styles.statSub, { color: '#0d9488' }]}>Active Rent Volume</Text>
                </View>

                {/* Reports */}
                <View style={viewStyles.statCard}>
                    <View style={[styles.statIconBox, { backgroundColor: isDarkMode ? '#7f1d1d' : '#fef2f2' }]}>
                        <Ionicons name="flag-outline" size={20} color="#ef4444" />
                    </View>
                    <Text style={viewStyles.statNumber}>{unresolvedReportsCount}</Text>
                    <Text style={styles.statLabel}>Reports</Text>
                    <Text style={[styles.statSub, { color: '#ef4444' }]}>
                        {unresolvedReportsCount} unresolved
                    </Text>
                </View>
            </View>

            {/* Navigation Shortcuts Row */}
            <View style={styles.shortcutsRow}>
                <TouchableOpacity style={viewStyles.shortcutBtn} onPress={() => onSelectTab(1)}>
                    <Ionicons name="people" size={18} color={isDarkMode ? '#ffffff' : '#0b1c13'} />
                    <Text style={viewStyles.shortcutBtnText}>Users</Text>
                </TouchableOpacity>

                <TouchableOpacity style={viewStyles.shortcutBtn} onPress={() => onSelectTab(2)}>
                    <Ionicons name="business" size={18} color={isDarkMode ? '#ffffff' : '#0b1c13'} />
                    <Text style={viewStyles.shortcutBtnText}>Listings</Text>
                </TouchableOpacity>

                <TouchableOpacity style={viewStyles.shortcutBtn} onPress={() => onSelectTab(3)}>
                    <Ionicons name="flag" size={18} color={isDarkMode ? '#ffffff' : '#0b1c13'} />
                    <Text style={viewStyles.shortcutBtnText}>Reports</Text>
                </TouchableOpacity>

                <TouchableOpacity style={viewStyles.shortcutBtn} onPress={() => onSelectTab(4)}>
                    <Ionicons name="settings" size={18} color={isDarkMode ? '#ffffff' : '#0b1c13'} />
                    <Text style={viewStyles.shortcutBtnText}>Settings</Text>
                </TouchableOpacity>
            </View>

            {/* Pending Approvals */}
            <View style={styles.sectionHeaderRow}>
                <Text style={viewStyles.sectionTitle}>Pending Approvals</Text>
                <TouchableOpacity onPress={() => onSelectTab(1)}>
                    <Text style={styles.viewAllText}>View All</Text>
                </TouchableOpacity>
            </View>

            {pendingOwners.length === 0 ? (
                <View style={viewStyles.emptyCard}>
                    <Ionicons name="sparkles" size={22} color={Theme.colors.primary} />
                    <Text style={styles.emptyCardText}>No pending landlord verifications!</Text>
                </View>
            ) : (
                pendingOwners.slice(0, 3).map((item) => (
                    <View key={item.id} style={viewStyles.pendingCard}>
                        {/* Left Info */}
                        <View style={styles.pendingCardLeft}>
                            <View style={[styles.pendingIconBox, isDarkMode && { backgroundColor: '#14532d' }]}>
                                <Ionicons name="person-outline" size={16} color={isDarkMode ? '#ffffff' : Theme.colors.primary} />
                            </View>
                            <View style={{ flex: 1, paddingRight: 10 }}>
                                <Text style={viewStyles.pendingName} numberOfLines={1}>
                                    {item.fullName}
                                </Text>
                                <Text style={styles.pendingHost} numberOfLines={1}>
                                    NIC: {item.nicNumber} · Proof: {item.nicProofUrl ? 'Available' : 'None'}
                                </Text>
                            </View>
                        </View>

                        {/* Action buttons */}
                        <View style={styles.pendingActionButtons}>
                            <TouchableOpacity
                                style={styles.actionCircleApprove}
                                onPress={() => onApproveOwner(item.id)}
                            >
                                <Ionicons name="checkmark" size={16} color="#156a37" />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionCircleReject}
                                onPress={() => onRejectOwner(item.id)}
                            >
                                <Ionicons name="close" size={16} color="#ef4444" />
                            </TouchableOpacity>
                        </View>
                    </View>
                ))
            )}

            {/* Recent Activity */}
            <Text style={viewStyles.sectionTitle}>Recent Activity</Text>
            <View style={viewStyles.activityTimeline}>
                {recentActivities.map((act) => {
                    let iconName: keyof typeof Ionicons.glyphMap = 'information-circle-outline';
                    let iconColor = Theme.colors.textMuted;
                    let iconBg = '#f1f5f3';

                    if (act.type === 'owner_register' || act.type === 'student_signup') {
                        iconName = 'person-add-outline';
                        iconColor = act.type === 'owner_register' ? '#16a34a' : '#2563eb';
                        iconBg = act.type === 'owner_register' ? (isDarkMode ? '#14532d' : '#f0fdf4') : (isDarkMode ? '#1e293b' : '#eff6ff');
                    } else if (act.type === 'flagged') {
                        iconName = 'flag-outline';
                        iconColor = '#dc2626';
                        iconBg = isDarkMode ? '#5c1d1d' : '#fef2f2';
                    } else if (act.type === 'approve') {
                        iconName = 'checkmark-circle-outline';
                        iconColor = '#16a34a';
                        iconBg = isDarkMode ? '#14532d' : '#f0fdf4';
                    } else if (act.type === 'reject') {
                        iconName = 'close-circle-outline';
                        iconColor = '#dc2626';
                        iconBg = isDarkMode ? '#5c1d1d' : '#fef2f2';
                    }

                    return (
                        <View key={act.id} style={styles.activityItem}>
                            <View style={[styles.activityIconCircle, { backgroundColor: iconBg }]}>
                                <Ionicons name={iconName} size={15} color={iconColor} />
                            </View>
                            <View style={styles.activityTextContent}>
                                <Text style={viewStyles.activityMessage}>{act.message}</Text>
                                <Text style={styles.activityTime}>{act.timeAgo}</Text>
                            </View>
                        </View>
                    );
                })}
            </View>
            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    darkBanner: {
        backgroundColor: '#0b1c13',
        marginHorizontal: 16,
        marginTop: 16,
        borderRadius: 20,
        padding: 20,
    },
    bannerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    bannerTitleSub: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 10,
        color: '#a3b899',
        letterSpacing: 1.2,
        fontWeight: 'bold',
    },
    bannerTitle: {
        fontFamily: Theme.fonts.heading,
        fontSize: 22,
        color: '#ffffff',
        fontWeight: 'bold',
        marginTop: 2,
    },
    bannerIconBadge: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 20,
        marginTop: 16,
    },
    greenPulse: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#10b981',
        marginRight: 6,
    },
    statusPillText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 10,
        color: '#10b981',
        fontWeight: 'bold',
    },
    statsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginTop: 20,
    },
    statCard: {
        width: '47%',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 14,
        marginBottom: 14,
    },
    statIconBox: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    statNumber: {
        fontFamily: Theme.fonts.heading,
        fontSize: 20,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
    },
    statLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    statSub: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 10,
        fontWeight: '700',
        marginTop: 6,
    },
    shortcutsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        marginBottom: 20,
        marginTop: 6,
    },
    shortcutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        width: '23%',
        paddingVertical: 10,
        backgroundColor: '#f8faf9',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 10,
    },
    shortcutBtnText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textDark,
        marginLeft: 4,
        fontWeight: '600',
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        marginBottom: 12,
    },
    sectionTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 16,
        color: Theme.colors.textDark,
        fontWeight: '700',
        paddingHorizontal: 16,
        marginBottom: 12,
        marginTop: 10,
    },
    viewAllText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: Theme.colors.primary,
        fontWeight: '700',
    },
    emptyCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8faf9',
        borderRadius: 14,
        padding: 16,
        marginHorizontal: 16,
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        marginBottom: 16,
    },
    emptyCardText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textMuted,
        marginLeft: 8,
    },
    pendingCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 14,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        marginHorizontal: 16,
        marginBottom: 10,
    },
    pendingCardLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    pendingIconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: Theme.colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    pendingName: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    pendingHost: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    pendingActionButtons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionCircleApprove: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#dcfce7',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    actionCircleReject: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#fee2e2',
        alignItems: 'center',
        justifyContent: 'center',
    },
    activityTimeline: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        marginHorizontal: 16,
        padding: 16,
    },
    activityItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    activityIconCircle: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
        marginTop: 2,
    },
    activityTextContent: {
        flex: 1,
    },
    activityMessage: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
        lineHeight: 16,
    },
    activityTime: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
});
