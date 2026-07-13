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

    // Dynamic database state
    const [notifications, setNotifications] = useState<any[]>([]);
    const [listings, setListings] = useState<Listing[]>([]);
    const [inquiries, setInquiries] = useState<Inquiry[]>([]);
    const [listingsLoading, setListingsLoading] = useState(true);

    const [profile, setProfile] = useState<LandlordProfile>({
        fullName: 'Landlord Name',
        phone: '',
        email: '',
        nic: '',
        address: '',
    });

    const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

    const handleMarkAllNotificationsRead = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                await supabase
                    .from('notifications')
                    .update({ read: true })
                    .eq('user_id', user.id);
            }
        } catch (e) {
            console.error(e);
        }
        setNotifications(notifications.map((n) => ({ ...n, read: true })));
    };

    const handleClearNotifications = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                await supabase
                    .from('notifications')
                    .delete()
                    .eq('user_id', user.id);
            }
        } catch (e) {
            console.error(e);
        }
        setNotifications([]);
    };

    // Load registered metadata, listings, and inquiries from database
    const fetchOwnerData = async () => {
        try {
            setListingsLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                // Fetch profile
                const { data: dbProfile } = await supabase
                    .from('profiles')
                    .select('full_name, email, phone_number, avatar_url')
                    .eq('id', user.id)
                    .single();

                const { data: dbDetails } = await supabase
                    .from('owner_details')
                    .select('nic_number, property_address')
                    .eq('id', user.id)
                    .single();

                setProfile({
                    fullName: dbProfile?.full_name || user.user_metadata?.full_name || 'Landlord',
                    phone: dbProfile?.phone_number || user.user_metadata?.phone_number || '',
                    email: dbProfile?.email || user.email || '',
                    nic: dbDetails?.nic_number || user.user_metadata?.nic_number || 'Under review',
                    address: dbDetails?.property_address || user.user_metadata?.property_address || 'Under review',
                    avatarUrl: dbProfile?.avatar_url || user.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
                });

                // Fetch physical listings
                const { data: listingsData } = await supabase
                    .from('listings')
                    .select('*')
                    .eq('owner_id', user.id);

                if (listingsData) {
                    setListings(listingsData.map((item: any) => ({
                        id: item.id,
                        name: item.name,
                        address: item.address,
                        price: item.price,
                        views: 0,
                        inquiries: 0,
                        rating: item.rating || 5.0,
                        status: item.status,
                        photos: item.photos || [],
                        latitude: item.latitude,
                        longitude: item.longitude,
                        category: item.category || 'co-ed',
                        room_type: item.room_type || 'single',
                        available_count: item.available_count || 1,
                    })));
                }

                // Fetch inquiries
                const { data: inquiriesData } = await supabase
                    .from('inquiries')
                    .select('*, listings!inner(name, owner_id), sender:profiles!inquiries_sender_id_fkey(full_name, student_details(university))')
                    .eq('listings.owner_id', user.id);

                if (inquiriesData) {
                    setInquiries(inquiriesData.map((inq: any) => {
                        let uni = 'University of Peradeniya';
                        if (inq.sender?.student_details?.length > 0) {
                            uni = inq.sender.student_details[0].university || uni;
                        } else if (inq.sender?.student_details?.university) {
                            uni = inq.sender.student_details.university;
                        }
                        return {
                            id: inq.id,
                            sender: inq.sender?.full_name || 'Student',
                            university: uni,
                            property: inq.listings?.name || 'Property',
                            message: inq.message,
                            time: new Date(inq.created_at).toLocaleDateString(),
                            status: inq.status,
                        };
                    }));
                }

                // Fetch notifications
                const { data: notifData } = await supabase
                    .from('notifications')
                    .select('*')
                    .eq('user_id', user.id)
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
            }
        } catch (err) {
            console.log('Error pulling owner info:', err);
        } finally {
            setListingsLoading(false);
        }
    };

    useEffect(() => {
        fetchOwnerData();
    }, []);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        onLogout();
    };

    // State updaters for child tabs
    const handleAddListing = async (
        name: string,
        address: string,
        price: number,
        photos?: string[],
        latitude?: number,
        longitude?: number,
        category?: 'boys' | 'girls' | 'co-ed',
        room_type?: 'single' | 'shared',
        available_count?: number
    ) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { error } = await supabase.from('listings').insert({
                owner_id: user.id,
                name,
                address,
                price,
                photos: photos || [],
                latitude: latitude || 7.2906,
                longitude: longitude || 80.6337,
                status: 'active',
                rating: 5.0,
                category: category || 'co-ed',
                room_type: room_type || 'single',
                available_count: available_count || 1,
            });

            if (error) throw error;
            Alert.alert('Success', 'Listing added successfully.');
            fetchOwnerData();
        } catch (e: any) {
            console.error(e);
            Alert.alert('Error', e.message || 'Failed to add listing.');
        }
    };

    const handleEditListing = async (
        id: string,
        name: string,
        address: string,
        price: number,
        photos?: string[],
        latitude?: number,
        longitude?: number,
        category?: 'boys' | 'girls' | 'co-ed',
        room_type?: 'single' | 'shared',
        available_count?: number
    ) => {
        try {
            const { error } = await supabase.from('listings').update({
                name,
                address,
                price,
                photos: photos || [],
                latitude: latitude || 7.2906,
                longitude: longitude || 80.6337,
                category: category || 'co-ed',
                room_type: room_type || 'single',
                available_count: available_count || 1,
            }).eq('id', id);

            if (error) throw error;
            Alert.alert('Success', 'Listing updated successfully.');
            fetchOwnerData();
        } catch (e: any) {
            console.error(e);
            Alert.alert('Error', e.message || 'Failed to update listing.');
        }
    };

    const handleDeleteListing = async (id: string) => {
        try {
            const { error } = await supabase.from('listings').delete().eq('id', id);
            if (error) throw error;
            Alert.alert('Success', 'Listing deleted successfully.');
            fetchOwnerData();
        } catch (e: any) {
            console.error(e);
            Alert.alert('Error', e.message || 'Failed to delete listing.');
        }
    };

    const handleUpdateInquiryStatus = async (id: string, status: 'replied' | 'pending') => {
        try {
            const { error } = await supabase.from('inquiries').update({ status }).eq('id', id);
            if (error) throw error;
            fetchOwnerData();
        } catch (e) {
            console.error(e);
        }
    };

    const handleUpdateProfile = async (updatedProfile: LandlordProfile) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { error: profileErr } = await supabase.from('profiles').update({
                full_name: updatedProfile.fullName,
                phone_number: updatedProfile.phone,
                avatar_url: updatedProfile.avatarUrl,
            }).eq('id', user.id);

            const { error: detailsErr } = await supabase.from('owner_details').update({
                nic_number: updatedProfile.nic,
                property_address: updatedProfile.address,
            }).eq('id', user.id);

            if (profileErr || detailsErr) throw profileErr || detailsErr;

            setProfile(updatedProfile);
            Alert.alert('Success', 'Profile updated successfully.');
        } catch (e: any) {
            console.error(e);
            Alert.alert('Error', e.message || 'Failed to update profile.');
        }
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
