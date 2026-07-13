import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Alert,
    Modal,
    ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../theme/theme';
import { supabase } from '../services/supabase';

// Import sub-screens
import OwnerHomeTab from './owner/OwnerHomeTab';
import OwnerListingsTab from './owner/OwnerListingsTab';
import OwnerInquiriesTab from './owner/OwnerInquiriesTab';
import OwnerAnalyticsTab from './owner/OwnerAnalyticsTab';
import OwnerProfileTab from './owner/OwnerProfileTab';

interface OwnerDashboardProps {
    onLogout: () => void;
}

interface Listing {
    id: string;
    name: string;
    address: string;
    price: number;
    views: number;
    inquiries: number;
    rating: number;
    status: 'active' | 'inactive';
    photos?: string[];
    latitude?: number;
    longitude?: number;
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

interface LandlordProfile {
    fullName: string;
    phone: string;
    email: string;
    nic: string;
    address: string;
    avatarUrl?: string;
}

export default function OwnerDashboard({ onLogout }: OwnerDashboardProps) {
    const [activeTab, setActiveTab] = useState<'home' | 'listings' | 'inquiries' | 'analytics' | 'profile'>('home');
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [notifModalVisible, setNotifModalVisible] = useState(false);

    // Initial notifications state for landords
    const [notifications, setNotifications] = useState([
        {
            id: 'on1',
            title: 'New Student Inquiry',
            body: 'Kasun Perera sent a request for Sunrise Student Residence.',
            time: '2 hrs ago',
            read: false,
        },
        {
            id: 'on2',
            title: 'Listing Approved',
            body: 'Your boarding place Golden Valley Boys Hostel is approved by Admin.',
            time: '5 hrs ago',
            read: false,
        },
        {
            id: 'on3',
            title: 'System Alert',
            body: 'Platform Commission rates updated to 5%. Check settings page.',
            time: 'Yesterday',
            read: true,
        },
    ]);

    const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

    const handleMarkAllNotificationsRead = () => {
        setNotifications(notifications.map((n) => ({ ...n, read: true })));
    };

    const handleClearNotifications = () => {
        setNotifications([]);
    };

    // 1. Listings State (Initialized with Mock data matching screenshot)
    const [listings, setListings] = useState<Listing[]>([
        {
            id: '1',
            name: 'Sunrise Student Residence',
            address: 'Peradeniya Road, Kandy',
            price: 8500,
            views: 240,
            inquiries: 12,
            rating: 4.8,
            status: 'active',
            photos: ['https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=500&q=80'],
            latitude: 7.275,
            longitude: 80.605,
        },
        {
            id: '2',
            name: 'Green Valley Boys Hostel',
            address: 'Gatambe, Kandy',
            price: 6500,
            views: 240,
            inquiries: 12,
            rating: 4.5,
            status: 'active',
            photos: ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=500&q=80'],
            latitude: 7.271,
            longitude: 80.601,
        },
        {
            id: '3',
            name: 'Scholars Inn',
            address: 'Ampitiya, Kandy',
            price: 9200,
            views: 240,
            inquiries: 12,
            rating: 4.9,
            status: 'active',
            photos: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=500&q=80'],
            latitude: 7.283,
            longitude: 80.648,
        },
    ]);

    // 2. Inquiries State (Initialized with Mock data matching screenshot)
    const [inquiries, setInquiries] = useState<Inquiry[]>([
        {
            id: '1',
            sender: 'Kasun Perera',
            university: 'Univ. of Peradeniya',
            property: 'Sunrise Student Residence',
            message: 'Is the single room available from January? What is the deposit?',
            time: '2 hrs ago',
            status: 'new',
        },
        {
            id: '2',
            sender: 'Nishani Jayawardena',
            university: 'SLIIT Kandy',
            property: 'Green Valley Boys Hostel',
            message: 'Can I visit tomorrow at 3pm for a viewing?',
            time: '5 hrs ago',
            status: 'replied',
        },
        {
            id: '3',
            sender: 'Thilina Silva',
            university: 'Univ. of Peradeniya',
            property: 'Sunrise Student Residence',
            message: 'What is the deposit amount and is it refundable?',
            time: 'Yesterday',
            status: 'pending',
        },
        {
            id: '4',
            sender: 'Amali Fernando',
            university: 'Kandy Tech College',
            property: 'Green Valley Boys Hostel',
            message: 'Does the room include electricity in the price?',
            time: '2 days ago',
            status: 'replied',
        },
    ]);

    // 3. Profile details state
    const [profile, setProfile] = useState<LandlordProfile>({
        fullName: 'Mr. Nimal Silva',
        phone: '071-234-5678',
        email: 'nimal.silva@email.com',
        nic: '9XXXXXX1234V',
        address: 'Gatambe, Kandy',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    });

    // Try to load custom registered metadata from database if verified profile exists
    useEffect(() => {
        const fetchRealProfile = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    const { data: dbProfile } = await supabase
                        .from('profiles')
                        .select('full_name, email, phone_number')
                        .eq('id', user.id)
                        .single();

                    const { data: dbDetails } = await supabase
                        .from('owner_details')
                        .select('nic_number, property_address, whatsapp_number')
                        .eq('id', user.id)
                        .single();

                    if (dbProfile) {
                        setProfile({
                            fullName: dbProfile.full_name || user.email?.split('@')[0] || 'Landlord',
                            phone: dbProfile.phone_number || 'Not provided',
                            email: dbProfile.email || user.email || '',
                            nic: dbDetails?.nic_number || 'Under review',
                            address: dbDetails?.property_address || 'Under review',
                            avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
                        });
                    }
                }
            } catch (err) {
                console.log('Error pulling owner info:', err);
            }
        };

