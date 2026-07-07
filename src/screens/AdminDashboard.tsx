import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Alert,
    Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Theme } from '../theme/theme';
import { supabase } from '../services/supabase';

const { width } = Dimensions.get('window');

interface AdminDashboardProps {
    onLogout: () => void;
}

interface PendingOwner {
    id: string;
    fullName: string;
    nic: string;
    address: string;
    documentName: string;
    status: 'Pending' | 'Approved' | 'Rejected';
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
    const handleLogout = async () => {
        await supabase.auth.signOut();
        onLogout();
    };

    // Realistic Interactive state for pending owner Approvals
    const [pendingOwners, setPendingOwners] = useState<PendingOwner[]>([
        {
            id: '1',
            fullName: 'Amara Perera',
            nic: '198427901038',
            address: 'No. 45, Lagoon Avenue, Moratuwa',
            documentName: 'NIC_Front_Back.pdf',
            status: 'Pending',
        },
        {
            id: '2',
            fullName: 'Ranjith Silva',
            nic: '197609204561',
            address: '12/A, Galle Road, Katubedda',
            documentName: 'Land_Deed_Copy.png',
            status: 'Pending',
        },
    ]);

    const handleAction = (id: string, action: 'Approve' | 'Reject') => {
        setPendingOwners(
            pendingOwners.map((owner) =>
                owner.id === id
                    ? { ...owner, status: action === 'Approve' ? 'Approved' : 'Rejected' }
                    : owner
            )
        );
        Alert.alert(
            'Success',
            `Owner registration has been successfully ${action === 'Approve' ? 'Approved' : 'Rejected'}.`
        );
    };

    const activePendingCount = pendingOwners.filter((o) => o.status === 'Pending').length;

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.welcomeText}>System Operations,</Text>
                        <Text style={styles.titleText}>Admin Portal</Text>
                    </View>
                    <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                        <Ionicons name="log-out-outline" size={22} color="#dc2626" />
                    </TouchableOpacity>
                </View>

                {/* Audit Statistics Grid */}
                <View style={styles.statsContainer}>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>184</Text>
                        <Text style={styles.statLabel}>Students</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={styles.statNumber}>32</Text>
                        <Text style={styles.statLabel}>Owners</Text>
                    </View>
                    <View style={styles.statCard}>
                        <Text style={[styles.statNumber, { color: '#d97706' }]}>{activePendingCount}</Text>
                        <Text style={styles.statLabel}>Pending Reviews</Text>
                    </View>
                </View>

                {/* Approvals Review Section */}
                <Text style={styles.sectionHeader}>Verification Audits</Text>

                {pendingOwners.length === 0 ? (
                    <View style={styles.emptyCard}>
                        <Ionicons name="shield-checkmark" size={32} color={Theme.colors.primary} />
                        <Text style={styles.emptyText}>All submissions cleared! No pending owner profiles.</Text>
                    </View>
                ) : (
                    pendingOwners.map((owner) => (
                        <View key={owner.id} style={styles.ownerCard}>
                            <View style={styles.cardHeader}>
                                <View style={styles.ownerNameRow}>
                                    <View style={styles.avatar}>
                                        <Text style={styles.avatarText}>{owner.fullName.charAt(0)}</Text>
                                    </View>
                                    <View>
                                        <Text style={styles.ownerName}>{owner.fullName}</Text>
                                        <Text style={styles.ownerNic}>NIC: {owner.nic}</Text>
                                    </View>
                                </View>
                                <View style={[
                                    styles.statusTag,
                                    owner.status === 'Approved' && styles.tagApproved,
                                    owner.status === 'Rejected' && styles.tagRejected,
                                ]}>
                                    <Text style={[
                                        styles.statusTagText,
                                        owner.status === 'Approved' && styles.textApproved,
                                        owner.status === 'Rejected' && styles.textRejected,
                                    ]}>{owner.status}</Text>
                                </View>
                            </View>

                            <View style={styles.detailsRow}>
                                <Feather name="map-pin" size={14} color={Theme.colors.textMuted} style={styles.detailIcon} />
                                <Text style={styles.detailText}>{owner.address}</Text>
                            </View>

                            <View style={styles.detailsRow}>
                                <Feather name="file" size={14} color={Theme.colors.textMuted} style={styles.detailIcon} />
                                <Text style={[styles.detailText, { textDecorationLine: 'underline' }]}>{owner.documentName}</Text>
                            </View>

                            {owner.status === 'Pending' && (
                                <View style={styles.actionRow}>
                                    <TouchableOpacity
                                        style={styles.rejectButton}
                                        onPress={() => handleAction(owner.id, 'Reject')}
                                    >
                                        <Text style={styles.rejectText}>Reject</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.approveButton}
                                        onPress={() => handleAction(owner.id, 'Approve')}
                                    >
                                        <Text style={styles.approveText}>Approve</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    ))
                )}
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
        backgroundColor: '#fef2f2',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    statCard: {
        width: '30%',
        alignItems: 'center',
        paddingVertical: 18,
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 14,
        backgroundColor: '#f8faf9',
    },
    statNumber: {
        fontFamily: Theme.fonts.heading,
        fontSize: 24,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
        marginBottom: 4,
    },
    statLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textMuted,
        textAlign: 'center',
    },
    sectionHeader: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 18,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginBottom: 15,
        marginTop: 5,
    },
    ownerCard: {
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 16,
        backgroundColor: '#ffffff',
        marginBottom: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 14,
    },
    ownerNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Theme.colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontFamily: Theme.fonts.bodyBold,
        fontWeight: '700',
        fontSize: 16,
        color: Theme.colors.primary,
    },
    ownerName: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 15,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    ownerNic: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    statusTag: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        backgroundColor: '#fffbeb',
    },
    tagApproved: {
        backgroundColor: '#f0fdf4',
    },
    tagRejected: {
        backgroundColor: '#fef2f2',
    },
    statusTagText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: '#b45309',
        fontWeight: '600',
    },
    textApproved: {
        color: '#16a34a',
    },
    textRejected: {
        color: '#dc2626',
    },
    detailsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    detailIcon: {
        marginRight: 8,
    },
    detailText: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textMuted,
        flex: 1,
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f2',
        paddingTop: 14,
    },
    rejectButton: {
        borderWidth: 1,
        borderColor: '#fca5a5',
        borderRadius: 10,
        width: '48%',
        paddingVertical: 10,
        alignItems: 'center',
    },
    rejectText: {
        fontFamily: Theme.fonts.bodyMedium,
        color: '#dc2626',
        fontSize: 13,
        fontWeight: '600',
    },
    approveButton: {
        backgroundColor: Theme.colors.primary,
        borderRadius: 10,
        width: '48%',
        paddingVertical: 10,
        alignItems: 'center',
    },
    approveText: {
        fontFamily: Theme.fonts.bodyMedium,
        color: '#ffffff',
        fontSize: 13,
        fontWeight: '600',
    },
    emptyCard: {
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 30,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f8faf9',
    },
    emptyText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 13,
        color: Theme.colors.primary,
        textAlign: 'center',
        marginTop: 12,
        fontWeight: '600',
    },
});
