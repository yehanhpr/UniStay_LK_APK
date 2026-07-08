import React from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../../theme/theme';

export interface Report {
    id: string;
    title: string;
    listingName: string;
    reporterName: string;
    reportedAgo: string;
    status: 'open' | 'reviewing' | 'resolved';
}

interface AdminReportsTabProps {
    reports: Report[];
    onReviewReport: (id: string) => void;
    onResolveReport: (id: string) => void;
    isDarkMode?: boolean;
}

export default function AdminReportsTab({
    reports,
    onReviewReport,
    onResolveReport,
    isDarkMode = false,
}: AdminReportsTabProps) {
    const activeReportsCount = reports.filter((r) => r.status !== 'resolved').length;

    const viewStyles = {
        container: [styles.container, isDarkMode && { backgroundColor: '#121212' }],
        header: [styles.header, isDarkMode && { borderBottomColor: '#2b2b2b' }],
        tabTitle: [styles.tabTitle, isDarkMode && { color: '#ffffff' }],
        reportCard: [styles.reportCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        reportTitle: [styles.reportTitle, isDarkMode && { color: '#ffffff' }],
        reportMeta: [styles.reportMeta, isDarkMode && { color: '#aaaaaa' }],
        reviewBtn: [styles.reviewBtn, isDarkMode && { borderColor: '#444444' }],
        reviewBtnText: [styles.reviewBtnText, isDarkMode && { color: '#ffffff' }],
        emptyCard: [styles.emptyCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        emptyTitle: [styles.emptyTitle, isDarkMode && { color: '#ffffff' }],
        actionRow: [styles.actionRow, isDarkMode && { borderTopColor: '#2b2b2b' }],
    };

    return (
        <View style={viewStyles.container}>
            {/* Header */}
            <View style={viewStyles.header}>
                <Text style={viewStyles.tabTitle}>Reports</Text>
                <Text style={styles.tabSubtitle}>{activeReportsCount} active reports</Text>
            </View>

            {/* Reports Scroll List */}
            <ScrollView style={styles.listScroll} showsVerticalScrollIndicator={false}>
                {reports.length === 0 ? (
                    <View style={viewStyles.emptyCard}>
                        <Ionicons name="flag-outline" size={48} color={Theme.colors.dotInactive} />
                        <Text style={viewStyles.emptyTitle}>All cleared</Text>
                        <Text style={styles.emptyDesc}>No user flags or property reports are currently active.</Text>
                    </View>
                ) : (
                    reports.map((item) => (
                        <View key={item.id} style={viewStyles.reportCard}>
                            {/* Title & Badge */}
                            <View style={styles.cardHeader}>
                                <View style={{ flex: 1, paddingRight: 8 }}>
                                    <Text style={viewStyles.reportTitle}>{item.title}</Text>
                                    <Text style={styles.reportListing}>Target: {item.listingName}</Text>
                                    <Text style={viewStyles.reportMeta}>
                                        Reported by {item.reporterName} · {item.reportedAgo}
                                    </Text>
                                </View>

                                {/* Badge */}
                                <View
                                    style={[
                                        styles.statusBadge,
                                        item.status === 'open' && styles.badgeOpen,
                                        item.status === 'reviewing' && styles.badgeReviewing,
                                        item.status === 'resolved' && styles.badgeResolved,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.badgeText,
                                            item.status === 'open' && styles.textOpen,
                                            item.status === 'reviewing' && styles.textReviewing,
                                            item.status === 'resolved' && styles.textResolved,
                                        ]}
                                    >
                                        {item.status}
                                    </Text>
                                </View>
                            </View>

                            {/* Action Buttons */}
                            {item.status !== 'resolved' && (
                                <View style={viewStyles.actionRow}>
                                    {item.status === 'open' && (
                                        <TouchableOpacity
                                            style={viewStyles.reviewBtn}
                                            onPress={() => onReviewReport(item.id)}
                                        >
                                            <Ionicons name="eye-outline" size={15} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} style={{ marginRight: 4 }} />
                                            <Text style={viewStyles.reviewBtnText}>Review</Text>
                                        </TouchableOpacity>
                                    )}

                                    <TouchableOpacity
                                        style={[
                                            styles.resolveBtn,
                                            item.status === 'reviewing' && { flex: 1 },
                                        ]}
                                        onPress={() => onResolveReport(item.id)}
                                    >
                                        <Ionicons name="checkmark-circle-outline" size={15} color="#156a37" style={{ marginRight: 4 }} />
                                        <Text style={styles.resolveBtnText}>Resolve</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    ))
                )}
                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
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
    listScroll: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 16,
    },
    emptyCard: {
        backgroundColor: '#f8faf9',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 35,
    },
    emptyTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 15,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginTop: 14,
        marginBottom: 4,
    },
    emptyDesc: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        textAlign: 'center',
    },
    reportCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.01,
        shadowRadius: 3,
        elevation: 1,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    reportTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    reportListing: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.primary,
        marginTop: 4,
    },
    reportMeta: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
        marginTop: 4,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    badgeOpen: {
        backgroundColor: '#fee2e2',
        borderWidth: 1,
        borderColor: '#fca5a5',
    },
    badgeReviewing: {
        backgroundColor: '#fffbeb',
        borderWidth: 1,
        borderColor: '#fde68a',
    },
    badgeResolved: {
        backgroundColor: '#dcfce7',
        borderWidth: 1,
        borderColor: '#bbf7d0',
    },
    badgeText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 9,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    textOpen: {
        color: '#b91c1c',
    },
    textReviewing: {
        color: '#b45309',
    },
    textResolved: {
        color: '#15803d',
    },
    actionRow: {
        flexDirection: 'row',
        marginTop: 14,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f2',
        paddingTop: 10,
    },
    reviewBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 10,
        height: 32,
        marginRight: 10,
    },
    reviewBtnText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    resolveBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#dcfce7',
        borderWidth: 1,
        borderColor: '#bbf7d0',
        borderRadius: 10,
        height: 32,
    },
    resolveBtnText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        fontWeight: '700',
        color: '#15803d',
    },
});