        fetchRealProfile();
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        onLogout();
    };

    // State updaters for child tabs
    const handleAddListing = (name: string, address: string, price: number, photos?: string[], latitude?: number, longitude?: number) => {
        const newListing: Listing = {
            id: Date.now().toString(),
            name,
            address,
            price,
            views: 0,
            inquiries: 0,
            rating: 5.0,
            status: 'active',
            photos: photos || [],
            latitude,
            longitude,
        };
        setListings([newListing, ...listings]);
    };

    const handleEditListing = (id: string, name: string, address: string, price: number, photos?: string[], latitude?: number, longitude?: number) => {
        setListings(listings.map(l => l.id === id ? { ...l, name, address, price, photos: photos || [], latitude, longitude } : l));
    };

    const handleDeleteListing = (id: string) => {
        setListings(listings.filter(l => l.id !== id));
    };

    const handleUpdateInquiryStatus = (id: string, status: 'replied' | 'pending') => {
        setInquiries(inquiries.map(inq => inq.id === id ? { ...inq, status } : inq));
    };

    const handleUpdateProfile = (updatedProfile: LandlordProfile) => {
        setProfile(updatedProfile);
    };

    const renderActiveContent = () => {
        switch (activeTab) {
            case 'listings':
                return (
                    <OwnerListingsTab
                        listings={listings}
                        onAddListing={handleAddListing}
                        onEditListing={handleEditListing}
                        onDeleteListing={handleDeleteListing}
                        isDarkMode={isDarkMode}
                    />
                );
            case 'inquiries':
                return (
                    <OwnerInquiriesTab
                        inquiries={inquiries}
                        onUpdateInquiryStatus={handleUpdateInquiryStatus}
                        isDarkMode={isDarkMode}
                    />
                );
            case 'analytics':
                return (
                    <OwnerAnalyticsTab
                        listings={listings}
                        inquiryCount={inquiries.length}
                        isDarkMode={isDarkMode}
                    />
                );
            case 'profile':
                return (
                    <OwnerProfileTab
                        profile={profile}
                        onUpdateProfile={handleUpdateProfile}
                        onLogout={handleLogout}
                        isDarkMode={isDarkMode}
                    />
                );
            case 'home':
            default:
                return (
                    <OwnerHomeTab
                        fullName={profile.fullName}
                        listings={listings}
                        inquiries={inquiries}
                        onNavigateTab={setActiveTab}
                        onDeleteListing={handleDeleteListing}
                        isDarkMode={isDarkMode}
                    />
                );
        }
    };

    return (
        <SafeAreaView style={[styles.safeContainer, isDarkMode && { backgroundColor: '#121212' }]} edges={['top', 'left', 'right']}>
            {/* Top Common bar Header */}
            <View style={[styles.topToolbar, isDarkMode && { backgroundColor: '#1a1a1a', borderBottomColor: '#2b2b2b' }]}>
                <View style={styles.logoRow}>
                    <View style={[styles.brandIcon, isDarkMode && { backgroundColor: '#156a37' }]}>
                        <Ionicons name="home" size={14} color="#ffffff" />
                    </View>
                    <Text style={[styles.brandText, isDarkMode && { color: '#ffffff' }]}>UniStay Owner</Text>
                </View>

                <View style={styles.headerActionIcons}>
                    {/* Appearance Switch */}
                    <TouchableOpacity
                        style={[styles.toolbarIcon, isDarkMode && { backgroundColor: '#2d2d2d' }]}
                        onPress={() => setIsDarkMode(!isDarkMode)}
                    >
                        <Ionicons
                            name={isDarkMode ? 'sunny-outline' : 'moon-outline'}
                            size={18}
                            color={isDarkMode ? '#ffffff' : Theme.colors.textDark}
                        />
                    </TouchableOpacity>

                    {/* Notifications Bell */}
                    <TouchableOpacity
                        style={[styles.toolbarIcon, isDarkMode && { backgroundColor: '#2d2d2d' }]}
                        onPress={() => setNotifModalVisible(true)}
                    >
                        <Ionicons
                            name="notifications-outline"
                            size={18}
                            color={isDarkMode ? '#ffffff' : Theme.colors.textDark}
                        />
                        {unreadNotificationsCount > 0 && <View style={[styles.toolbarNotificationDot, { backgroundColor: '#ef4444' }]} />}
                    </TouchableOpacity>
                </View>
            </View>

            {/* Sub Viewport Component Frame */}
            <View style={{ flex: 1 }}>
                {renderActiveContent()}
            </View>

            {/* Bottom Tab navigation */}
            <View style={[styles.bottomTabBar, isDarkMode && { backgroundColor: '#1a1a1a', borderTopColor: '#2b2b2b' }]}>
                {/* Home */}
                <TouchableOpacity
                    style={styles.tabButton}
                    onPress={() => setActiveTab('home')}
                >
                    <Ionicons
                        name={activeTab === 'home' ? 'home' : 'home-outline'}
                        size={20}
                        color={activeTab === 'home' ? Theme.colors.primary : isDarkMode ? '#888888' : Theme.colors.textMuted}
                    />
                    <Text style={[
                        styles.tabLabel,
                        isDarkMode && { color: '#888888' },
                        activeTab === 'home' && [styles.tabLabelActive, isDarkMode && { color: '#ffffff' }]
                    ]}>
                        Home
                    </Text>
                </TouchableOpacity>

                {/* Listings */}
                <TouchableOpacity
                    style={styles.tabButton}
                    onPress={() => setActiveTab('listings')}
                >
                    <Ionicons
                        name={activeTab === 'listings' ? 'business' : 'business-outline'}
                        size={20}
                        color={activeTab === 'listings' ? Theme.colors.primary : isDarkMode ? '#888888' : Theme.colors.textMuted}
                    />
                    <Text style={[
                        styles.tabLabel,
                        isDarkMode && { color: '#888888' },
                        activeTab === 'listings' && [styles.tabLabelActive, isDarkMode && { color: '#ffffff' }]
                    ]}>
                        Listings
                    </Text>
                </TouchableOpacity>

                {/* Inquiries */}
                <TouchableOpacity
                    style={styles.tabButton}
                    onPress={() => setActiveTab('inquiries')}
                >
                    <Ionicons
                        name={activeTab === 'inquiries' ? 'chatbubbles' : 'chatbubbles-outline'}
                        size={20}
                        color={activeTab === 'inquiries' ? Theme.colors.primary : isDarkMode ? '#888888' : Theme.colors.textMuted}
                    />
                    <Text style={[
                        styles.tabLabel,
                        isDarkMode && { color: '#888888' },
                        activeTab === 'inquiries' && [styles.tabLabelActive, isDarkMode && { color: '#ffffff' }]
                    ]}>
                        Inquiries
                    </Text>
                </TouchableOpacity>

                {/* Analytics */}
                <TouchableOpacity
                    style={styles.tabButton}
                    onPress={() => setActiveTab('analytics')}
                >
                    <Ionicons
                        name={activeTab === 'analytics' ? 'bar-chart' : 'bar-chart-outline'}
                        size={20}
                        color={activeTab === 'analytics' ? Theme.colors.primary : isDarkMode ? '#888888' : Theme.colors.textMuted}
                    />
                    <Text style={[
                        styles.tabLabel,
                        isDarkMode && { color: '#888888' },
                        activeTab === 'analytics' && [styles.tabLabelActive, isDarkMode && { color: '#ffffff' }]
                    ]}>
                        Analytics
                    </Text>
                </TouchableOpacity>

                {/* Profile */}
                <TouchableOpacity
                    style={styles.tabButton}
                    onPress={() => setActiveTab('profile')}
                >
                    <Ionicons
                        name={activeTab === 'profile' ? 'person' : 'person-outline'}
                        size={20}
                        color={activeTab === 'profile' ? Theme.colors.primary : isDarkMode ? '#888888' : Theme.colors.textMuted}
                    />
                    <Text style={[
                        styles.tabLabel,
                        isDarkMode && { color: '#888888' },
                        activeTab === 'profile' && [styles.tabLabelActive, isDarkMode && { color: '#ffffff' }]
                    ]}>
                        Profile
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
                <View style={[notifStyles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
                    <View style={[notifStyles.modalContent, isDarkMode && { backgroundColor: '#1e1e1e' }]}>
                        {/* Header */}
                        <View style={[notifStyles.modalHeader, isDarkMode && { borderBottomColor: '#2b2b2b' }]}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Ionicons name="notifications" size={20} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} style={{ marginRight: 6 }} />
                                <Text style={[notifStyles.modalHeaderTitle, isDarkMode && { color: '#ffffff' }]}>Notifications Center</Text>
                            </View>
                            <TouchableOpacity onPress={() => setNotifModalVisible(false)}>
                                <Ionicons name="close" size={24} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} />
                            </TouchableOpacity>
                        </View>

                        {/* List */}
                        <ScrollView style={notifStyles.modalScroll}>
                            {notifications.length === 0 ? (
                                <View style={notifStyles.emptyNotifCard}>
                                    <Ionicons name="notifications-off-outline" size={40} color={Theme.colors.dotInactive} />
                                    <Text style={[notifStyles.emptyNotifText, isDarkMode && { color: '#888888' }]}>No notifications yet.</Text>
                                </View>
                            ) : (
                                notifications.map((notif) => (
                                    <View key={notif.id} style={[notifStyles.notifCard, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#3d3d3d' }, !notif.read && notifStyles.unreadNotifBorder]}>
                                        <View style={notifStyles.notifHeadRow}>
                                            <Text style={[notifStyles.notifTitle, isDarkMode && { color: '#ffffff' }]}>{notif.title}</Text>
                                            <Text style={notifStyles.notifTime}>{notif.time}</Text>
                                        </View>
                                        <Text style={[notifStyles.notifBody, isDarkMode && { color: '#aaaaaa' }]}>{notif.body}</Text>
                                    </View>
                                ))
                            )}
                        </ScrollView>

                        {/* Actions */}
                        {notifications.length > 0 && (
                            <View style={notifStyles.modalActionRow}>
                                <TouchableOpacity style={[notifStyles.markReadBtn, isDarkMode && { borderColor: '#444444' }]} onPress={handleMarkAllNotificationsRead}>
                                    <Text style={[notifStyles.markReadBtnText, isDarkMode && { color: '#ffffff' }]}>Mark all as read</Text>
                                </TouchableOpacity>
                                <TouchableOpacity style={notifStyles.clearBtn} onPress={handleClearNotifications}>
                                    <Text style={notifStyles.clearBtnText}>Clear all</Text>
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
    safeContainer: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    topToolbar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 10,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f2',
    },
    logoRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    brandIcon: {
        backgroundColor: Theme.colors.primary,
        width: 24,
        height: 24,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    brandText: {
        fontFamily: Theme.fonts.heading,
        fontSize: 16,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
    },
    headerActionIcons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    toolbarIcon: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: '#f1f5f2',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 8,
        position: 'relative',
    },
    toolbarNotificationDot: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 7,
        height: 7,
        borderRadius: 3.5,
        backgroundColor: '#10b981',
    },
    bottomTabBar: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#f1f5f2',
        paddingVertical: 10,
    },
    tabButton: {
        alignItems: 'center',
        flex: 1,
    },
    tabLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 10,
        color: Theme.colors.textMuted,
        marginTop: 4,
    },
    tabLabelActive: {
        color: Theme.colors.primary,
        fontWeight: 'bold',
    },
});

const notifStyles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 30,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f2',
        marginBottom: 12,
    },
    modalHeaderTitle: {
        fontFamily: Theme.fonts.heading,
        fontSize: 16,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
    },
    modalScroll: {
        maxHeight: 400,
    },
    emptyNotifCard: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },
    emptyNotifText: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textMuted,
        marginTop: 10,
    },
    notifCard: {
        backgroundColor: '#f8faf9',
        borderWidth: 1,
        borderColor: '#e8ece9',
        borderRadius: 12,
        padding: 12,
        marginBottom: 10,
    },
    unreadNotifBorder: {
        borderColor: Theme.colors.primary,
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
