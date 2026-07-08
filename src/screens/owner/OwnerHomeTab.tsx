import React from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    FlatList,
    Dimensions,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Theme } from '../../theme/theme';

const { width } = Dimensions.get('window');

interface Listing {
    id: string;
    name: string;
    address: string;
    price: number;
    views: number;
    inquiries: number;
    rating: number;
    status: 'active' | 'inactive';
}

interface Inquiry {
    id: string;
    sender: string;
    university: string;
    property: string;
    message: string;
    time: string;
    status: 'new' | 'replied' | 'pending';
}

interface OwnerHomeTabProps {
    fullName: string;
    listings: Listing[];
    inquiries: Inquiry[];
    onNavigateTab: (tab: 'home' | 'listings' | 'inquiries' | 'analytics' | 'profile') => void;
    onDeleteListing: (id: string) => void;
    isDarkMode: boolean;
}

export default function OwnerHomeTab({
    fullName,
    listings,
    inquiries,
    onNavigateTab,
    onDeleteListing,
    isDarkMode,
}: OwnerHomeTabProps) {

    // Quick statistics
    const totalViews = listings.reduce((sum, item) => sum + item.views, 0);
    const totalInquiries = inquiries.length;
    const activeListingsCount = listings.filter(l => l.status === 'active').length;
    const computedEarnings = listings.length * 8500; // Mock earnings

    // Actions list
    const actionCards = [
        { label: 'Add Listing', icon: 'add-circle', color: Theme.colors.primary, target: 'listings' as const },
        { label: 'My Listings', icon: 'business', color: '#0284c7', target: 'listings' as const },
        { label: 'Inquiries', icon: 'chatbubbles', color: '#10b981', target: 'inquiries' as const },
        { label: 'Analytics', icon: 'bar-chart', color: '#8b5cf6', target: 'analytics' as const },
    ];

    return (
        <ScrollView style={[styles.container, isDarkMode && { backgroundColor: '#121212' }]} showsVerticalScrollIndicator={false}>
            {/* Green Welcome Banner */}
            <View style={[styles.greenBanner, isDarkMode && { backgroundColor: '#156a37' }]}>
                <Text style={styles.welcomeTitle}>Welcome back,</Text>
                <Text style={styles.welcomeName}>{fullName || 'Owner'}</Text>
                <View style={styles.statusBadge}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>Verified Owner · Active</Text>
                </View>
            </View>

            {/* Quick Stat Cards Slider (grid) */}
            <View style={styles.statsGrid}>
                <View style={[styles.statBox, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <View style={[styles.statIconWrap, { backgroundColor: isDarkMode ? '#153a21' : '#f0fdf4' }]}>
                        <Feather name="eye" size={16} color={Theme.colors.primary} />
                    </View>
                    <Text style={[styles.statNumber, isDarkMode && { color: '#ffffff' }]}>{totalViews.toLocaleString()}</Text>
                    <Text style={[styles.statLabel, isDarkMode && { color: '#888888' }]}>Total Views</Text>
                </View>

                <View style={[styles.statBox, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <View style={[styles.statIconWrap, { backgroundColor: isDarkMode ? '#0a2e40' : '#f0f9ff' }]}>
                        <Feather name="message-square" size={16} color="#0284c7" />
                    </View>
                    <Text style={[styles.statNumber, isDarkMode && { color: '#ffffff' }]}>{totalInquiries}</Text>
                    <Text style={[styles.statLabel, isDarkMode && { color: '#888888' }]}>Inquiries</Text>
                </View>

                <View style={[styles.statBox, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <View style={[styles.statIconWrap, { backgroundColor: isDarkMode ? '#083b27' : '#ecfdf5' }]}>
                        <Feather name="home" size={16} color="#10b981" />
                    </View>
                    <Text style={[styles.statNumber, isDarkMode && { color: '#ffffff' }]}>{activeListingsCount}</Text>
                    <Text style={[styles.statLabel, isDarkMode && { color: '#888888' }]}>Listings</Text>
                </View>

                <View style={[styles.statBox, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <View style={[styles.statIconWrap, { backgroundColor: isDarkMode ? '#2b1b4d' : '#f5f3ff' }]}>
                        <Feather name="trending-up" size={16} color="#8b5cf6" />
                    </View>
                    <Text style={[styles.statNumber, isDarkMode && { color: '#ffffff' }]}>Rs. {computedEarnings.toLocaleString()}</Text>
                    <Text style={[styles.statLabel, isDarkMode && { color: '#888888' }]}>This Month</Text>
                </View>
            </View>

            {/* Quick Actions Grid */}
            <View style={styles.actionGrid}>
                {actionCards.map((act, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[styles.actionCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}
                        onPress={() => onNavigateTab(act.target)}
                    >
                        <View style={[styles.actionIconOuter, { backgroundColor: act.color + '15' }]}>
                            <Ionicons name={act.icon as any} size={22} color={act.color} />
                        </View>
                        <Text style={[styles.actionCardLabel, isDarkMode && { color: '#ffffff' }]}>{act.label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* My Listings Header Row */}
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, isDarkMode && { color: '#ffffff' }]}>My Listings</Text>
                <TouchableOpacity onPress={() => onNavigateTab('listings')}>
                    <Text style={styles.linkText}>View All</Text>
                </TouchableOpacity>
            </View>

            {/* Mini Listings List */}
            {listings.length === 0 ? (
                <View style={[styles.emptyState, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <Text style={[styles.emptyStateText, isDarkMode && { color: '#888888' }]}>No active properties yet.</Text>
                </View>
            ) : (
                listings.slice(0, 2).map((item) => (
                    <View key={item.id} style={[styles.miniPropertyCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                        <View style={[styles.propertyThumb, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                            <Ionicons name="home-outline" size={24} color={Theme.colors.primary} />
                        </View>
                        <View style={styles.propertyTexts}>
                            <Text style={[styles.propertyTitle, isDarkMode && { color: '#ffffff' }]} numberOfLines={1}>{item.name}</Text>
                            <Text style={styles.propertyAddress} numberOfLines={1}>{item.address}</Text>
                            <Text style={styles.propertyPrice}>Rs. {item.price.toLocaleString()}/mo</Text>
                        </View>
                        <View style={[styles.propertyTag, isDarkMode && { backgroundColor: '#173623' }]}>
                            <Text style={styles.activeBadgeText}>Active</Text>
                        </View>
                    </View>
                ))
            )}

            {/* Inquiries Header Row */}
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, isDarkMode && { color: '#ffffff' }]}>Recent Inquiries</Text>
                <TouchableOpacity onPress={() => onNavigateTab('inquiries')}>
                    <Text style={styles.linkText}>View All</Text>
                </TouchableOpacity>
            </View>

            {/* Mini Inquiries */}
            {inquiries.length === 0 ? (
                <View style={[styles.emptyState, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <Text style={[styles.emptyStateText, isDarkMode && { color: '#888888' }]}>No messages yet.</Text>
                </View>
            ) : (
                inquiries.slice(0, 2).map((item) => (
                    <View key={item.id} style={[styles.miniInquiryCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                        <View style={styles.inquiryUserRow}>
                            <View style={styles.inquiryUserAvatar}>
                                <Text style={styles.avatarText}>{item.sender[0]}</Text>
                            </View>
                            <View style={styles.inquiryUserMeta}>
                                <Text style={[styles.inquiryUserName, isDarkMode && { color: '#ffffff' }]}>{item.sender}</Text>
                                <Text style={[styles.inquiryUserSub, isDarkMode && { color: '#aaaaaa' }]}>{item.university} · {item.property}</Text>
                            </View>
                            {item.status === 'new' && (
                                <View style={styles.newBadge}>
                                    <Text style={styles.newBadgeText}>New</Text>
                                </View>
                            )}
                        </View>
                        <Text style={[styles.inquiryMsg, isDarkMode && { color: '#cccccc' }]} numberOfLines={1}>"{item.message}"</Text>
                    </View>
                ))
            )}

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8faf9',
    },
    greenBanner: {
        backgroundColor: Theme.colors.primary,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 24,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
    },
    welcomeTitle: {
        fontFamily: Theme.fonts.body,
        fontSize: 14,
        color: '#ffffff',
        opacity: 0.9,
    },
    welcomeName: {
        fontFamily: Theme.fonts.heading,
        fontSize: 26,
        fontWeight: 'bold',
        color: '#ffffff',
        marginTop: 4,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.15)',
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 10,
        marginTop: 12,
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#10b981',
        marginRight: 6,
    },
    statusText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: '#ffffff',
        fontWeight: '600',
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginTop: -12,
        marginBottom: 20,
    },
    statBox: {
        width: '48%',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 4,
        elevation: 1,
    },
    statIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    statNumber: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 18,
        fontWeight: '700',
        color: Theme.colors.textDark,
    },
    statLabel: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    actionGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    actionCard: {
        alignItems: 'center',
        width: (width - 40) / 4 - 10,
    },
    actionIconOuter: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    actionCardLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textDark,
        textAlign: 'center',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 12,
    },
    sectionTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 16,
        color: Theme.colors.textDark,
        fontWeight: '700',
    },
    linkText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: Theme.colors.primary,
        fontWeight: '700',
    },
    miniPropertyCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 12,
        marginHorizontal: 20,
        marginBottom: 10,
    },
    propertyThumb: {
        width: 48,
        height: 48,
        borderRadius: 10,
        backgroundColor: '#f1f5f2',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    propertyTexts: {
        flex: 1,
    },
    propertyTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    propertyAddress: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    propertyPrice: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: Theme.colors.primary,
        fontWeight: '700',
        marginTop: 2,
    },
    propertyTag: {
        backgroundColor: '#f1faf5',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    activeBadgeText: {
        fontSize: 10,
        color: Theme.colors.primary,
        fontWeight: 'bold',
    },
    emptyState: {
        backgroundColor: '#ffffff',
        padding: 20,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: 20,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
    },
    emptyStateText: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
    },
    miniInquiryCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 12,
        marginHorizontal: 20,
        marginBottom: 10,
    },
    inquiryUserRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    inquiryUserAvatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: Theme.colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    avatarText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: Theme.colors.primary,
        fontWeight: '600',
    },
    inquiryUserMeta: {
        flex: 1,
    },
    inquiryUserName: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    inquiryUserSub: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
        marginTop: 1,
    },
    newBadge: {
        backgroundColor: '#fef3c7',
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 6,
    },
    newBadgeText: {
        fontSize: 9,
        color: '#b45309',
        fontWeight: '700',
    },
    inquiryMsg: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        fontStyle: 'italic',
        paddingLeft: 42,
    },
});
