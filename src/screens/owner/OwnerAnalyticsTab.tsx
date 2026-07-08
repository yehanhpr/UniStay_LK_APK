import React from 'react';
import {
    StyleSheet,
    View,
    Text,
    ScrollView,
    Dimensions,
} from 'react-native';
import { Theme } from '../../theme/theme';

const { width } = Dimensions.get('window');

interface Listing {
    id: string;
    views: number;
    inquiries: number;
}

interface OwnerAnalyticsTabProps {
    listings: Listing[];
    inquiryCount: number;
    isDarkMode: boolean;
}

export default function OwnerAnalyticsTab({ listings, inquiryCount, isDarkMode }: OwnerAnalyticsTabProps) {
    const totalViews = listings.reduce((sum, item) => sum + item.views, 0);

    // Mock weekly views data
    const weeklyData = [
        { day: 'M', count: 180 },
        { day: 'T', count: 240 },
        { day: 'W', count: 190 },
        { day: 'T', count: 210 },
        { day: 'F', count: 290 },
        { day: 'S', count: 320 },
        { day: 'S', count: 270 },
    ];
    const maxWeeklyCount = Math.max(...weeklyData.map(d => d.count));

    return (
        <ScrollView style={[styles.container, isDarkMode && { backgroundColor: '#121212' }]} showsVerticalScrollIndicator={false}>
            {/* Header Title */}
            <View style={[styles.header, isDarkMode && { backgroundColor: '#1a1a1a', borderBottomColor: '#2b2b2b' }]}>
                <Text style={[styles.tabTitle, isDarkMode && { color: '#ffffff' }]}>Analytics</Text>
                <Text style={[styles.tabSubtitle, isDarkMode && { color: '#888888' }]}>Performance overview · July 2026</Text>
            </View>

            {/* Weekly chart widget */}
            <View style={[styles.chartCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                <Text style={[styles.chartTitle, isDarkMode && { color: '#ffffff' }]}>Views This Week</Text>
                <View style={styles.barsContainer}>
                    {weeklyData.map((d, index) => {
                        // Calculate percentage height
                        const barHeightPercentage = (d.count / maxWeeklyCount) * 100;
                        return (
                            <View key={index} style={styles.chartCol}>
                                <View style={[styles.barBackground, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                                    <View style={[styles.barFill, { height: `${barHeightPercentage}%` }]} />
                                </View>
                                <Text style={[styles.barLabel, isDarkMode && { color: '#888888' }]}>{d.day}</Text>
                            </View>
                        );
                    })}
                </View>
            </View>

            {/* Stat Cards Grid */}
            <View style={styles.statsGrid}>
                {/* Views */}
                <View style={[styles.statBox, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <Text style={[styles.statLabel, isDarkMode && { color: '#888888' }]}>Total Views</Text>
                    <Text style={[styles.statValue, isDarkMode && { color: '#ffffff' }]}>{totalViews.toLocaleString()}</Text>
                    <View style={[styles.trendBadge, styles.trendGreen]}>
                        <Text style={styles.trendTextGreen}>+12% this month</Text>
                    </View>
                </View>

                {/* Inquiries */}
                <View style={[styles.statBox, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <Text style={[styles.statLabel, isDarkMode && { color: '#888888' }]}>Inquiries</Text>
                    <Text style={[styles.statValue, isDarkMode && { color: '#ffffff' }]}>{inquiryCount}</Text>
                    <View style={[styles.trendBadge, styles.trendGreen]}>
                        <Text style={styles.trendTextGreen}>+8% this month</Text>
                    </View>
                </View>

                {/* Avg Response time */}
                <View style={[styles.statBox, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <Text style={[styles.statLabel, isDarkMode && { color: '#888888' }]}>Avg. Response</Text>
                    <Text style={[styles.statValue, isDarkMode && { color: '#ffffff' }]}>2.4 hrs</Text>
                    <View style={[styles.trendBadge, styles.trendGreen]}>
                        <Text style={styles.trendTextGreen}>-18% this month</Text>
                    </View>
                </View>

                {/* Occupancy */}
                <View style={[styles.statBox, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <Text style={[styles.statLabel, isDarkMode && { color: '#888888' }]}>Occupancy</Text>
                    <Text style={[styles.statValue, isDarkMode && { color: '#ffffff' }]}>75%</Text>
                    <View style={[styles.trendBadge, styles.trendRed]}>
                        <Text style={styles.trendTextRed}>-5% this month</Text>
                    </View>
                </View>
            </View>

            {/* Sources progress bars */}
            <View style={[styles.sourcesCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                <Text style={[styles.sourcesTitle, isDarkMode && { color: '#ffffff' }]}>Student Enquiry Sources</Text>

                {/* Direct Search */}
                <View style={styles.sourceItem}>
                    <View style={styles.sourceMetaRow}>
                        <Text style={[styles.sourceName, isDarkMode && { color: '#ffffff' }]}>Direct Search</Text>
                        <Text style={[styles.sourcePercent, isDarkMode && { color: '#ffffff' }]}>65%</Text>
                    </View>
                    <View style={[styles.progressBarBg, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                        <View style={[styles.progressBarFill, { width: '65%', backgroundColor: Theme.colors.primary }]} />
                    </View>
                </View>

                {/* AI Chat */}
                <View style={styles.sourceItem}>
                    <View style={styles.sourceMetaRow}>
                        <Text style={[styles.sourceName, isDarkMode && { color: '#ffffff' }]}>AI Chat</Text>
                        <Text style={[styles.sourcePercent, isDarkMode && { color: '#ffffff' }]}>20%</Text>
                    </View>
                    <View style={[styles.progressBarBg, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                        <View style={[styles.progressBarFill, { width: '20%', backgroundColor: '#0284c7' }]} />
                    </View>
                </View>

                {/* Map View */}
                <View style={styles.sourceItem}>
                    <View style={styles.sourceMetaRow}>
                        <Text style={[styles.sourceName, isDarkMode && { color: '#ffffff' }]}>Map View</Text>
                        <Text style={[styles.sourcePercent, isDarkMode && { color: '#ffffff' }]}>15%</Text>
                    </View>
                    <View style={[styles.progressBarBg, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                        <View style={[styles.progressBarFill, { width: '15%', backgroundColor: '#8b5cf6' }]} />
                    </View>
                </View>
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8faf9',
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 14,
        backgroundColor: '#ffffff',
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
    chartCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        padding: 16,
        margin: 20,
        marginBottom: 10,
    },
    chartTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginBottom: 20,
    },
    barsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        height: 120,
        paddingHorizontal: 12,
    },
    chartCol: {
        alignItems: 'center',
        width: '10%',
    },
    barBackground: {
        width: 10,
        height: 80,
        backgroundColor: '#f1f5f2',
        borderRadius: 5,
        justifyContent: 'flex-end',
        overflow: 'hidden',
    },
    barFill: {
        width: '100%',
        backgroundColor: Theme.colors.primary,
        borderRadius: 5,
    },
    barLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 10,
        color: Theme.colors.textMuted,
        marginTop: 8,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    statBox: {
        width: '48%',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
    },
    statLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textMuted,
    },
    statValue: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 20,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginTop: 4,
        marginBottom: 8,
    },
    trendBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        alignSelf: 'flex-start',
    },
    trendGreen: {
        backgroundColor: '#e6fbf2',
    },
    trendTextGreen: {
        fontSize: 9,
        color: '#10b981',
        fontWeight: 'bold',
    },
    trendRed: {
        backgroundColor: '#fff1f1',
    },
    trendTextRed: {
        fontSize: 9,
        color: '#f43f5e',
        fontWeight: 'bold',
    },
    sourcesCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        padding: 16,
        marginHorizontal: 20,
    },
    sourcesTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginBottom: 16,
    },
    sourceItem: {
        marginBottom: 14,
    },
    sourceMetaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    sourceName: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    sourcePercent: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: Theme.colors.textDark,
        fontWeight: '700',
    },
    progressBarBg: {
        height: 6,
        backgroundColor: '#f1f5f2',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 3,
    },
});
