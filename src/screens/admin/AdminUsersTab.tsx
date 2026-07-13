import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Linking,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../../theme/theme';

export interface User {
    id: string;
    fullName: string;
    email: string;
    role: 'student' | 'owner';
    status: 'active' | 'suspended' | 'pending_review' | 'approved' | 'rejected';
    registeredAgo: string;
    nicNumber?: string;
    nicProofUrl?: string;
}

interface AdminUsersTabProps {
    users: User[];
    onToggleUserStatus: (id: string) => void;
    onApproveOwner?: (id: string) => void;
    onRejectOwner?: (id: string) => void;
    isDarkMode?: boolean;
}

type TabType = 'all' | 'students' | 'owners';

export default function AdminUsersTab({
    users,
    onToggleUserStatus,
    onApproveOwner,
    onRejectOwner,
    isDarkMode = false,
}: AdminUsersTabProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState<TabType>('all');

    // Filter logic
    const filteredUsers = users.filter((user) => {
        // Search filter
        const matchesQuery =
            user.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase());

        // Role filter
        if (activeTab === 'students') {
            return matchesQuery && user.role === 'student';
        }
        if (activeTab === 'owners') {
            return matchesQuery && user.role === 'owner';
        }
        return matchesQuery;
    });

    const handleOpenProof = (url: string) => {
        if (!url) {
            Alert.alert('Proof Unavailable', 'No proof file path is specified for this account.');
            return;
        }
        // Since URL could be a supabase storage path relative or absolute, construct it
        // Or if it starts with http, open directly.
        const targetUrl = url.startsWith('http')
            ? url
            : `https://yeshravi1.supabase.co/storage/v1/object/public/listings/${url}`; // default bucket fallback

        Linking.openURL(targetUrl).catch(() => {
            Alert.alert('Error', 'Could not open verification document link.');
        });
    };

    const viewStyles = {
        container: [styles.container, isDarkMode && { backgroundColor: '#121212' }],
        header: [styles.header, isDarkMode && { borderBottomColor: '#2b2b2b' }],
        tabTitle: [styles.tabTitle, isDarkMode && { color: '#ffffff' }],
        segmentedRow: [styles.segmentedRow, isDarkMode && { backgroundColor: '#2d2d2d' }],
        segmentBtnActive: [styles.segmentBtnActive, isDarkMode && { backgroundColor: '#1e1e1e' }],
        segmentTextActive: [styles.segmentTextActive, isDarkMode && { color: '#ffffff' }],
        searchContainer: [styles.searchContainer, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        searchInput: [styles.searchInput, isDarkMode && { color: '#ffffff' }],
        userCard: [styles.userCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        avatarCircle: [styles.avatarCircle, isDarkMode && { backgroundColor: '#2d2d2d' }],
        avatarText: [styles.avatarText, isDarkMode && { color: '#ffffff' }],
        userName: [styles.userName, isDarkMode && { color: '#ffffff' }],
        userEmail: [styles.userEmail, isDarkMode && { color: '#aaaaaa' }],
        divider: [styles.divider, isDarkMode && { backgroundColor: '#2b2b2b' }],
        emptyCard: [styles.emptyCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }],
        emptyTitle: [styles.emptyTitle, isDarkMode && { color: '#ffffff' }],
    };

    return (
        <View style={viewStyles.container}>
            {/* Header */}
            <View style={viewStyles.header}>
                <Text style={viewStyles.tabTitle}>Users</Text>
                <Text style={styles.tabSubtitle}>Manage student and owner profiles</Text>
            </View>

            {/* Sub segment selectors */}
            <View style={viewStyles.segmentedRow}>
                {(['all', 'students', 'owners'] as TabType[]).map((tab) => {
                    const isActive = activeTab === tab;
                    return (
                        <TouchableOpacity
                            key={tab}
                            style={[
                                styles.segmentBtn,
                                isActive && viewStyles.segmentBtnActive,
                            ]}
                            onPress={() => setActiveTab(tab)}
                        >
                            <Text
                                style={[
                                    styles.segmentText,
                                    isActive && viewStyles.segmentTextActive,
                                ]}
                            >
                                {tab === 'all'
                                    ? 'All Users'
                                    : tab === 'students'
                                        ? 'Students'
                                        : 'Owners'}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Search Input */}
            <View style={viewStyles.searchContainer}>
                <Ionicons name="search" size={16} color={Theme.colors.textMuted} style={styles.searchIcon} />
                <TextInput
                    style={viewStyles.searchInput}
                    placeholder="Search by name or email..."
                    placeholderTextColor={Theme.colors.textPlaceholder}
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                {searchQuery !== '' && (
                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                        <Ionicons name="close-circle" size={16} color={Theme.colors.textMuted} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Scrollable list */}
            <ScrollView style={styles.listScroll} showsVerticalScrollIndicator={false}>
                {filteredUsers.length === 0 ? (
                    <View style={viewStyles.emptyCard}>
                        <Ionicons name="people-outline" size={48} color={Theme.colors.dotInactive} />
                        <Text style={viewStyles.emptyTitle}>No matching users</Text>
                        <Text style={styles.emptyDesc}>Try searching for a different keyword or name.</Text>
                    </View>
                ) : (
                    filteredUsers.map((item) => (
                        <View key={item.id} style={viewStyles.userCard}>
                            {/* main info */}
                            <View style={styles.cardHeader}>
                                <View style={viewStyles.avatarCircle}>
                                    <Text style={viewStyles.avatarText}>{item.fullName.charAt(0)}</Text>
                                </View>

                                <View style={styles.rightContent}>
                                    <View style={styles.nameRow}>
                                        <Text style={viewStyles.userName}>{item.fullName}</Text>
                                        {/* role badge */}
                                        <View style={[styles.roleBadge, item.role === 'student' ? styles.studentBadge : styles.ownerBadge]}>
                                            <Text style={[styles.roleText, item.role === 'student' ? styles.studentText : styles.ownerText]}>
                                                {item.role}
                                            </Text>
                                        </View>
                                    </View>

                                    <Text style={viewStyles.userEmail}>{item.email}</Text>

                                    {item.role === 'owner' && item.nicNumber ? (
                                        <Text style={styles.userSub}>NIC: {item.nicNumber}</Text>
                                    ) : null}

                                    {item.role === 'owner' && item.nicProofUrl ? (
                                        <TouchableOpacity onPress={() => handleOpenProof(item.nicProofUrl!)}>
                                            <Text style={[styles.userSub, { color: Theme.colors.primary, textDecorationLine: 'underline', marginTop: 4 }]}>
                                                View NIC Proof Document
                                            </Text>
                                        </TouchableOpacity>
                                    ) : (
                                        <Text style={styles.userSub}>Reg: {item.registeredAgo}</Text>
                                    )}

                                    <View style={styles.statusRow}>
                                        <Text style={styles.statusLabel}>Status: </Text>
                                        <Text
                                            style={[
                                                styles.statusVal,
                                                item.status === 'active' || item.status === 'approved'
                                                    ? { color: '#156a37' }
                                                    : item.status === 'pending_review'
                                                        ? { color: '#d97706' }
                                                        : { color: '#ef4444' },
                                            ]}
                                        >
                                            {item.status.toUpperCase()}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            {/* footer toggle button */}
                            <View style={viewStyles.divider} />

                            {item.role === 'owner' && item.status === 'pending_review' ? (
                                <View style={{ flexDirection: 'row' }}>
                                    <TouchableOpacity
                                        style={[styles.actionBtn, { flex: 1, borderColor: '#bbf7d0', backgroundColor: '#f0fdf4', marginRight: 8 }]}
                                        onPress={() => onApproveOwner && onApproveOwner(item.id)}
                                    >
                                        <Ionicons name="checkmark-circle-outline" size={14} color="#156a37" style={{ marginRight: 6 }} />
                                        <Text style={[styles.actionBtnText, { color: '#156a37' }]}>Approve</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.actionBtn, { flex: 1, borderColor: '#fca5a5', backgroundColor: '#fff5f5' }]}
                                        onPress={() => onRejectOwner && onRejectOwner(item.id)}
                                    >
                                        <Ionicons name="close-circle-outline" size={14} color="#ef4444" style={{ marginRight: 6 }} />
                                        <Text style={[styles.actionBtnText, { color: '#ef4444' }]}>Reject</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <TouchableOpacity
                                    style={[
                                        styles.actionBtn,
                                        item.status === 'active' || item.status === 'approved'
                                            ? styles.actionSuspend
                                            : styles.actionUnsuspend,
                                    ]}
                                    onPress={() => onToggleUserStatus(item.id)}
                                >
                                    <Ionicons
                                        name={
                                            item.status === 'active' || item.status === 'approved' ? 'ban-outline' : 'checkmark-circle-outline'
                                        }
                                        size={14}
                                        color={item.status === 'active' || item.status === 'approved' ? '#ef4444' : '#156a37'}
                                        style={{ marginRight: 6 }}
                                    />
                                    <Text
                                        style={[
                                            styles.actionBtnText,
                                            item.status === 'active' || item.status === 'approved'
                                                ? { color: '#ef4444' }
                                                : { color: '#156a37' },
                                        ]}
                                    >
                                        {item.status === 'active' || item.status === 'approved' ? 'Suspend User' : 'Activate User'}
                                    </Text>
                                </TouchableOpacity>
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
    segmentedRow: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginVertical: 12,
        backgroundColor: '#f1f5f3',
        marginHorizontal: 20,
        padding: 4,
        borderRadius: 10,
    },
    segmentBtn: {
        flex: 1,
        paddingVertical: 7,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 8,
    },
    segmentBtnActive: {
        backgroundColor: '#ffffff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    segmentText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textMuted,
        fontWeight: '600',
    },
    segmentTextActive: {
        color: Theme.colors.textDark,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8faf9',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 12,
        marginHorizontal: 20,
        paddingHorizontal: 12,
        height: 40,
        marginBottom: 14,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textDark,
        height: '100%',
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
        marginTop: 25,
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
    userCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 14,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.01,
        shadowRadius: 3,
        elevation: 1,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    avatarCircle: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: Theme.colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 16,
        color: Theme.colors.primary,
        fontWeight: 'bold',
    },
    rightContent: {
        flex: 1,
    },
    nameRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    userName: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    roleBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    studentBadge: {
        backgroundColor: '#eff6ff',
    },
    ownerBadge: {
        backgroundColor: '#fdf2f8',
    },
    roleText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 9,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    studentText: {
        color: '#2563eb',
    },
    ownerText: {
        color: '#db2777',
    },
    userEmail: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    userSub: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
        marginTop: 4,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    statusLabel: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
    },
    statusVal: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        fontWeight: '700',
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f2',
        marginVertical: 10,
    },
    actionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderRadius: 10,
        height: 32,
    },
    actionSuspend: {
        borderColor: '#fca5a5',
        backgroundColor: '#fff5f5',
    },
    actionUnsuspend: {
        borderColor: '#bbf7d0',
        backgroundColor: '#f0fdf4',
    },
    actionBtnText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        fontWeight: '600',
    },
});
