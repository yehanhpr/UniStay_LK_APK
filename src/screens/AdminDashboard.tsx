import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Alert,
    Dimensions,
    Modal,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../theme/theme';
import { supabase } from '../services/supabase';

// Import sub tabs
import AdminDashboardTab, { Listing, Activity } from './admin/AdminDashboardTab';
import AdminListingsTab from './admin/AdminListingsTab';
import AdminReportsTab, { Report } from './admin/AdminReportsTab';
import AdminUsersTab, { User } from './admin/AdminUsersTab';
import AdminSettingsTab from './admin/AdminSettingsTab';

const { width } = Dimensions.get('window');

interface AdminDashboardProps {
    onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
    const [activeTab, setActiveTab] = useState(0); // 0: Dashboard, 1: Users, 2: Listings, 3: Reports, 4: Settings
    const [maintenanceMode, setMaintenanceMode] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [notifModalVisible, setNotifModalVisible] = useState(false);

    // CENTRAL STATE SYSTEM
    const [listings, setListings] = useState<Listing[]>([]);
    const [reports, setReports] = useState<Report[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [activities, setActivities] = useState<Activity[]>([]);
    const [notifications, setNotifications] = useState<any[]>([]);

    const fetchAdminData = async () => {
        try {
            // Fetch users from profiles table
            const { data: profilesData } = await supabase
                .from('profiles')
                .select('*, student_details(university), owner_details(property_address, nic_number, nic_proof_url, status)');

            if (profilesData) {
                setUsers(profilesData.map((p: any) => {
                    let role = p.role || 'student';
                    return {
                        id: p.id,
                        fullName: p.full_name || 'Name',
                        email: p.email || 'Email',
                        role: role,
                        status: role === 'owner' ? (p.owner_details?.status || 'pending_review') : 'active',
                        nicNumber: p.owner_details?.nic_number || '',
                        nicProofUrl: p.owner_details?.nic_proof_url || '',
                        registeredAgo: new Date(p.created_at || Date.now()).toLocaleDateString(),
                    };
                }));
            }

            // Fetch listings from listings table
            const { data: listingsData } = await supabase
                .from('listings')
                .select('*, profiles(full_name)');

            if (listingsData) {
                setListings(listingsData.map((item: any) => ({
                    id: item.id,
                    name: item.name,
                    hostName: item.profiles?.full_name || 'Landlord',
                    address: item.address,
                    price: Number(item.price || 0),
                    status: item.status || 'active',
                    rating: item.rating || 5.0,
                })));
            }

            // Fetch inquiries as recent activities
            const { data: inquiriesData } = await supabase
                .from('inquiries')
                .select('*, profiles(full_name), listings(name)')
                .order('created_at', { ascending: false });

            // Fetch recent profiles to make signup logs
            const userActivities = (profilesData || [])
                .filter((p: any) => p.role !== 'admin')
                .slice(0, 5)
                .map((p: any) => ({
                    id: `usr_${p.id}`,
                    type: (p.role === 'owner' ? 'owner_register' : 'student_signup') as any,
                    message: `${p.role === 'owner' ? 'Landlord' : 'Student'} registered: ${p.full_name} (${p.email})`,
                    timeAgo: new Date(p.created_at).toLocaleDateString(),
                    timestamp: new Date(p.created_at).getTime()
                }));

            const inquiryActivities = (inquiriesData || [])
                .slice(0, 5)
                .map((i: any) => ({
                    id: `inq_${i.id}`,
                    type: 'student_signup' as any, // fallback icon type
                    message: `Inquiry by ${i.profiles?.full_name || 'Student'} on "${i.listings?.name || 'Property'}": "${i.message.substring(0, 30)}${i.message.length > 30 ? '...' : ''}"`,
                    timeAgo: new Date(i.created_at).toLocaleDateString(),
                    timestamp: new Date(i.created_at).getTime()
                }));

            // Combine and sort by timestamp desc
            const combinedAct = [...userActivities, ...inquiryActivities]
                .sort((a, b) => b.timestamp - a.timestamp)
                .map(({ timestamp, ...rest }) => rest);

            setActivities(combinedAct);

            // Fetch notifications
            const { data: notifData } = await supabase
                .from('notifications')
                .select('*')
                .order('created_at', { ascending: false });

            if (notifData) {
                setNotifications(notifData.map((n: any) => ({
                    id: n.id,
                    title: n.title,
                    body: n.body,
                    time: new Date(n.created_at).toLocaleDateString(),
                    read: n.read,
                })));
            }
        } catch (e) {
            console.error('Error fetching admin data:', e);
        }
    };

    useEffect(() => {
        fetchAdminData();
    }, []);

    // Read counter
    const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

    // HELPERS TO ADD ACTIONS TO RECENT TIMELINE
    const addActivityLog = (type: Activity['type'], message: string) => {
        const newAct: Activity = {
            id: `act_${Date.now()}`,
            type,
            message,
            timeAgo: 'Just now',
        };
        setActivities([newAct, ...activities]);

        // Add a notification too!
        const newNotif = {
            id: `notif_${Date.now()}`,
            title: type === 'flagged' ? 'System Violation Logged' : 'Admin Status Update',
            body: message,
            time: 'Just now',
            read: false,
        };
        setNotifications([newNotif, ...notifications]);
    };

    // ACTIONS FOR OWNER VERIFICATION
    const handleApproveOwner = async (id: string) => {
        const target = users.find((u) => u.id === id);
        try {
            const { error } = await supabase
                .from('owner_details')
                .update({ status: 'approved' })
                .eq('id', id);

            if (error) throw error;
            addActivityLog('approve', `Approved Landlord registration: ${target?.fullName || 'Landlord'}`);
            Alert.alert('Status Updated', 'Landlord status set to APPROVED.');
            fetchAdminData();
        } catch (e: any) {
            console.error('Error approving owner:', e);
            Alert.alert('Error', e.message || 'Failed to approve landlord.');
        }
    };

    const handleRejectOwner = async (id: string) => {
        const target = users.find((u) => u.id === id);
        try {
            const { error } = await supabase
                .from('owner_details')
                .update({ status: 'rejected' })
                .eq('id', id);

            if (error) throw error;
            addActivityLog('reject', `Rejected Landlord registration: ${target?.fullName || 'Landlord'}`);
            Alert.alert('Status Updated', 'Landlord status set to REJECTED.');
            fetchAdminData();
        } catch (e: any) {
            console.error('Error rejecting owner:', e);
            Alert.alert('Error', e.message || 'Failed to reject landlord.');
        }
    };

    // ACTIONS FOR LISTINGS
    const handleApproveListing = async (id: string) => {
        const target = listings.find((l) => l.id === id);
        if (!target) return;

        try {
            const { error } = await supabase.from('listings').update({ status: 'active' }).eq('id', id);
            if (error) throw error;
            setListings(
                listings.map((l) => (l.id === id ? { ...l, status: 'active' } : l))
            );
            addActivityLog('approve', `Approved property listing: ${target.name}`);
            Alert.alert('Status Updated', `Listing "${target.name}" is now Active.`);
        } catch (e: any) {
            console.error(e);
            Alert.alert('Error', e.message || 'Failed to approve listing.');
        }
    };

    const handleRejectListing = async (id: string) => {
        const target = listings.find((l) => l.id === id);
        if (!target) return;

        try {
            const { error } = await supabase.from('listings').update({ status: 'rejected' }).eq('id', id);
            if (error) throw error;
            setListings(
                listings.map((l) => (l.id === id ? { ...l, status: 'rejected' } : l))
            );
            addActivityLog('reject', `Rejected property listing: ${target.name}`);
            Alert.alert('Status Updated', `Listing "${target.name}" was Rejected.`);
        } catch (e: any) {
            console.error(e);
            Alert.alert('Error', e.message || 'Failed to reject listing.');
        }
    };

    const handleSuspendListing = async (id: string) => {
        const target = listings.find((l) => l.id === id);
        if (!target) return;

        try {
            const { error } = await supabase.from('listings').update({ status: 'inactive' }).eq('id', id);
            if (error) throw error;
            setListings(
                listings.map((l) => (l.id === id ? { ...l, status: 'suspended' } : l))
            );
            addActivityLog('suspend', `Suspended listing: ${target.name}`);
            Alert.alert('Status Updated', `Listing "${target.name}" was Suspended.`);
        } catch (e: any) {
            console.error(e);
            Alert.alert('Error', e.message || 'Failed to suspend listing.');
        }
    };

    // ACTIONS FOR REPORTS
    const handleReviewReport = (id: string) => {
        const target = reports.find((r) => r.id === id);
        if (!target) return;

        setReports(
            reports.map((r) => (r.id === id ? { ...r, status: 'reviewing' } : r))
        );
        addActivityLog('flagged', `Began auditing report: ${target.title}`);
        Alert.alert('Review Started', `Report status changed to Reviewing.`);
    };

    const handleResolveReport = (id: string) => {
        const target = reports.find((r) => r.id === id);
        if (!target) return;

        setReports(
            reports.map((r) => (r.id === id ? { ...r, status: 'resolved' } : r))
        );
        addActivityLog('approve', `Resolved report: ${target.title}`);
        Alert.alert('Resolved', `Report status marked as Resolved.`);
    };

    // USER MANAGEMENT
    const handleToggleUserStatus = (id: string) => {
        const target = users.find((u) => u.id === id);
        if (!target) return;

        const nextStatus = target.status === 'active' ? 'suspended' : 'active';
        setUsers(
            users.map((u) => (u.id === id ? { ...u, status: nextStatus } : u))
        );

        if (nextStatus === 'suspended') {
            addActivityLog('suspend', `Suspended user: ${target.fullName}`);
            Alert.alert('User Suspended', `Account "${target.fullName}" is now disabled.`);
        } else {
            addActivityLog('approve', `Activated user: ${target.fullName}`);
            Alert.alert('User Un-suspended', `Account "${target.fullName}" is active.`);
        }
    };

    // Clear notifications array
    const handleMarkAllNotificationsRead = async () => {
        try {
            await supabase
                .from('notifications')
                .update({ read: true });
        } catch (e) {
            console.error(e);
        }
        setNotifications(notifications.map((n) => ({ ...n, read: true })));
    };

    const handleClearNotifications = async () => {
        try {
            await supabase
                .from('notifications')
                .delete();
        } catch (e) {
            console.error(e);
        }
        setNotifications([]);
    };


    // RENDER SUB VIEWS
    const renderActiveTabScreen = () => {
        const totalRevenue = listings
            .filter((l) => l.status === 'active')
            .reduce((sum, l) => sum + (l.price || 0), 0);

        const pendingOwners = users.filter((u) => u.role === 'owner' && u.status === 'pending_review');

        switch (activeTab) {
            case 0:
                return (
                    <AdminDashboardTab
                        listings={listings}
                        unresolvedReportsCount={reports.filter((r) => r.status !== 'resolved').length}
                        totalUsersCount={users.length}
                        activeListingsCount={listings.filter((l) => l.status === 'active').length}
                        recentActivities={activities}
                        pendingOwners={pendingOwners}
                        onApproveOwner={handleApproveOwner}
                        onRejectOwner={handleRejectOwner}
                        onSelectTab={(idx) => setActiveTab(idx)}
                        isDarkMode={isDarkMode}
                        totalRevenue={totalRevenue}
                    />
                );
            case 1:
                return (
                    <AdminUsersTab
                        users={users}
                        onToggleUserStatus={handleToggleUserStatus}
                        onApproveOwner={handleApproveOwner}
                        onRejectOwner={handleRejectOwner}
                        isDarkMode={isDarkMode}
                    />
                );
            case 2:
                return (
                    <AdminListingsTab
                        listings={listings}
                        onApproveListing={handleApproveListing}
                        onRejectListing={handleRejectListing}
                        onSuspendListing={handleSuspendListing}
                        isDarkMode={isDarkMode}
                    />
                );
            case 3:
                return (
                    <AdminReportsTab
                        reports={reports}
                        onReviewReport={handleReviewReport}
                        onResolveReport={handleResolveReport}
                        isDarkMode={isDarkMode}
                    />
                );
            case 4:
                return (
                    <AdminSettingsTab
                        maintenanceMode={maintenanceMode}
                        onToggleMaintenanceMode={(val) => {
                            setMaintenanceMode(val);
                            addActivityLog('flagged', `Maintenance Mode set to: ${val ? 'ON' : 'OFF'}`);
                        }}
                        onLogout={onLogout}
                        isDarkMode={isDarkMode}
                    />
                );
            default:
                return <View style={{ flex: 1 }} />;
        }
    };

    // Style overrides for Dark Mode
    const viewStyles = {
        container: [styles.container, isDarkMode && { backgroundColor: '#121212' }],
        brandingHeader: [styles.brandingHeader, isDarkMode && { backgroundColor: '#1a1a1a', borderBottomColor: '#2b2b2b' }],
        brandingText: [styles.brandingText, isDarkMode && { color: '#ffffff' }],
        brandingRight: [styles.brandingRight, isDarkMode && { backgroundColor: '#2d2d2d' }],
        bottomNav: [styles.bottomNav, isDarkMode && { backgroundColor: '#1a1a1a', borderTopColor: '#2b2b2b' }],
    };

    return (
        <SafeAreaView style={viewStyles.container}>
            {/* Top Common Branding Header */}
            <View style={viewStyles.brandingHeader}>
                <View style={styles.brandingLeft}>
                    <View style={[styles.shieldSmall, isDarkMode && { backgroundColor: '#156a37' }]}>
                        <Ionicons name="shield" size={14} color="#ffffff" />
                    </View>
                    <Text style={viewStyles.brandingText}>UniStay Admin</Text>
                </View>

                {/* Theme & Notifications actions on the right */}
                <View style={styles.brandingActions}>
                    {/* Notification Button */}
                    <TouchableOpacity
                        style={[viewStyles.brandingRight, { marginRight: 10 }]}
                        onPress={() => setNotifModalVisible(true)}
                    >
                        <Ionicons
                            name="notifications-outline"
                            size={16}
                            color={isDarkMode ? '#ffffff' : Theme.colors.textMuted}
                        />
                        {unreadNotificationsCount > 0 && (
                            <View style={styles.notificationBadge}>
                                <Text style={styles.badgeCountText}>{unreadNotificationsCount}</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    {/* Dark/Light mode theme switch */}
                    <TouchableOpacity
                        style={viewStyles.brandingRight}
                        onPress={() => setIsDarkMode(!isDarkMode)}
                    >
                        <Ionicons
                            name={isDarkMode ? 'sunny-outline' : 'moon-outline'}
                            size={16}
                            color={isDarkMode ? '#ffffff' : Theme.colors.textMuted}
                        />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Sub Tab Panel View */}
            <View style={styles.tabContent}>{renderActiveTabScreen()}</View>

            {/* Bottom Nav Bar */}
            <View style={viewStyles.bottomNav}>
                {/* Dashboard */}
                <TouchableOpacity style={styles.navButton} onPress={() => setActiveTab(0)}>
                    <Ionicons
                        name={activeTab === 0 ? 'pulse' : 'pulse-outline'}
                        size={20}
                        color={
                            activeTab === 0
                                ? isDarkMode
                                    ? '#ffffff'
                                    : Theme.colors.textDark
                                : isDarkMode
                                    ? '#888888'
                                    : Theme.colors.textMuted
                        }
                    />
                    <Text
                        style={[
                            styles.navText,
                            isDarkMode && { color: '#888888' },
                            activeTab === 0 && [styles.navTextActive, isDarkMode && { color: '#ffffff' }],
                        ]}
                    >
                        Dashboard
                    </Text>
                </TouchableOpacity>

                {/* Users */}
                <TouchableOpacity style={styles.navButton} onPress={() => setActiveTab(1)}>
                    <Ionicons
                        name={activeTab === 1 ? 'people' : 'people-outline'}
                        size={20}
                        color={
                            activeTab === 1
                                ? isDarkMode
                                    ? '#ffffff'
                                    : Theme.colors.textDark
                                : isDarkMode
                                    ? '#888888'
                                    : Theme.colors.textMuted
                        }
                    />
                    <Text
                        style={[
                            styles.navText,
                            isDarkMode && { color: '#888888' },
                            activeTab === 1 && [styles.navTextActive, isDarkMode && { color: '#ffffff' }],
                        ]}
                    >
                        Users
                    </Text>
                </TouchableOpacity>

                {/* Listings */}
                <TouchableOpacity style={styles.navButton} onPress={() => setActiveTab(2)}>
                    <Ionicons
                        name={activeTab === 2 ? 'business' : 'business-outline'}
                        size={20}
                        color={
                            activeTab === 2
                                ? isDarkMode
                                    ? '#ffffff'
                                    : Theme.colors.textDark
                                : isDarkMode
                                    ? '#888888'
                                    : Theme.colors.textMuted
                        }
                    />
                    <Text
                        style={[
                            styles.navText,
                            isDarkMode && { color: '#888888' },
                            activeTab === 2 && [styles.navTextActive, isDarkMode && { color: '#ffffff' }],
                        ]}
                    >
                        Listings
                    </Text>
                </TouchableOpacity>

                {/* Reports */}
                <TouchableOpacity style={styles.navButton} onPress={() => setActiveTab(3)}>
                    <Ionicons
                        name={activeTab === 3 ? 'flag' : 'flag-outline'}
                        size={20}
                        color={
                            activeTab === 3
                                ? isDarkMode
                                    ? '#ffffff'
                                    : Theme.colors.textDark
                                : isDarkMode
                                    ? '#888888'
                                    : Theme.colors.textMuted
                        }
                    />
                    <Text
                        style={[
                            styles.navText,
                            isDarkMode && { color: '#888888' },
                            activeTab === 3 && [styles.navTextActive, isDarkMode && { color: '#ffffff' }],
                        ]}
                    >
                        Reports
                    </Text>
                </TouchableOpacity>

                {/* Settings */}
                <TouchableOpacity style={styles.navButton} onPress={() => setActiveTab(4)}>
                    <Ionicons
                        name={activeTab === 4 ? 'settings' : 'settings-outline'}
                        size={20}
                        color={
                            activeTab === 4
                                ? isDarkMode
                                    ? '#ffffff'
                                    : Theme.colors.textDark
                                : isDarkMode
                                    ? '#888888'
                                    : Theme.colors.textMuted
                        }
                    />
                    <Text
                        style={[
                            styles.navText,
                            isDarkMode && { color: '#888888' },
                            activeTab === 4 && [styles.navTextActive, isDarkMode && { color: '#ffffff' }],
                        ]}
                    >
                        Settings
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Notifications Modal Center */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={notifModalVisible}
                onRequestClose={() => setNotifModalVisible(false)}
            >
                <View style={[styles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
                    <View style={[styles.modalContent, isDarkMode && { backgroundColor: '#1e1e1e' }]}>
                        {/* Header */}
                        <View style={[styles.modalHeader, isDarkMode && { borderBottomColor: '#2b2b2b' }]}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Ionicons name="notifications" size={20} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} style={{ marginRight: 6 }} />
                                <Text style={[styles.modalHeaderTitle, isDarkMode && { color: '#ffffff' }]}>Notifications</Text>
                            </View>
                            <TouchableOpacity onPress={() => setNotifModalVisible(false)}>
                                <Ionicons name="close" size={24} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} />
                            </TouchableOpacity>
                        </View>

                        {/* List */}
                        <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                            {notifications.length === 0 ? (
                                <View style={styles.emptyNotifCard}>
                                    <Ionicons name="notifications-off-outline" size={40} color={Theme.colors.dotInactive} />
                                    <Text style={[styles.emptyNotifText, isDarkMode && { color: '#888888' }]}>No notifications yet.</Text>
                                </View>
                            ) : (
                                notifications.map((notif) => (
                                    <View key={notif.id} style={[styles.notifCard, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#3d3d3d' }, !notif.read && styles.unreadNotifBorder]}>
                                        <View style={styles.notifHeadRow}>
                                            <Text style={[styles.notifTitle, isDarkMode && { color: '#ffffff' }]}>{notif.title}</Text>
                                            <Text style={styles.notifTime}>{notif.time}</Text>
                                        </View>
                                        <Text style={[styles.notifBody, isDarkMode && { color: '#aaaaaa' }]}>{notif.body}</Text>
                                    </View>
                                ))
                            )}
                        </ScrollView>

                        {/* Actions */}
                        {notifications.length > 0 && (
                            <View style={styles.modalActionRow}>
                                <TouchableOpacity style={[styles.markReadBtn, isDarkMode && { borderColor: '#444444' }]} onPress={handleMarkAllNotificationsRead}>
                                    <Text style={[styles.markReadBtnText, isDarkMode && { color: '#ffffff' }]}>Mark all as read</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={styles.clearBtn} onPress={handleClearNotifications}>
                                    <Text style={styles.clearBtnText}>Clear all</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    brandingHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        height: 52,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f2',
    },
    brandingLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    shieldSmall: {
        width: 24,
        height: 24,
        borderRadius: 8,
        backgroundColor: '#0b1c13',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    brandingText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
    },
    brandingActions: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    brandingRight: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#f8faf9',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    notificationBadge: {
        position: 'absolute',
        top: -2,
        right: -2,
        backgroundColor: '#ef4444',
        borderRadius: 8,
        width: 14,
        height: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    badgeCountText: {
        fontFamily: Theme.fonts.bodyBold,
        color: '#ffffff',
        fontSize: 8,
        fontWeight: '700',
    },
    tabContent: {
        flex: 1,
    },
    bottomNav: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        height: 60,
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#f1f5f2',
    },
    navButton: {
        alignItems: 'center',
        justifyContent: 'center',
        width: width / 5,
    },
    navText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 9,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    navTextActive: {
        fontFamily: Theme.fonts.bodyBold,
        color: Theme.colors.textDark,
        fontWeight: '700',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 20,
        height: 480,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f2',
        paddingBottom: 14,
        marginBottom: 14,
    },
    modalHeaderTitle: {
        fontFamily: Theme.fonts.heading,
        fontSize: 18,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
    },
    modalScroll: {
        flex: 1,
    },
    emptyNotifCard: {
        paddingVertical: 60,
        alignItems: 'center',
        justifyContent: 'center',
    },
    emptyNotifText: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
        marginTop: 10,
    },
    notifCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 14,
        padding: 12,
        marginBottom: 10,
    },
    unreadNotifBorder: {
        borderColor: '#93c5fd',
        borderLeftWidth: 4,
    },
    notifHeadRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    notifTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        fontWeight: '600',
        color: Theme.colors.textDark,
        flex: 1,
        paddingRight: 6,
    },
    notifTime: {
        fontFamily: Theme.fonts.body,
        fontSize: 9,
        color: Theme.colors.textMuted,
    },
    notifBody: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginTop: 4,
        lineHeight: 15,
    },
    modalActionRow: {
        flexDirection: 'row',
        marginTop: 14,
        paddingTop: 10,
    },
    markReadBtn: {
        flex: 1,
        height: 38,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    markReadBtnText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    clearBtn: {
        flex: 1,
        height: 38,
        backgroundColor: '#fee2e2',
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    clearBtnText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: '#dc2626',
        fontWeight: '700',
    },
});
