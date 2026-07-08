import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../../theme/theme';
import { Listing } from './AdminDashboardTab';

interface AdminListingsTabProps {
    listings: Listing[];
    onApproveListing: (id: string) => void;
    onRejectListing: (id: string) => void;
    onSuspendListing: (id: string) => void;
    isDarkMode?: boolean;
}

type FilterType = 'all' | 'active' | 'pending' | 'rejected';

export default function AdminListingsTab({
    listings,
    onApproveListing,
    onRejectListing,
    onSuspendListing,
    isDarkMode = false,
}: AdminListingsTabProps) {
    const [activeFilter, setActiveFilter] = useState<FilterType>('all');
    const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
    const [previewVisible, setPreviewVisible] = useState(false);

    const filteredListings = listings.filter((item) => {
        if (activeFilter === 'all') return true;
        return item.status === activeFilter;
    });

    const handleOpenPreview = (item: Listing) => {
        setSelectedListing(item);
        setPreviewVisible(true);
    };

    const viewStyles = {
        container: [styles.container, isDarkMode && { backgroundColor: '#121212' }],
        header: [styles.header, isDarkMode && { borderBottomColor: '#2b2b2b' }],
        tabTitle: [styles.tabTitle, isDarkMode && { color: '#ffffff' }],
        filterPill: [styles.filterPill, isDarkMode && { backgroundColor: '#2d2d2d' }],
        filterPillActive: [styles.filterPillActive, isDarkMode && { backgroundColor: '#156a37' }],
        filterText: [styles.filterText, isDarkMode && { color: '#aaaaaa' }],
        filterTextActive: [styles.filterTextActive, isDarkMode && { color: '#ffffff' }],
        listingCard: [styles.listingCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        imagePlaceholder: [styles.imagePlaceholder, isDarkMode && { backgroundColor: '#2d2d2d' }],
        propertyName: [styles.propertyName, isDarkMode && { color: '#ffffff' }],
        hostName: [styles.hostName, isDarkMode && { color: '#aaaaaa' }],
        divider: [styles.divider, isDarkMode && { backgroundColor: '#2b2b2b' }],
        previewBtn: [styles.previewBtn, isDarkMode && { borderColor: '#444444' }],
        previewBtnText: [styles.previewBtnText, isDarkMode && { color: '#ffffff' }],
        emptyCard: [styles.emptyCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        emptyTitle: [styles.emptyTitle, isDarkMode && { color: '#ffffff' }],
        previewContent: [styles.previewContent, isDarkMode && { backgroundColor: '#1e1e1e' }],
        modalHeader: [styles.modalHeader, isDarkMode && { borderBottomColor: '#2b2b2b' }],
        modalHeaderTitle: [styles.modalHeaderTitle, isDarkMode && { color: '#ffffff' }],
        previewImagePlace: [styles.previewImagePlace, isDarkMode && { backgroundColor: '#2d2d2d' }],
        previewName: [styles.previewName, isDarkMode && { color: '#ffffff' }],
        previewHost: [styles.previewHost, isDarkMode && { color: '#aaaaaa' }],
        specBox: [styles.specBox, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#3d3d3d' }],
        specVal: [styles.specVal, isDarkMode && { color: '#ffffff' }],
        descTitle: [styles.descTitle, isDarkMode && { color: '#ffffff' }],
        closePreviewBtn: [styles.closePreviewBtn, isDarkMode && { backgroundColor: '#156a37' }],
    };

    return (
        <View style={viewStyles.container}>
            {/* Header Title */}
            <View style={viewStyles.header}>
                <Text style={viewStyles.tabTitle}>Listings</Text>
                <Text style={styles.tabSubtitle}>Manage all boarding listings</Text>
            </View>

            {/* Filter Pill Row */}
            <View style={styles.filterRow}>
                {(['all', 'active', 'pending', 'rejected'] as FilterType[]).map((filter) => {
                    const isActive = activeFilter === filter;
                    return (
                        <TouchableOpacity
                            key={filter}
                            style={[
                                viewStyles.filterPill,
                                isActive && viewStyles.filterPillActive,
                            ]}
                            onPress={() => setActiveFilter(filter)}
                        >
                            <Text
                                style={[
                                    viewStyles.filterText,
                                    isActive && viewStyles.filterTextActive,
                                ]}
                            >
                                {filter.charAt(0).toUpperCase() + filter.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Scroll list of items */}
            <ScrollView style={styles.listScroll} showsVerticalScrollIndicator={false}>
                {filteredListings.length === 0 ? (
                    <View style={viewStyles.emptyCard}>
                        <Ionicons name="business" size={48} color={Theme.colors.dotInactive} />
                        <Text style={viewStyles.emptyTitle}>No matching listings</Text>
                        <Text style={styles.emptyDesc}>No properties match the selected filter category.</Text>
                    </View>
                ) : (
                    filteredListings.map((item) => (
                        <View key={item.id} style={viewStyles.listingCard}>
                            {/* Card Header Content */}
                            <View style={styles.cardMain}>
                                {/* Mock House Image */}
                                <View style={viewStyles.imagePlaceholder}>
                                    <Ionicons name="business-outline" size={24} color={isDarkMode ? '#ffffff' : Theme.colors.primary} />
                                </View>

                                {/* Info */}
                                <View style={styles.infoCol}>
                                    <View style={styles.nameRow}>
                                        <Text style={viewStyles.propertyName} numberOfLines={1}>
                                            {item.name}
                                        </Text>
                                        {/* Status badge */}
                                        <View
                                            style={[
                                                styles.statusBadge,
                                                item.status === 'active' && styles.badgeActive,
                                                item.status === 'pending' && styles.badgePending,
                                                item.status === 'rejected' && styles.badgeRejected,
                                                item.status === 'suspended' && styles.badgeRejected,
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.statusText,
                                                    item.status === 'active' && styles.textActive,
                                                    item.status === 'pending' && styles.textPending,
                                                    item.status === 'rejected' && styles.textRejected,
                                                    item.status === 'suspended' && styles.textRejected,
                                                ]}
                                            >
                                                {item.status}
                                            </Text>
                                        </View>
                                    </View>

                                    <Text style={viewStyles.hostName} numberOfLines={1}>
                                        {item.hostName} · {item.address}
                                    </Text>
                                    <Text style={styles.priceVal}>
                                        Rs. {item.price.toLocaleString()}/month
                                    </Text>
                                </View>
                            </View>

                            {/* Divider */}
                            <View style={viewStyles.divider} />

                            {/* Interactive buttons */}
                            <View style={styles.buttonsRow}>
                                {item.status === 'pending' ? (
                                    <>
                                        <TouchableOpacity
                                            style={styles.approveBtn}
                                            onPress={() => onApproveListing(item.id)}
                                        >
                                            <Ionicons name="checkmark-circle-outline" size={16} color="#156a37" />
                                            <Text style={styles.approveBtnText}>Approve</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            style={styles.rejectBtn}
                                            onPress={() => onRejectListing(item.id)}
                                        >
                                            <Ionicons name="close-circle-outline" size={16} color="#ef4444" />
                                            <Text style={styles.rejectBtnText}>Reject</Text>
                                        </TouchableOpacity>
                                    </>
                                ) : (
                                    <>
                                        <TouchableOpacity
                                            style={viewStyles.previewBtn}
                                            onPress={() => handleOpenPreview(item)}
                                        >
                                            <Ionicons
                                                name="eye-outline"
                                                size={16}
                                                color={isDarkMode ? '#ffffff' : Theme.colors.textDark}
                                            />
                                            <Text style={viewStyles.previewBtnText}>Preview</Text>
                                        </TouchableOpacity>

                                        {item.status === 'active' ? (
                                            <TouchableOpacity
                                                style={styles.suspendBtn}
                                                onPress={() => onSuspendListing(item.id)}
                                            >
                                                <Ionicons name="ban-outline" size={16} color="#dc2626" />
                                                <Text style={styles.suspendBtnText}>Suspend</Text>
                                            </TouchableOpacity>
                                        ) : (
                                            <TouchableOpacity
                                                style={[styles.suspendBtn, { borderColor: '#156a37', backgroundColor: '#f0fdf4' }]}
                                                onPress={() => onApproveListing(item.id)}
                                            >
                                                <Ionicons name="checkmark-circle-outline" size={16} color="#156a37" />
                                                <Text style={[styles.suspendBtnText, { color: '#156a37' }]}>Activate</Text>
                                            </TouchableOpacity>
                                        )}
                                    </>
                                )}
                            </View>
                        </View>
                    ))
                )}
                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Modal Dialog for Preview Details */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={previewVisible}
                onRequestClose={() => setPreviewVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={viewStyles.previewContent}>
                        <View style={viewStyles.modalHeader}>
                            <Text style={viewStyles.modalHeaderTitle}>Boarding House Info</Text>
                            <TouchableOpacity onPress={() => setPreviewVisible(false)}>
                                <Ionicons name="close" size={24} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} />
                            </TouchableOpacity>
                        </View>

                        {selectedListing && (
                            <View style={styles.previewBody}>
                                <View style={viewStyles.previewImagePlace}>
                                    <Ionicons name="business" size={40} color={isDarkMode ? '#ffffff' : Theme.colors.primary} />
                                    <Text style={styles.previewImageLabel}>Live Media Profile</Text>
                                </View>

                                <Text style={viewStyles.previewName}>{selectedListing.name}</Text>
                                <Text style={viewStyles.previewHost}>Landlord: {selectedListing.hostName}</Text>
                                <Text style={styles.previewAddress}>
                                    <Ionicons name="location-outline" size={14} /> {selectedListing.address}
                                </Text>

                                <View style={viewStyles.specBox}>
                                    <View>
                                        <Text style={styles.specLabel}>Rent Charge</Text>
                                        <Text style={viewStyles.specVal}>Rs. {selectedListing.price.toLocaleString()}/mo</Text>
                                    </View>
                                    <View>
                                        <Text style={styles.specLabel}>Current Rating</Text>
                                        <Text style={viewStyles.specVal}>⭐ {selectedListing.rating}</Text>
                                    </View>
                                    <View>
                                        <Text style={styles.specLabel}>Sanction Status</Text>
                                        <Text style={[styles.specVal, { color: selectedListing.status === 'active' ? '#156a37' : '#ef4444' }]}>
                                            {selectedListing.status.toUpperCase()}
                                        </Text>
                                    </View>
                                </View>

                                <Text style={styles.descTitle}>About Accommodation</Text>
                                <Text style={styles.descText}>
                                    A university matching boarding house built with all necessary amenities (water, electricity, WiFi speed tests approved) and verified safety features. Fits the typical search filters of Kandy university students.
                                </Text>
                            </View>
                        )}

                        <TouchableOpacity
                            style={viewStyles.closePreviewBtn}
                            onPress={() => setPreviewVisible(false)}
                        >
                            <Text style={styles.closePreviewBtnText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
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
    filterRow: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginVertical: 12,
    },
    filterPill: {
        backgroundColor: '#f1f5f3',
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 20,
        marginRight: 8,
    },
    filterPillActive: {
        backgroundColor: '#0b1c13',
    },
    filterText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textMuted,
        fontWeight: '600',
    },
    filterTextActive: {
        color: '#ffffff',
    },
    listScroll: {
        flex: 1,
        paddingHorizontal: 20,
    },
    emptyCard: {
        backgroundColor: '#f8faf9',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 30,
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
    listingCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        padding: 14,
        marginBottom: 14,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.01,
        shadowRadius: 3,
        elevation: 1,
    },
    cardMain: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    imagePlaceholder: {
        width: 54,
        height: 54,
        borderRadius: 12,
        backgroundColor: '#e7ede9',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    infoCol: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    propertyName: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: Theme.colors.textDark,
        fontWeight: '600',
        flex: 1,
        marginRight: 6,
    },
    statusBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    badgeActive: {
        backgroundColor: '#dcfce7',
    },
    badgePending: {
        backgroundColor: '#fef3c7',
    },
    badgeRejected: {
        backgroundColor: '#fee2e2',
    },
    statusText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 9,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    textActive: {
        color: '#15803d',
    },
    textPending: {
        color: '#d97706',
    },
    textRejected: {
        color: '#b91c1c',
    },
    hostName: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    priceVal: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: Theme.colors.primary,
        fontWeight: '700',
        marginTop: 4,
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f2',
        marginVertical: 10,
    },
    buttonsRow: {
        flexDirection: 'row',
    },
    approveBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#dcfce7',
        borderWidth: 1,
        borderColor: '#bbf7d0',
        borderRadius: 10,
        height: 34,
        marginRight: 8,
    },
    approveBtnText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        fontWeight: '700',
        color: '#156a37',
        marginLeft: 6,
    },
    rejectBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fee2e2',
        borderWidth: 1,
        borderColor: '#fecaca',
        borderRadius: 10,
        height: 34,
    },
    rejectBtnText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        fontWeight: '700',
        color: '#ef4444',
        marginLeft: 6,
    },
    previewBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 10,
        height: 34,
        marginRight: 8,
    },
    previewBtnText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textDark,
        marginLeft: 6,
        fontWeight: '600',
    },
    suspendBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#fca5a5',
        backgroundColor: '#fff5f5',
        borderRadius: 10,
        height: 34,
    },
    suspendBtnText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: '#dc2626',
        marginLeft: 6,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'flex-end',
    },
    previewContent: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 24,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f2',
        paddingBottom: 14,
        marginBottom: 16,
    },
    modalHeaderTitle: {
        fontFamily: Theme.fonts.heading,
        fontSize: 18,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
    },
    previewBody: {
        marginBottom: 20,
    },
    previewImagePlace: {
        height: 100,
        backgroundColor: '#f1f5f2',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
    },
    previewImageLabel: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
        marginTop: 4,
    },
    previewName: {
        fontFamily: Theme.fonts.heading,
        fontSize: 18,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
    },
    previewHost: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
        marginTop: 2,
    },
    previewAddress: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginTop: 4,
        marginBottom: 14,
    },
    specBox: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#f8faf9',
        borderWidth: 1,
        borderColor: '#e2ece7',
        borderRadius: 12,
        padding: 12,
        marginBottom: 14,
    },
    specLabel: {
        fontFamily: Theme.fonts.body,
        fontSize: 9,
        color: Theme.colors.textMuted,
    },
    specVal: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginTop: 2,
    },
    descTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginBottom: 4,
    },
    descText: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        lineHeight: 16,
    },
    closePreviewBtn: {
        height: 44,
        backgroundColor: '#0b1c13',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    closePreviewBtnText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: '#ffffff',
        fontWeight: '700',
    },
});
