import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Dimensions,
    TextInput,
    Alert,
    Modal,
    Image,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Theme } from '../theme/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { supabase } from '../services/supabase';

// Import newly created sub-screens
import StudentProfileScreen from './StudentProfileScreen';
import SettingsScreen from './SettingsScreen';
import StudentAIScreen from './StudentAIScreen';
import BoardingDetailScreen from './BoardingDetailScreen';

const { width } = Dimensions.get('window');

interface StudentDashboardProps {
    session: any;
    onLogout: () => void;
}

export default function StudentDashboard({ session, onLogout }: StudentDashboardProps) {
    const [activeTab, setActiveTab] = useState<'home' | 'map' | 'ai' | 'profile' | 'settings'>('home');
    const [selectedDetailId, setSelectedDetailId] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFilterCategory, setSelectedFilterCategory] = useState('All');
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [notifModalVisible, setNotifModalVisible] = useState(false);

    // Live Geolocation state
    const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);
    const [locationError, setLocationError] = useState<string | null>(null);

    // Dynamic database state
    const [places, setPlaces] = useState<any[]>([]);
    const [placesLoading, setPlacesLoading] = useState(true);
    const [studentProfile, setStudentProfile] = useState<{
        fullName: string;
        email: string;
        phone: string;
        university: string;
    } | null>(null);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [inquiries, setInquiries] = useState<any[]>([]);

    useEffect(() => {
        (async () => {
            try {
                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    setLocationError('Permission to access location was denied');
                    return;
                }

                let loc = await Location.getCurrentPositionAsync({});
                setUserLocation(loc);
            } catch (err: any) {
                setLocationError(err.message || 'Error fetching location');
            }
        })();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setPlacesLoading(true);

            // Fetch active listings from Supabase
            const { data: listingsData, error: listingsError } = await supabase
                .from('listings')
                .select('*')
                .eq('status', 'active');

            if (listingsError) throw listingsError;

            if (listingsData) {
                const formatted = listingsData.map((item: any) => ({
                    id: item.id,
                    name: item.name,
                    address: item.address,
                    price: `Rs. ${item.price.toLocaleString()}/month`,
                    rawPrice: item.price,
                    rating: (item.rating || 5.0).toString(),
                    gender: item.category === 'boys' ? 'Boys Only' : item.category === 'girls' ? 'Girls Only' : 'Mixed',
                    roomType: item.room_type === 'single' ? 'Single Room' : 'Shared Room',
                    features: item.photos && item.photos.length > 0 ? ['WiFi', 'Verified'] : ['WiFi'],
                    extraFeatureCount: item.available_count || 1,
                    university: 'University of Peradeniya',
                    latitude: item.latitude || 7.2906,
                    longitude: item.longitude || 80.6337,
                    photos: item.photos || [],
                    distance: '0.5 km', // Placeholder distance calculation helper
                    category: item.category || 'co-ed',
                    room_type: item.room_type || 'single',
                    available_count: item.available_count || 1,
                }));
                setPlaces(formatted);
            }

            // Fetch student profile details from Supabase tables
            if (session?.user?.id) {
                const { data: dbProfile, error: profileErr } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', session.user.id)
                    .single();

                const { data: dbDetails } = await supabase
                    .from('student_details')
                    .select('*')
                    .eq('id', session.user.id)
                    .single();

                setStudentProfile({
                    fullName: dbProfile?.full_name || session?.user?.user_metadata?.full_name || '',
                    email: dbProfile?.email || session?.user?.email || '',
                    phone: dbProfile?.phone_number || session?.user?.user_metadata?.phone_number || '',
                    university: dbDetails?.university || session?.user?.user_metadata?.university || 'University of Peradeniya',
                });

                // Fetch real notifications
                const { data: notifData } = await supabase
                    .from('notifications')
                    .select('*')
                    .eq('user_id', session.user.id)
                    .order('created_at', { ascending: false });

                if (notifData) {
                    setNotifications(notifData.map((n: any) => ({
                        id: n.id,
                        title: n.title,
                        body: n.body,
                        time: new Date(n.created_at).toLocaleDateString(),
                        read: n.read,
                    })));
                } else {
                    setNotifications([]);
                }

                // Fetch student inquiries
                const { data: inquiriesData } = await supabase
                    .from('inquiries')
                    .select('*')
                    .eq('sender_id', session.user.id);

                if (inquiriesData) {
                    setInquiries(inquiriesData);
                } else {
                    setInquiries([]);
                }
            }
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
        } finally {
            setPlacesLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, [session?.user?.id]);

    const getMapRegion = () => {
        if (userLocation) {
            return {
                latitude: userLocation.coords.latitude,
                longitude: userLocation.coords.longitude,
                latitudeDelta: 0.04,
                longitudeDelta: 0.04,
            };
        }
        return {
            latitude: 7.2906,
            longitude: 80.6337,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
        };
    };

    const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

    const handleMarkAllNotificationsRead = async () => {
        try {
            if (session?.user?.id) {
                await supabase
                    .from('notifications')
                    .update({ read: true })
                    .eq('user_id', session.user.id);
            }
        } catch (e) {
            console.error(e);
        }
        setNotifications(notifications.map((n) => ({ ...n, read: true })));
    };

    const handleClearNotifications = async () => {
        try {
            if (session?.user?.id) {
                await supabase
                    .from('notifications')
                    .delete()
                    .eq('user_id', session.user.id);
            }
        } catch (e) {
            console.error(e);
        }
        setNotifications([]);
    };

    // Filter results based on search input & horizontal category filter
    const filteredPlaces = places.filter((place) => {
        const query = searchQuery.toLowerCase().trim();
        const matchesSearch = place.name.toLowerCase().includes(query) ||
            place.address.toLowerCase().includes(query) ||
            place.university.toLowerCase().includes(query);

        if (selectedFilterCategory === 'All') return matchesSearch;
        if (selectedFilterCategory === 'Girls Only') return matchesSearch && place.gender === 'Girls Only';
        if (selectedFilterCategory === 'Boys Only') return matchesSearch && place.gender === 'Boys Only';
        if (selectedFilterCategory === 'Single Room') return matchesSearch && place.roomType === 'Single Room';

        return matchesSearch;
    }).sort((a, b) => {
        const distA = parseFloat(a.distance.replace(/[^\d.]/g, '')) || 0;
        const distB = parseFloat(b.distance.replace(/[^\d.]/g, '')) || 0;
        return distA - distB;
    });

    // Handle viewing details
    if (selectedDetailId) {
        return (
            <BoardingDetailScreen
                placeId={selectedDetailId}
                onBack={() => {
                    setSelectedDetailId(null);
                    fetchDashboardData(); // Refresh list on detail return
                }}
            />
        );
    }

    // Tab Contents Renderer helper
    const renderTabContent = () => {
        switch (activeTab) {
            case 'profile':
                return (
                    <StudentProfileScreen
                        onLogout={onLogout}
                        onViewSavedPlace={(pid) => setSelectedDetailId(pid)}
                        isDarkMode={isDarkMode}
                        studentProfile={studentProfile}
                        applicationsCount={inquiries.length}
                        notificationsCount={unreadNotificationsCount}
                    />
                );
            case 'settings':
                return (
                    <SettingsScreen
                        isDarkMode={isDarkMode}
                        onToggleDarkMode={(val) => setIsDarkMode(val)}
                    />
                );
            case 'ai':
                return <StudentAIScreen isDarkMode={isDarkMode} />;
            case 'map':
                return renderFullMapTab();
            case 'home':
            default:
                return renderHomeTab();
        }
    };


    // Full screen Map layout Tab
    const renderFullMapTab = () => {
        return (
            <View style={[styles.mapTabContainer, isDarkMode && { backgroundColor: '#1a1a1a' }]}>
                <MapView
                    style={StyleSheet.absoluteFill}
                    initialRegion={getMapRegion()}
                    showsUserLocation={true}
                    showsMyLocationButton={true}
                >
                    {userLocation && (
                        <Marker
                            coordinate={{
                                latitude: userLocation.coords.latitude,
                                longitude: userLocation.coords.longitude,
                            }}
                            title="My Location"
                            description="You are currently here"
                            pinColor="blue"
                        />
                    )}

                    {places.map((place: any) => {
                        const lat = place.latitude;
                        const lng = place.longitude;
                        if (!lat || !lng) return null;
                        return (
                            <Marker
                                key={place.id}
                                coordinate={{ latitude: lat, longitude: lng }}
                                title={place.name}
                                description={place.price}
                                pinColor="red"
                            >
                                <Callout onPress={() => setSelectedDetailId(place.id)}>
                                    <View style={{ padding: 6, minWidth: 140 }}>
                                        <Text style={{ fontFamily: Theme.fonts.bodyBold, fontSize: 13, fontWeight: '700', color: Theme.colors.textDark }}>{place.name}</Text>
                                        <Text style={{ fontFamily: Theme.fonts.bodyBold, fontSize: 11, color: Theme.colors.primary, marginTop: 2 }}>{place.price}</Text>
                                        <Text style={{ fontSize: 9, color: '#888888', marginTop: 4 }}>Tap to view details</Text>
                                    </View>
                                </Callout>
                            </Marker>
                        );
                    })}
                </MapView>

                {/* Floating Map Info Bar overlay */}
                <View style={[styles.mapFloatingInfo, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }]}>
                    <Ionicons name="information-circle" size={18} color={Theme.colors.primary} />
                    <Text style={[styles.mapFloatingInfoText, isDarkMode && { color: '#ffffff' }]}>Tap balloons to view details of nearest boarding places</Text>
                </View>
            </View>
        );
    };

    // Standard Home tab component feed
    const renderHomeTab = () => {
        return (
            <ScrollView style={[styles.feedScroll, isDarkMode && { backgroundColor: '#121212' }]} showsVerticalScrollIndicator={false}>
                {/* Green Gradient Slogan Header Banner */}
                <View style={[styles.greenBannerCard, isDarkMode && { backgroundColor: '#1a1a1a', borderWidth: 1, borderColor: '#2b2b2b' }]}>
                    <Text style={styles.locationInfo}><Feather name="map-pin" size={12} color="#ffffff" /> Kandy, Sri Lanka</Text>
                    <Text style={styles.mainTitle}>Find Your Perfect Boarding Place</Text>
                    <Text style={styles.subtextSlogan}>Trusted by 4,200+ students across Sri Lanka</Text>

                    {/* Search Field Box */}
                    <View style={[styles.searchRow, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                        <Ionicons name="search" size={18} color={Theme.colors.textMuted} style={styles.searchIcon} />
                        <TextInput
                            style={[styles.searchInput, isDarkMode && { color: '#ffffff' }]}
                            placeholder="Search by area, university..."
                            placeholderTextColor={Theme.colors.textPlaceholder}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                </View>

                {/* Verification counters banner */}
                <View style={[styles.statsCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <View style={styles.statColumn}>
                        <Text style={[styles.statNumber, isDarkMode && { color: '#ffffff' }]}>1,240+</Text>
                        <Text style={styles.statName}>Listings</Text>
                    </View>
                    <View style={[styles.statDivide, isDarkMode && { backgroundColor: '#2b2b2b' }]} />
                    <View style={styles.statColumn}>
                        <Text style={[styles.statNumber, isDarkMode && { color: '#ffffff' }]}>4,200+</Text>
                        <Text style={styles.statName}>Students</Text>
                    </View>
                    <View style={[styles.statDivide, isDarkMode && { backgroundColor: '#2b2b2b' }]} />
                    <View style={styles.statColumn}>
                        <Text style={[styles.statNumber, isDarkMode && { color: '#ffffff' }]}>98%</Text>
                        <Text style={styles.statName}>Verified</Text>
                    </View>
                </View>

                {/* Scrollable Filters row */}
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryFiltersScroll}
                >
                    {['All', 'Girls Only', 'Boys Only', 'Single Room'].map((cat) => (
                        <TouchableOpacity
                            key={cat}
                            style={[
                                styles.filterBadge,
                                isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' },
                                selectedFilterCategory === cat ? styles.filterBadgeActive : null
                            ]}
                            onPress={() => setSelectedFilterCategory(cat)}
                        >
                            <Ionicons
                                name={
                                    cat === 'All' ? 'home' :
                                        cat === 'Girls Only' ? 'female' :
                                            cat === 'Boys Only' ? 'male' : 'person'
                                }
                                size={14}
                                color={selectedFilterCategory === cat ? '#ffffff' : Theme.colors.primary}
                                style={{ marginRight: 6 }}
                            />
                            <Text style={[
                                styles.filterBadgeText,
                                isDarkMode && { color: '#aaaaaa' },
                                selectedFilterCategory === cat ? styles.filterTextActive : null
                            ]}>{cat}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {/* Near You Mini Map widget */}
                <View style={styles.sectionHeaderRow}>
                    <Text style={[styles.sectionHeading, isDarkMode && { color: '#ffffff' }]}>Near You</Text>
                    <TouchableOpacity onPress={() => setActiveTab('map')}>
                        <Text style={styles.linkText}>View Map ›</Text>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={[styles.miniMapCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }]}
                    onPress={() => setActiveTab('map')}
                    activeOpacity={0.9}
                >
                    <MapView
                        style={{ width: '100%', height: '100%' }}
                        initialRegion={getMapRegion()}
                        scrollEnabled={false}
                        zoomEnabled={false}
                        pitchEnabled={false}
                        rotateEnabled={false}
                    >
                        {userLocation && (
                            <Marker
                                coordinate={{
                                    latitude: userLocation.coords.latitude,
                                    longitude: userLocation.coords.longitude,
                                }}
                                pinColor="blue"
                            />
                        )}
                        {places.map((place: any) => {
                            const lat = place.latitude;
                            const lng = place.longitude;
                            if (!lat || !lng) return null;
                            return (
                                <Marker
                                    key={place.id}
                                    coordinate={{ latitude: lat, longitude: lng }}
                                    pinColor="red"
                                />
                            );
                        })}
                    </MapView>
                </TouchableOpacity>

                {/* Listings feed */}
                <View style={styles.sectionHeaderRow}>
                    <Text style={[styles.sectionHeading, isDarkMode && { color: '#ffffff' }]}>Available Boardings <Text style={styles.resultsCount}>({filteredPlaces.length})</Text></Text>
                    <TouchableOpacity style={[styles.filterButton, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }]} onPress={() => Alert.alert('Filter', 'Filter sheet options')}>
                        <Ionicons name="options-outline" size={14} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} style={{ marginRight: 4 }} />
                        <Text style={[styles.filterBtnText, isDarkMode && { color: '#ffffff' }]}>Filter</Text>
                    </TouchableOpacity>
                </View>

                {/* Grid items */}
                <View style={styles.listingsGrid}>
                    {filteredPlaces.map((place: any) => {
                        const isGirls = place.gender === 'Girls Only';
                        const isBoys = place.gender === 'Boys Only';
                        return (
                            <TouchableOpacity
                                key={place.id}
                                style={[styles.boardingCard, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }, { width: (width - 44) / 2 }]}
                                onPress={() => setSelectedDetailId(place.id)}
                                activeOpacity={0.9}
                            >
                                {/* Thumbnail Picture Box */}
                                <View style={[styles.cardImageMock, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                                    {place.photos && place.photos.length > 0 ? (
                                        <Image source={{ uri: place.photos[0] }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
                                    ) : (
                                        <Ionicons name="home-outline" size={32} color={Theme.colors.primary} />
                                    )}

                                    {/* Gender Tag absolute positioned */}
                                    <View style={[styles.genderCardBadge, isBoys ? styles.boysBadge : !isGirls ? styles.mixedBadge : null]}>
                                        <Text style={[styles.genderBadgeText, isBoys ? styles.boysBadgeText : !isGirls ? styles.mixedBadgeText : null]}>{place.gender}</Text>
                                    </View>

                                    {/* Save heart icon floating */}
                                    <TouchableOpacity style={[styles.cardHeartIcon, isDarkMode && { backgroundColor: '#1e1e1e' }]} onPress={() => Alert.alert('Saved', `${place.name} added to favorites.`)}>
                                        <Ionicons name="heart-outline" size={14} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} />
                                    </TouchableOpacity>
                                </View>

                                {/* Texts */}
                                <View style={styles.cardInfoPadding}>
                                    <View style={styles.cardTitleRating}>
                                        <Text style={[styles.cardTitle, isDarkMode && { color: '#ffffff' }]} numberOfLines={2}>{place.name}</Text>
                                    </View>

                                    <View style={styles.ratingInfoRow}>
                                        <Ionicons name="star" size={12} color="#fca5a5" />
                                        <Text style={[styles.cardRatingLabel, isDarkMode && { color: '#ffffff' }]}>{place.rating}</Text>
                                    </View>

                                    <Text style={[styles.cardDistance, { marginTop: 2, fontSize: 10 }]} numberOfLines={1}>
                                        <Ionicons name="bed-outline" size={12} color={Theme.colors.textMuted} /> {place.roomType} • {place.extraFeatureCount} spot(s) available
                                    </Text>

                                    <Text style={styles.cardDistance}><Feather name="map-pin" size={10} /> {place.address} ({place.distance})</Text>

                                    {/* Features mini pills */}
                                    <View style={styles.cardPillRow}>
                                        {place.features.slice(0, 2).map((feat: string, fidx: number) => (
                                            <View key={fidx} style={[styles.descPill, isDarkMode && { backgroundColor: '#14532d' }]}>
                                                <Text style={[styles.descPillText, isDarkMode && { color: '#ffffff' }]}>{feat}</Text>
                                            </View>
                                        ))}
                                        {place.extraFeatureCount > 0 && (
                                            <View style={[styles.descPill, isDarkMode && { backgroundColor: '#14532d' }]}>
                                                <Text style={[styles.descPillText, isDarkMode && { color: '#ffffff' }]}>+{place.extraFeatureCount}</Text>
                                            </View>
                                        )}
                                    </View>

                                    <View style={styles.cardPriceRow}>
                                        <Text style={styles.cardPriceVal}>{place.price.split('/')[0]}</Text>
                                        <Text style={styles.cardPriceUnit}>/month</Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* AI promo banner clickable widget */}
                <TouchableOpacity
                    style={styles.aiPromoBlock}
                    onPress={() => setActiveTab('ai')}
                    activeOpacity={0.9}
                >
                    <View style={styles.aiLogoBox}>
                        <Ionicons name="logo-android" size={20} color="#ffffff" />
                    </View>
                    <View style={styles.aiPromoTexts}>
                        <Text style={styles.aiPromoTitle}>UniStay AI Assistant</Text>
                        <Text style={styles.aiPromoSub}>Chat to find your ideal room instantly</Text>
                    </View>
                    <Ionicons name="sparkles" size={18} color="#ffffff" style={{ marginLeft: 'auto' }} />
                </TouchableOpacity>
            </ScrollView>
        );
    };

    return (
        <SafeAreaView style={[styles.safeContainer, isDarkMode && { backgroundColor: '#121212' }]} edges={['top', 'left', 'right']}>
            {/* Top Toolbar Header */}
            <View style={[styles.topToolbar, isDarkMode && { backgroundColor: '#1a1a1a', borderBottomColor: '#2b2b2b' }]}>
                <View style={styles.logoRow}>
                    <View style={[styles.brandIcon, isDarkMode && { backgroundColor: '#156a37' }]}>
                        <Ionicons name="home" size={14} color="#ffffff" />
                    </View>
                    <Text style={[styles.brandText, isDarkMode && { color: '#ffffff' }]}>UniStay</Text>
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

            {/* Sub content frame viewport */}
            <View style={{ flex: 1 }}>
                {renderTabContent()}
            </View>

            {/* Bottom Tab navigation navigation bar */}
            <View style={[styles.bottomTabBar, isDarkMode && { backgroundColor: '#1a1a1a', borderTopColor: '#2b2b2b' }]}>
                <TouchableOpacity
                    style={styles.tabButton}
                    onPress={() => { setActiveTab('home'); setSelectedDetailId(null); }}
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

                <TouchableOpacity
                    style={styles.tabButton}
                    onPress={() => { setActiveTab('map'); setSelectedDetailId(null); }}
                >
                    <Ionicons
                        name={activeTab === 'map' ? 'map' : 'map-outline'}
                        size={20}
                        color={activeTab === 'map' ? Theme.colors.primary : isDarkMode ? '#888888' : Theme.colors.textMuted}
                    />
                    <Text style={[
                        styles.tabLabel,
                        isDarkMode && { color: '#888888' },
                        activeTab === 'map' && [styles.tabLabelActive, isDarkMode && { color: '#ffffff' }]
                    ]}>
                        Map
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.tabButton}
                    onPress={() => { setActiveTab('ai'); setSelectedDetailId(null); }}
                >
                    <Ionicons
                        name={activeTab === 'ai' ? 'logo-android' : 'chatbox-outline'}
                        size={20}
                        color={activeTab === 'ai' ? Theme.colors.primary : isDarkMode ? '#888888' : Theme.colors.textMuted}
                    />
                    <Text style={[
                        styles.tabLabel,
                        isDarkMode && { color: '#888888' },
                        activeTab === 'ai' && [styles.tabLabelActive, isDarkMode && { color: '#ffffff' }]
                    ]}>
                        AI
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.tabButton}
                    onPress={() => { setActiveTab('profile'); setSelectedDetailId(null); }}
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

                <TouchableOpacity
                    style={styles.tabButton}
                    onPress={() => { setActiveTab('settings'); setSelectedDetailId(null); }}
                >
                    <Ionicons
                        name={activeTab === 'settings' ? 'settings' : 'settings-outline'}
                        size={20}
                        color={activeTab === 'settings' ? Theme.colors.primary : isDarkMode ? '#888888' : Theme.colors.textMuted}
                    />
                    <Text style={[
                        styles.tabLabel,
                        isDarkMode && { color: '#888888' },
                        activeTab === 'settings' && [styles.tabLabelActive, isDarkMode && { color: '#ffffff' }]
                    ]}>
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
                <View style={[notifStyles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
                    <View style={[notifStyles.modalContent, isDarkMode && { backgroundColor: '#1e1e1e' }]}>
                        {/* Header */}
                        <View style={[notifStyles.modalHeader, isDarkMode && { borderBottomColor: '#2b2b2b' }]}>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Ionicons name="notifications" size={20} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} style={{ marginRight: 6 }} />
                                <Text style={[notifStyles.modalHeaderTitle, isDarkMode && { color: '#ffffff' }]}>Notifications</Text>
                            </View>
                            <TouchableOpacity onPress={() => setNotifModalVisible(false)}>
                                <Ionicons name="close" size={24} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} />
                            </TouchableOpacity>
                        </View>

                        {/* List */}
                        <ScrollView style={notifStyles.modalScroll} showsVerticalScrollIndicator={false}>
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

// Extra Notification styles helper
const notifStyles = StyleSheet.create({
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
    },
});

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
    feedScroll: {
        flex: 1,
    },
    greenBannerCard: {
        backgroundColor: Theme.colors.primary,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 24,
    },
    locationInfo: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: '#ffffff',
        opacity: 0.9,
        fontWeight: '600',
        marginBottom: 8,
    },
    mainTitle: {
        fontFamily: Theme.fonts.heading,
        fontSize: 26,
        color: '#ffffff',
        fontWeight: 'bold',
        marginBottom: 6,
    },
    subtextSlogan: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: '#ffffff',
        opacity: 0.85,
        marginBottom: 16,
    },
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 14,
        height: 48,
        paddingHorizontal: 16,
    },
    searchIcon: {
        marginRight: 10,
    },
    searchInput: {
        flex: 1,
        fontFamily: Theme.fonts.body,
        fontSize: 14,
        color: Theme.colors.textDark,
    },
    statsCard: {
        flexDirection: 'row',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        marginHorizontal: 20,
        marginTop: -16,
        paddingVertical: 14,
        justifyContent: 'space-around',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 2,
    },
    statColumn: {
        alignItems: 'center',
        flex: 1,
    },
    statNumber: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 15,
        color: Theme.colors.primary,
        fontWeight: '700',
    },
    statName: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    statDivide: {
        width: 1,
        backgroundColor: '#e6ede8',
        height: '70%',
        alignSelf: 'center',
    },
    categoryFiltersScroll: {
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    filterBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e2ece7',
        borderRadius: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        marginRight: 8,
        backgroundColor: '#f8faf9',
    },
    filterBadgeActive: {
        backgroundColor: Theme.colors.primary,
        borderColor: Theme.colors.primary,
    },
    filterBadgeText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    filterTextActive: {
        color: '#ffffff',
    },
    sectionHeaderRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 10,
        marginBottom: 10,
    },
    sectionHeading: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 16,
        color: Theme.colors.textDark,
        fontWeight: '700',
    },
    linkText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: Theme.colors.primary,
        fontWeight: '700',
    },
    miniMapCard: {
        marginHorizontal: 20,
        height: 120,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        backgroundColor: '#e7edea',
        overflow: 'hidden',
        marginBottom: 10,
    },
    miniMapImageMock: {
        width: '100%',
        height: '100%',
        backgroundColor: '#e3ece8',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    miniMapSubtitle: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginTop: 4,
    },
    miniMapPriceTag: {
        position: 'absolute',
        backgroundColor: '#ffffff',
        borderRadius: 8,
        paddingHorizontal: 6,
        paddingVertical: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    miniMapTagText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 9,
        fontWeight: '700',
        color: Theme.colors.primary,
    },
    resultsCount: {
        color: Theme.colors.textMuted,
        fontWeight: 'normal',
    },
    filterButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    filterBtnText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
    },
    listingsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    boardingCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 18,
        marginBottom: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 6,
        elevation: 1,
    },
    cardImageMock: {
        height: 100,
        backgroundColor: '#f1f5f2',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    genderCardBadge: {
        position: 'absolute',
        bottom: 8,
        left: 8,
        backgroundColor: '#fce7f3',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    boysBadge: {
        backgroundColor: '#e0f2fe',
    },
    mixedBadge: {
        backgroundColor: '#f3e8ff',
    },
    genderBadgeText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 9,
        color: '#db2777',
        fontWeight: '700',
    },
    boysBadgeText: {
        color: '#0284c7',
    },
    mixedBadgeText: {
        color: '#7c3aed',
    },
    cardHeartIcon: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardInfoPadding: {
        padding: 12,
    },
    cardTitleRating: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    cardTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: Theme.colors.textDark,
        fontWeight: '700',
        flex: 1,
    },
    ratingInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    cardRatingLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textDark,
        fontWeight: '600',
        marginLeft: 4,
    },
    cardDistance: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
        marginTop: 4,
    },
    cardPillRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 8,
    },
    descPill: {
        backgroundColor: '#f3faf6',
        borderRadius: 6,
        paddingHorizontal: 6,
        paddingVertical: 3,
        marginRight: 4,
        marginBottom: 4,
    },
    descPillText: {
        fontFamily: Theme.fonts.body,
        fontSize: 9,
        color: Theme.colors.primary,
    },
    cardPriceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginTop: 8,
    },
    cardPriceVal: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: Theme.colors.primary,
        fontWeight: '700',
    },
    cardPriceUnit: {
        fontFamily: Theme.fonts.body,
        fontSize: 9,
        color: Theme.colors.textMuted,
        marginLeft: 2,
    },
    aiPromoBlock: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Theme.colors.primary,
        borderRadius: 16,
        marginHorizontal: 20,
        padding: 14,
        marginBottom: 20,
        marginTop: 10,
    },
    aiLogoBox: {
        width: 34,
        height: 34,
        borderRadius: 10,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    aiPromoTexts: {
        flex: 1,
    },
    aiPromoTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: '#ffffff',
        fontWeight: '700',
    },
    aiPromoSub: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: '#ffffff',
        opacity: 0.9,
    },
    bottomTabBar: {
        flexDirection: 'row',
        borderTopWidth: 1,
        borderTopColor: '#f1f5f2',
        backgroundColor: '#ffffff',
        paddingVertical: 8,
        height: 60,
    },
    tabButton: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 10,
        color: Theme.colors.textMuted,
        marginTop: 4,
    },
    tabLabelActive: {
        color: Theme.colors.primary,
        fontWeight: '600',
    },
    mapTabContainer: {
        flex: 1,
        position: 'relative',
    },
    fullMapMock: {
        flex: 1,
        backgroundColor: '#e2ece8',
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapLabel: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: Theme.colors.textMuted,
        marginTop: 10,
    },
    mapPricingPin: {
        position: 'absolute',
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.primary,
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
    },
    mapPinPriceText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        fontWeight: '700',
        color: Theme.colors.primary,
    },
    mapFloatingInfo: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 14,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    mapFloatingInfoText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
        marginLeft: 8,
        flex: 1,
    },
});
