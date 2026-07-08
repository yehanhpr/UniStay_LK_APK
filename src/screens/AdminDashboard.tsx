import React, { useState } from 'react';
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
    const [listings, setListings] = useState<Listing[]>([
        {
            id: 'l1',
            name: 'Sunrise Student Residence',
            hostName: 'Mrs. Kumari Perera',
            address: 'Peradeniya Road, Kandy',
            price: 8500,
            status: 'active',
            rating: 4.8,
        },
        {
            id: 'l2',
            name: 'Green Valley Boys Hostel',
            hostName: 'Mr. Nimal Silva',
            address: 'Gatambe, Kandy',
            price: 6500,
            status: 'active',
            rating: 4.2,
        },
        {
            id: 'l3',
            name: 'Scholars Inn',
            hostName: 'Mr. Pradeep Fernando',
            address: 'Ampitiya, Kandy',
            price: 9200,
            status: 'active',
            rating: 4.5,
        },
        {
            id: 'l4',
            name: 'Campus Corner Rooms',
            hostName: 'Mr. Kamal Jayasuriya',
            address: 'Rajapihilla Mawatha, Kandy',
            price: 7000,
            status: 'pending',
            rating: 0.0,
        },
        {
            id: 'l5',
            name: 'Nelum Mahal Ladies Boarding',
            hostName: 'Mrs. Anoma Wickramasinghe',
            address: 'Dharmaraja Road, Kandy',
            price: 8000,
            status: 'active',
            rating: 4.6,
        },
        {
            id: 'l6',
            name: 'The Study Nest',
            hostName: 'Mr. Sanjaya Rathnayake',
            address: 'Katugastota, Kandy',
            price: 7800,
            status: 'rejected',
            rating: 0.0,
        },
    ]);

    const [reports, setReports] = useState<Report[]>([
        {
            id: 'r1',
            title: 'Misleading Photos',
            listingName: 'Campus Corner Rooms',
            reporterName: 'Kasun Perera',
            reportedAgo: '2 hrs ago',
            status: 'open',
        },
        {
            id: 'r2',
            title: 'Wrong Price Listed',
            listingName: 'Green Valley Boys Hostel',
            reporterName: 'Amali Fernando',
            reportedAgo: '1 day ago',
            status: 'reviewing',
        },
        {
            id: 'r3',
            title: 'Owner Unresponsive',
            listingName: 'Scholars Inn',
            reporterName: 'Thilina Silva',
            reportedAgo: '3 days ago',
            status: 'resolved',
        },
    ]);

    const [users, setUsers] = useState<User[]>([
        {
            id: 'u1',
            fullName: 'Amali Fernando',
            email: 'amali@student.pdn.ac.lk',
            role: 'student',
            status: 'active',
            registeredAgo: '1 hr ago',
        },
        {
            id: 'u2',
            fullName: 'Mrs. Kumari Perera',
            email: 'kumari.perera@gmail.com',
            role: 'owner',
            status: 'active',
            registeredAgo: '5 min ago',
        },
        {
            id: 'u3',
            fullName: 'Kasun Perera',
            email: 'kasun.p@student.pdn.ac.lk',
            role: 'student',
            status: 'active',
            registeredAgo: '3 days ago',
        },
        {
            id: 'u4',
            fullName: 'Mr. Nimal Silva',
            email: 'nimal.silva@yahoo.com',
            role: 'owner',
            status: 'active',
            registeredAgo: '1 week ago',
        },
        {
            id: 'u5',
            fullName: 'Hostel Abuser Student',
            email: 'spammer@student.pdn.ac.lk',
            role: 'student',
            status: 'suspended',
            registeredAgo: '2 weeks ago',
        },
    ]);

    const [activities, setActivities] = useState<Activity[]>([
        {
            id: 'a1',
            type: 'owner_register',
            message: 'New owner registered: Mrs. K. Perera',
            timeAgo: '5 min ago',
        },
        {
            id: 'a2',
            type: 'flagged',
            message: 'Listing flagged by user: Campus Corner Rooms',
            timeAgo: '22 min ago',
        },
        {
            id: 'a3',
            type: 'student_signup',
            message: 'New student signup: Amali Fernando',
            timeAgo: '1 hr ago',
        },
    ]);

    // SYSTEM NOTIFICATIONS STATE
    const [notifications, setNotifications] = useState([
        {
            id: 'n1',
            title: 'Critical Flagged Listing',
            body: 'Kasun Perera flagged "Campus Corner Rooms" for Misleading Photos.',
            time: '2 hrs ago',
            read: false,
        },
        {
            id: 'n2',
            title: 'New Sign-Up Verification Required',
            body: 'Landlord "Mrs. Kumari Perera" has set up a new account profile.',
            time: '5 mins ago',
            read: false,
        },
        {
            id: 'n3',
            title: 'Weekly Report Ready',
            body: 'UniStay LK database report of boarding occupancy generated.',
            time: 'Yesterday',
            read: true,
        },
    ]);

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

    // ACTIONS FOR LISTINGS
    const handleApproveListing = (id: string) => {
        const target = listings.find((l) => l.id === id);
        if (!target) return;

        setListings(
            listings.map((l) => (l.id === id ? { ...l, status: 'active' } : l))
        );
        addActivityLog('approve', `Approved property listing: ${target.name}`);
        Alert.alert('Status Updated', `Listing "${target.name}" is now Active.`);
    };

    const handleRejectListing = (id: string) => {
        const target = listings.find((l) => l.id === id);
        if (!target) return;

        setListings(
            listings.map((l) => (l.id === id ? { ...l, status: 'rejected' } : l))
        );
        addActivityLog('reject', `Rejected property listing: ${target.name}`);
        Alert.alert('Status Updated', `Listing "${target.name}" was Rejected.`);
    };

    const handleSuspendListing = (id: string) => {
        const target = listings.find((l) => l.id === id);
        if (!target) return;

        setListings(
            listings.map((l) => (l.id === id ? { ...l, status: 'suspended' } : l))
        );
        addActivityLog('suspend', `Suspended listing: ${target.name}`);
        Alert.alert('Status Updated', `Listing "${target.name}" was Suspended.`);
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
    const handleMarkAllNotificationsRead = () => {
        setNotifications(notifications.map((n) => ({ ...n, read: true })));
    };

    const handleClearNotifications = () => {
        setNotifications([]);
    };

    // RENDER SUB VIEWS
    const renderActiveTabScreen = () => {
        switch (activeTab) {
            case 0:
                return (
                    <AdminDashboardTab
                        listings={listings}
                        unresolvedReportsCount={reports.filter((r) => r.status !== 'resolved').length}
                        totalUsersCount={users.length}
                        activeListingsCount={listings.filter((l) => l.status === 'active').length}
                        recentActivities={activities}
                        onApproveListing={handleApproveListing}
                        onRejectListing={handleRejectListing}
                        onSelectTab={(idx) => setActiveTab(idx)}
                        isDarkMode={isDarkMode}
                    />
                );
            case 1:
                return (
                    <AdminUsersTab
                        users={users}
                        onToggleUserStatus={handleToggleUserStatus}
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
