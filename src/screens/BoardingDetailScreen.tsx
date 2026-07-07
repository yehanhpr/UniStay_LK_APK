import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Alert,
    Dimensions,
    Image,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Theme } from '../theme/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

interface BoardingDetailScreenProps {
    placeId: string;
    onBack: () => void;
}

// Full database matching the 4 boardings on student feed
const BOARDING_DATABASE = {
    '1': {
        name: 'Sunrise Student Residence',
        rating: '4.8',
        reviews: '34 reviews',
        address: 'Peradeniya Road, Kandy',
        distance: '0.4 km away',
        gender: 'Girls Only',
        roomType: 'Single Room',
        price: 'Rs. 8,500',
        bedrooms: '1',
        bathrooms: '1',
        floor: '2nd',
        description: 'A peaceful girls-only residence near University of Peradeniya. Fully furnished with 24/7 security, reliable WiFi, and a dedicated study lounge.',
        amenities: [
            { icon: 'wifi-outline', name: 'WiFi' },
            { icon: 'car-outline', name: 'Parking' },
            { icon: 'shield-checkmark-outline', name: 'Security' },
            { icon: 'thermometer-outline', name: 'Hot Water' },
            { icon: 'book-outline', name: 'Study Room' },
        ],
        owner: 'Mrs. Kumari Perera',
    },
    '2': {
        name: 'Green Valley Boys Hostel',
        rating: '4.5',
        reviews: '18 reviews',
        address: 'Gatambe, Kandy',
        distance: '0.9 km away',
        gender: 'Boys Only',
        roomType: 'Shared Room',
        price: 'Rs. 6,500',
        bedrooms: '2',
        bathrooms: '2',
        floor: '1st',
        description: 'Convenient boys-only hostel situated in Gatambe with study desk setups. Close to public transports and local food stalls.',
        amenities: [
            { icon: 'wifi-outline', name: 'WiFi' },
            { icon: 'shield-checkmark-outline', name: 'Security' },
            { icon: 'thermometer-outline', name: 'Hot Water' },
        ],
        owner: 'Mr. Sunil Shantha',
    },
    '3': {
        name: 'Scholars Inn',
        rating: '4.9',
        reviews: '41 reviews',
        address: 'Ampitiya, Kandy',
        distance: '1.2 km away',
        gender: 'Mixed',
        roomType: 'Single Room',
        price: 'Rs. 9,200',
        bedrooms: '1',
        bathrooms: '1',
        floor: '3rd',
        description: 'Stylish study quarters with scenic views of Kandy hills. Ideal for engineering and sciences students seeking a quiet writing study space.',
        amenities: [
            { icon: 'wifi-outline', name: 'WiFi' },
            { icon: 'car-outline', name: 'Parking' },
            { icon: 'shield-checkmark-outline', name: 'Security' },
            { icon: 'fitness-outline', name: 'Gym Access' },
        ],
        owner: 'Dr. Rohan De Silva',
    },
    '4': {
        name: 'Nelum Mahal Ladies Boarding',
        rating: '4.7',
        reviews: '12 reviews',
        address: 'Dharmaraja Road, Kandy',
        distance: '2.0 km away',
        gender: 'Girls Only',
        roomType: 'Shared Room',
        price: 'Rs. 8,000',
        bedrooms: '2',
        bathrooms: '1',
        floor: 'Ground',
        description: 'Spacious ladies boarding place with home-cooked meals option, private lockers, and backup generator support.',
        amenities: [
            { icon: 'wifi-outline', name: 'WiFi' },
            { icon: 'shield-checkmark-outline', name: 'Security' },
            { icon: 'thermometer-outline', name: 'Hot Water' },
            { icon: 'leaf-outline', name: 'Garden Access' },
        ],
        owner: 'Mrs. Nelum Bandara',
    },
};

export default function BoardingDetailScreen({ placeId, onBack }: BoardingDetailScreenProps) {
    const data = BOARDING_DATABASE[placeId as keyof typeof BOARDING_DATABASE] || BOARDING_DATABASE['1'];
    const [saved, setSaved] = useState(placeId === '1' || placeId === '3'); // sunrise & scholars are marked saved by default in profile mockup

    const handleRequestViewing = () => {
        Alert.alert(
            'Request Submitted',
            `Your viewing request for ${data.name} has been sent to ${data.owner}. You will receive a notification once confirmed.`
        );
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Header slideshow/image overlay */}
                <View style={styles.imageHeader}>
                    {/* Placeholder image representation */}
                    <View style={styles.headerImageBg}>
                        <Ionicons name="home" size={88} color={Theme.colors.dotInactive} />
                    </View>

                    {/* Back circle */}
                    <TouchableOpacity style={styles.iconCircleLeft} onPress={onBack}>
                        <Ionicons name="chevron-back" size={22} color={Theme.colors.textDark} />
                    </TouchableOpacity>

                    {/* Heart/Like toggle circle */}
                    <TouchableOpacity style={styles.iconCircleRight} onPress={() => setSaved(!saved)}>
                        <Ionicons name={saved ? 'heart' : 'heart-outline'} size={22} color={saved ? '#f43f5e' : Theme.colors.textDark} />
                    </TouchableOpacity>
                </View>

                {/* Listing Overview Card */}
                <View style={styles.overviewCard}>
                    <View style={styles.titleRatingRow}>
                        <Text style={styles.propertyName} numberOfLines={2}>{data.name}</Text>
                        <View style={styles.ratingBadge}>
                            <Ionicons name="star" size={14} color="#fca5a5" />
                            <Text style={styles.ratingText}>{data.rating} <Text style={styles.reviewsCount}>({data.reviews})</Text></Text>
                        </View>
                    </View>

                    <View style={styles.distanceRow}>
                        <Feather name="map-pin" size={14} color={Theme.colors.primary} />
                        <Text style={styles.distanceLabel}>{data.address} · {data.distance}</Text>
                    </View>

                    <View style={styles.tagsRow}>
                        <View style={[styles.genderTag, data.gender === 'Boys Only' ? styles.boysTag : data.gender === 'Mixed' ? styles.mixedTag : null]}>
                            <Text style={[styles.genderTagText, data.gender === 'Boys Only' ? styles.boysTagText : data.gender === 'Mixed' ? styles.mixedTagText : null]}>{data.gender}</Text>
                        </View>

                        <View style={styles.roomTypeTag}>
                            <Text style={styles.roomTypeTagText}>{data.roomType}</Text>
                        </View>

                        <View style={styles.availableTag}>
                            <Text style={styles.availableTagText}>Available</Text>
                        </View>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.priceRow}>
                        <Text style={styles.priceVal}>{data.price}</Text>
                        <Text style={styles.priceLabel}>/month</Text>
                    </View>
                </View>

                {/* Room Details Cards Section */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionHeading}>Room Details</Text>

                    <View style={styles.detailsGrid}>
                        <View style={styles.detailBox}>
                            <Ionicons name="bed" size={20} color={Theme.colors.primary} />
                            <Text style={styles.detailCount}>{data.bedrooms}</Text>
                            <Text style={styles.detailLabel}>Bedrooms</Text>
                        </View>

                        <View style={styles.detailBox}>
                            <Ionicons name="water" size={20} color={Theme.colors.primary} />
                            <Text style={styles.detailCount}>{data.bathrooms}</Text>
                            <Text style={styles.detailLabel}>Bathrooms</Text>
                        </View>

                        <View style={styles.detailBox}>
                            <Ionicons name="layers" size={20} color={Theme.colors.primary} />
                            <Text style={styles.detailCount}>{data.floor}</Text>
                            <Text style={styles.detailLabel}>Floor</Text>
                        </View>
                    </View>

                    <Text style={styles.descriptionText}>{data.description}</Text>
                </View>

                {/* Amenities grid */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionHeading}>Amenities</Text>

                    <View style={styles.amenitiesGrid}>
                        {data.amenities.map((item, idx) => (
                            <View key={idx} style={styles.amenityRow}>
                                <Ionicons name={item.icon as any} size={18} color={Theme.colors.primary} style={styles.amenityIcon} />
                                <Text style={styles.amenityName}>{item.name}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Location Map preview */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionHeading}>Location</Text>
                    <View style={styles.mapMockPlaceholder}>
                        <Ionicons name="map" size={32} color={Theme.colors.dotInactive} />
                        <Text style={styles.mapMockText}>{data.address}</Text>
                    </View>
                </View>

                {/* Owner details card */}
                <View style={styles.sectionCard}>
                    <Text style={styles.sectionHeading}>Owner / Contact</Text>

                    <View style={styles.ownerBriefRow}>
                        <View style={styles.ownerAvatar}>
                            <Ionicons name="person" size={20} color={Theme.colors.primary} />
                        </View>
                        <View style={styles.ownerTexts}>
                            <Text style={styles.ownerName}>{data.owner}</Text>
                            <Text style={styles.ownerVerified}>✓ Verified Owner</Text>
                        </View>
                    </View>

                    <View style={styles.ownerContactButtonsRow}>
                        <TouchableOpacity
                            style={styles.callOwnerButton}
                            onPress={() => Alert.alert('Call Owner', `Dialing ${data.owner} at +94 77 123 4567...`)}
                        >
                            <Ionicons name="call" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                            <Text style={styles.callOwnerText}>Call Owner</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.messageButton}
                            onPress={() => Alert.alert('Message Owner', 'Creating instant message chat channel...')}
                        >
                            <Ionicons name="chatbubble" size={16} color={Theme.colors.primary} style={{ marginRight: 6 }} />
                            <Text style={styles.messageText}>Message</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Sticky Action Request viewing */}
            <SafeAreaView style={styles.bottomBarContainer} edges={['bottom']}>
                <TouchableOpacity style={styles.requestButton} onPress={handleRequestViewing}>
                    <Text style={styles.requestButtonText}>Request Viewing</Text>
                </TouchableOpacity>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    scrollContent: {
        paddingBottom: 110,
    },
    imageHeader: {
        width: '100%',
        height: 250,
        backgroundColor: '#e7ede9',
        position: 'relative',
    },
    headerImageBg: {
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f1f5f2',
    },
    iconCircleLeft: {
        position: 'absolute',
        top: 45,
        left: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    iconCircleRight: {
        position: 'absolute',
        top: 45,
        right: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
    },
    overviewCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        marginHorizontal: 16,
        padding: 20,
        marginTop: -30,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    titleRatingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    propertyName: {
        fontFamily: Theme.fonts.heading,
        fontSize: 20,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
        flex: 1,
        marginRight: 10,
    },
    ratingBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff1f2',
        paddingHorizontal: 8,
        paddingVertical: 5,
        borderRadius: 10,
    },
    ratingText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        fontWeight: '700',
        color: '#f43f5e',
        marginLeft: 4,
    },
    reviewsCount: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
        fontWeight: 'normal',
    },
    distanceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    distanceLabel: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textMuted,
        marginLeft: 6,
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 16,
    },
    genderTag: {
        backgroundColor: '#fce7f3',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        marginRight: 8,
    },
    boysTag: {
        backgroundColor: '#e0f2fe',
    },
    mixedTag: {
        backgroundColor: '#f3e8ff',
    },
    genderTagText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: '#db2777',
        fontWeight: '600',
    },
    boysTagText: {
        color: '#0284c7',
    },
    mixedTagText: {
        color: '#7c3aed',
    },
    roomTypeTag: {
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
        marginRight: 8,
    },
    roomTypeTagText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
    },
    availableTag: {
        backgroundColor: '#d1fae5',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
    },
    availableTagText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: '#059669',
        fontWeight: '600',
    },
    divider: {
        height: 1,
        backgroundColor: '#f1f5f2',
        marginVertical: 14,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    priceVal: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 24,
        fontWeight: 'bold',
        color: Theme.colors.primary,
    },
    priceLabel: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textMuted,
        marginLeft: 4,
    },
    sectionCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        marginHorizontal: 16,
        padding: 20,
        marginTop: 16,
    },
    sectionHeading: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 16,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginBottom: 14,
    },
    detailsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    detailBox: {
        width: '30%',
        backgroundColor: '#f3faf6',
        borderRadius: 14,
        paddingVertical: 12,
        alignItems: 'center',
    },
    detailCount: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 16,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginTop: 6,
    },
    detailLabel: {
        fontFamily: Theme.fonts.bodyText,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    descriptionText: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textMuted,
        lineHeight: 18,
    },
    amenitiesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    amenityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '50%',
        marginBottom: 12,
    },
    amenityIcon: {
        marginRight: 8,
    },
    amenityName: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 13,
        color: Theme.colors.textDark,
    },
    mapMockPlaceholder: {
        width: '100%',
        height: 120,
        borderRadius: 14,
        backgroundColor: '#f1f5f2',
        alignItems: 'center',
        justifyContent: 'center',
    },
    mapMockText: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
        marginTop: 8,
    },
    ownerBriefRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    ownerAvatar: {
        width: 42,
        height: 42,
        borderRadius: 21,
        backgroundColor: Theme.colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    ownerTexts: {
        flex: 1,
    },
    ownerName: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    ownerVerified: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: '#10b981',
        fontWeight: '600',
        marginTop: 2,
    },
    ownerContactButtonsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    callOwnerButton: {
        flexDirection: 'row',
        backgroundColor: Theme.colors.primary,
        width: '48%',
        paddingVertical: 12,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    callOwnerText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: '#ffffff',
        fontWeight: '600',
    },
    messageButton: {
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: Theme.colors.primary,
        width: '48%',
        paddingVertical: 12,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#ffffff',
    },
    messageText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: Theme.colors.primary,
        fontWeight: '600',
    },
    bottomBarContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#f1f5f2',
        paddingHorizontal: 16,
        paddingTop: 10,
        paddingBottom: 16,
    },
    requestButton: {
        backgroundColor: Theme.colors.primary,
        width: '100%',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 3,
    },
    requestButtonText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 15,
        color: '#ffffff',
        fontWeight: '600',
    },
});
