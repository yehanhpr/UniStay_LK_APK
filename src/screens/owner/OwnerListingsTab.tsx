import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Modal,
    TextInput,
    Alert,
    Dimensions,
    Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../../theme/theme';
import * as DocumentPicker from 'expo-document-picker';

const { width } = Dimensions.get('window');

const PHOTO_PRESETS = [
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=500&q=80',
    'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=500&q=80',
];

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
    category?: 'boys' | 'girls' | 'co-ed';
    room_type?: 'single' | 'shared';
    available_count?: number;
}

interface OwnerListingsTabProps {
    listings: Listing[];
    onAddListing: (
        name: string,
        address: string,
        price: number,
        photos?: string[],
        latitude?: number,
        longitude?: number,
        category?: 'boys' | 'girls' | 'co-ed',
        room_type?: 'single' | 'shared',
        available_count?: number
    ) => void;
    onEditListing: (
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
    ) => void;
    onDeleteListing: (id: string) => void;
    isDarkMode: boolean;
}

export default function OwnerListingsTab({
    listings,
    onAddListing,
    onEditListing,
    onDeleteListing,
    isDarkMode,
}: OwnerListingsTabProps) {
    const [modalVisible, setModalVisible] = useState(false);
    const [previewVisible, setPreviewVisible] = useState(false);
    const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

    // Form inputs state
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [price, setPrice] = useState('');
    const [photos, setPhotos] = useState<string[]>([]);
    const [latitude, setLatitude] = useState('');
    const [longitude, setLongitude] = useState('');

    // New parameters state
    const [category, setCategory] = useState<'boys' | 'girls' | 'co-ed'>('co-ed');
    const [roomType, setRoomType] = useState<'single' | 'shared'>('single');
    const [availableCount, setAvailableCount] = useState<string>('1');

    const [isEditMode, setIsEditMode] = useState(false);
    const [editId, setEditId] = useState('');

    const handleOpenAddModal = () => {
        setName('');
        setAddress('');
        setPrice('');
        setPhotos([]);
        setLatitude('');
        setLongitude('');
        setCategory('co-ed');
        setRoomType('single');
        setAvailableCount('1');
        setIsEditMode(false);
        setModalVisible(true);
    };

    const handleOpenEditModal = (listing: Listing) => {
        setName(listing.name);
        setAddress(listing.address);
        setPrice(listing.price.toString());
        setPhotos(listing.photos || []);
        setLatitude(listing.latitude ? listing.latitude.toString() : '');
        setLongitude(listing.longitude ? listing.longitude.toString() : '');
        setCategory(listing.category || 'co-ed');
        setRoomType(listing.room_type || 'single');
        setAvailableCount((listing.available_count || 1).toString());
        setEditId(listing.id);
        setIsEditMode(true);
        setModalVisible(true);
    };

    const handleOpenPreview = (listing: Listing) => {
        setSelectedListing(listing);
        setPreviewVisible(true);
    };

    const handleAddPhoto = async () => {
        try {
            const result = await DocumentPicker.getDocumentAsync({
                type: ['image/*'],
                copyToCacheDirectory: true,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const asset = result.assets[0];
                if (asset.size && asset.size > 5 * 1024 * 1024) {
                    Alert.alert('Error', 'File size exceeds the 5MB limit. Please select a smaller photo.');
                    return;
                }
                setPhotos([...photos, asset.uri]);
            }
        } catch (error: any) {
            Alert.alert('Error', 'Failed to select photo. Please try again.');
            console.error('Image picker error:', error);
        }
    };

    const handleSave = () => {
        if (!name.trim() || !address.trim() || !price.trim()) {
            Alert.alert('Missing Fields', 'Please fill in all mandatory fields.');
            return;
        }

        const numericPrice = parseFloat(price);
        if (isNaN(numericPrice) || numericPrice <= 0) {
            Alert.alert('Invalid Price', 'Please enter a valid price amount.');
            return;
        }

        const latNum = latitude.trim() ? parseFloat(latitude.trim()) : undefined;
        const lngNum = longitude.trim() ? parseFloat(longitude.trim()) : undefined;

        if (latitude.trim() && (isNaN(latNum!) || latNum! < -90 || latNum! > 90)) {
            Alert.alert('Invalid Latitude', 'Latitude must be a valid number between -90 and 90.');
            return;
        }
        if (longitude.trim() && (isNaN(lngNum!) || lngNum! < -180 || lngNum! > 180)) {
            Alert.alert('Invalid Longitude', 'Longitude must be a valid number between -180 and 180.');
            return;
        }

        const availCount = parseInt(availableCount.trim());
        if (isNaN(availCount) || availCount <= 0) {
            Alert.alert('Invalid Count', 'Please enter a valid available count.');
            return;
        }

        if (isEditMode) {
            onEditListing(editId, name.trim(), address.trim(), numericPrice, photos, latNum, lngNum, category, roomType, availCount);
            Alert.alert('Success', 'Property listing updated successfully!');
        } else {
            onAddListing(name.trim(), address.trim(), numericPrice, photos, latNum, lngNum, category, roomType, availCount);
            Alert.alert('Success', 'New property listed successfully!');
        }

        setModalVisible(false);
    };

    const confirmDelete = (listing: Listing) => {
        Alert.alert(
            'Confirm Delete',
            `Are you sure you want to delete "${listing.name}"? This action is permanent.`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete', style: 'destructive', onPress: () => {
                        onDeleteListing(listing.id);
                        Alert.alert('Deleted', 'Property has been deleted.');
                    }
                }
            ]
        );
    };

    return (
        <View style={[styles.container, isDarkMode && { backgroundColor: '#121212' }]}>
            {/* Header Title with + Add Button */}
            <View style={styles.headerRow}>
                <View>
                    <Text style={[styles.tabTitle, isDarkMode && { color: '#ffffff' }]}>My Listings</Text>
                    <Text style={[styles.tabSubtitle, isDarkMode && { color: '#888888' }]}>{listings.length} active properties</Text>
                </View>
                <TouchableOpacity style={styles.addButton} onPress={handleOpenAddModal}>
                    <Ionicons name="add" size={20} color="#ffffff" style={{ marginRight: 2 }} />
                    <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
            </View>

            {/* Scrollable list of properties */}
            <ScrollView style={styles.scrollList} showsVerticalScrollIndicator={false}>
                {listings.length === 0 ? (
                    <View style={[styles.emptyCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                        <Ionicons name="business-outline" size={48} color={Theme.colors.dotInactive} />
                        <Text style={[styles.emptyTitle, isDarkMode && { color: '#ffffff' }]}>No Properties Listed</Text>
                        <Text style={[styles.emptyDesc, isDarkMode && { color: '#888888' }]}>Click the "+ Add" button on the top right to list your first accommodation.</Text>
                    </View>
                ) : (
                    listings.map((item) => (
                        <View key={item.id} style={[styles.propertyCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                            {/* Dummy or Actual Image Placeholder */}
                            {item.photos && item.photos.length > 0 ? (
                                <View style={styles.cardImageContainer}>
                                    <Image source={{ uri: item.photos[0] }} style={styles.cardImage} />
                                    <View style={[styles.statusBadge, isDarkMode && { backgroundColor: '#173623' }]}>
                                        <Text style={styles.statusBadgeText}>{item.status}</Text>
                                    </View>
                                </View>
                            ) : (
                                <View style={[styles.cardImageMock, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                                    <Ionicons name="image-outline" size={32} color={isDarkMode ? '#888888' : Theme.colors.textMuted} />
                                    <View style={[styles.statusBadge, isDarkMode && { backgroundColor: '#173623' }]}>
                                        <Text style={styles.statusBadgeText}>{item.status}</Text>
                                    </View>
                                </View>
                            )}

                            {/* Details Info */}
                            <View style={styles.cardBody}>
                                <Text style={[styles.cardTitle, isDarkMode && { color: '#ffffff' }]} numberOfLines={1}>{item.name}</Text>
                                <Text style={[styles.cardAddress, isDarkMode && { color: '#aaaaaa' }]} numberOfLines={1}>{item.address}</Text>

                                <View style={styles.statsRow}>
                                    <View style={styles.statMiniItem}>
                                        <Ionicons name="eye-outline" size={14} color={Theme.colors.textMuted} />
                                        <Text style={[styles.statMiniVal, isDarkMode && { color: '#888888' }]}>{item.views} views</Text>
                                    </View>
                                    <View style={styles.statMiniItem}>
                                        <Ionicons name="chatbubbles-outline" size={14} color={Theme.colors.textMuted} />
                                        <Text style={[styles.statMiniVal, isDarkMode && { color: '#888888' }]}>{item.inquiries} inquiries</Text>
                                    </View>
                                    <View style={styles.statMiniItem}>
                                        <Ionicons name="people-outline" size={14} color={Theme.colors.textMuted} />
                                        <Text style={[styles.statMiniVal, isDarkMode && { color: '#888888' }]}>
                                            {(item.category === 'boys' ? 'Boys Only' : item.category === 'girls' ? 'Girls Only' : 'Co-Ed')} ({(item.room_type === 'single' ? 'Single' : 'Shared')}, {item.available_count || 1} left)
                                        </Text>
                                    </View>
                                </View>

                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                                    <Text style={[styles.cardPrice, { marginBottom: 0 }]}>Rs. {item.price.toLocaleString()}</Text>
                                    <Text style={{ fontSize: 11, color: '#d97706', fontFamily: Theme.fonts.bodyMedium }}>
                                        Fee (3%): Rs. {Math.round(item.price * 0.03).toLocaleString()}
                                    </Text>
                                </View>

                                {/* Buttons Row */}
                                <View style={styles.cardButtonsRow}>
                                    <TouchableOpacity
                                        style={[styles.outlineBtn, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444' }, { flex: 1, marginRight: 8 }]}
                                        onPress={() => handleOpenEditModal(item)}
                                    >
                                        <Ionicons name="create-outline" size={16} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} style={{ marginRight: 4 }} />
                                        <Text style={[styles.btnText, isDarkMode && { color: '#ffffff' }]}>Edit</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.outlineBtn, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444' }, { flex: 1, marginRight: 8 }]}
                                        onPress={() => handleOpenPreview(item)}
                                    >
                                        <Ionicons name="eye-outline" size={16} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} style={{ marginRight: 4 }} />
                                        <Text style={[styles.btnText, isDarkMode && { color: '#ffffff' }]}>Preview</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={[styles.deleteBtn, isDarkMode && { backgroundColor: '#451a1a' }]}
                                        onPress={() => confirmDelete(item)}
                                    >
                                        <Ionicons name="trash-outline" size={16} color="#ef4444" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </View>
                    ))
                )}
                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Modal Dialog for Add / Edit */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={[styles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
                    <View style={[styles.modalContent, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2b2b2b' }]}>
                        <View style={[styles.modalHeader, isDarkMode && { borderBottomColor: '#2b2b2b' }]}>
                            <Text style={[styles.modalHeaderTitle, isDarkMode && { color: '#ffffff' }]}>
                                {isEditMode ? 'Edit Property' : 'Add Property'}
                            </Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)}>
                                <Ionicons name="close" size={24} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalForm}>
                            <Text style={[styles.inputLabel, isDarkMode && { color: '#dddddd' }]}>Property Name / Title *</Text>
                            <TextInput
                                style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                                placeholder="e.g. Sunrise Student Residence"
                                placeholderTextColor={isDarkMode ? '#666666' : '#999999'}
                                value={name}
                                onChangeText={setName}
                            />

                            <Text style={[styles.inputLabel, isDarkMode && { color: '#dddddd' }]}>Property Address *</Text>
                            <TextInput
                                style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                                placeholder="e.g. Peradeniya Road, Kandy"
                                placeholderTextColor={isDarkMode ? '#666666' : '#999999'}
                                value={address}
                                onChangeText={setAddress}
                            />

                            <Text style={[styles.inputLabel, isDarkMode && { color: '#dddddd' }]}>Monthly Rent (Rs.) *</Text>
                            <TextInput
                                style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                                placeholder="e.g. 8500"
                                placeholderTextColor={isDarkMode ? '#666666' : '#999999'}
                                keyboardType="numeric"
                                value={price}
                                onChangeText={setPrice}
                            />
                            {price.trim() ? (
                                <Text style={{ fontSize: 11, color: '#d97706', marginTop: 6, fontFamily: Theme.fonts.body }}>
                                    Commission (3%): Rs. {Math.round((parseFloat(price) || 0) * 0.03).toLocaleString()} (Students verify & browse free)
                                </Text>
                            ) : (
                                <Text style={{ fontSize: 11, color: isDarkMode ? '#888888' : Theme.colors.textMuted, marginTop: 6, fontFamily: Theme.fonts.body }}>
                                    A 3% platform commission applies to this price. Free service for students.
                                </Text>
                            )}

                            <Text style={[styles.inputLabel, isDarkMode && { color: '#dddddd' }]}>Category/Gender Focus *</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                                {(['boys', 'girls', 'co-ed'] as const).map((cat) => {
                                    const isActive = category === cat;
                                    return (
                                        <TouchableOpacity
                                            key={cat}
                                            style={{
                                                flex: 1,
                                                height: 38,
                                                borderWidth: 1,
                                                borderColor: isActive ? Theme.colors.primary : (isDarkMode ? '#444444' : Theme.colors.borderLight),
                                                backgroundColor: isActive ? (isDarkMode ? '#173623' : '#e6f4ea') : 'transparent',
                                                borderRadius: 10,
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginRight: cat !== 'co-ed' ? 8 : 0,
                                            }}
                                            onPress={() => setCategory(cat)}
                                        >
                                            <Text style={{
                                                fontSize: 12,
                                                fontWeight: isActive ? '700' : '400',
                                                color: isActive ? Theme.colors.primary : (isDarkMode ? '#ffffff' : Theme.colors.textDark),
                                                textTransform: 'capitalize'
                                            }}>
                                                {cat === 'co-ed' ? 'Co-Ed' : cat}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            <Text style={[styles.inputLabel, isDarkMode && { color: '#dddddd' }]}>Room Type *</Text>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                                {(['single', 'shared'] as const).map((type) => {
                                    const isActive = roomType === type;
                                    return (
                                        <TouchableOpacity
                                            key={type}
                                            style={{
                                                flex: 1,
                                                height: 38,
                                                borderWidth: 1,
                                                borderColor: isActive ? Theme.colors.primary : (isDarkMode ? '#444444' : Theme.colors.borderLight),
                                                backgroundColor: isActive ? (isDarkMode ? '#173623' : '#e6f4ea') : 'transparent',
                                                borderRadius: 10,
                                                justifyContent: 'center',
                                                alignItems: 'center',
                                                marginRight: type === 'single' ? 8 : 0,
                                            }}
                                            onPress={() => setRoomType(type)}
                                        >
                                            <Text style={{
                                                fontSize: 12,
                                                fontWeight: isActive ? '700' : '400',
                                                color: isActive ? Theme.colors.primary : (isDarkMode ? '#ffffff' : Theme.colors.textDark),
                                                textTransform: 'capitalize'
                                            }}>
                                                {type === 'single' ? 'Single Room' : 'Shared Room'}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>

                            <Text style={[styles.inputLabel, isDarkMode && { color: '#dddddd' }]}>Available Vacancies / Rooms Count *</Text>
                            <TextInput
                                style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                                placeholder="Number of available spaces, e.g. 1"
                                placeholderTextColor={isDarkMode ? '#666666' : '#999999'}
                                keyboardType="numeric"
                                value={availableCount}
                                onChangeText={setAvailableCount}
                            />

                            <Text style={[styles.inputLabel, isDarkMode && { color: '#dddddd' }]}>Google Map Latitude (Optional)</Text>
                            <TextInput
                                style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                                placeholder="e.g. 7.275"
                                placeholderTextColor={isDarkMode ? '#666666' : '#999999'}
                                keyboardType="numeric"
                                value={latitude}
                                onChangeText={setLatitude}
                            />

                            <Text style={[styles.inputLabel, isDarkMode && { color: '#dddddd' }]}>Google Map Longitude (Optional)</Text>
                            <TextInput
                                style={[styles.textInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                                placeholder="e.g. 80.605"
                                placeholderTextColor={isDarkMode ? '#666666' : '#999999'}
                                keyboardType="numeric"
                                value={longitude}
                                onChangeText={setLongitude}
                            />

                            <Text style={[styles.inputLabel, isDarkMode && { color: '#dddddd' }]}>Property Photos</Text>
                            <View style={styles.photoListContainer}>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                    {photos.map((uri, index) => (
                                        <View key={index} style={styles.photoItem}>
                                            <Image source={{ uri }} style={styles.photoImage} />
                                            <TouchableOpacity
                                                style={styles.photoDeleteBtn}
                                                onPress={() => setPhotos(photos.filter((_, idx) => idx !== index))}
                                            >
                                                <Ionicons name="close-circle" size={18} color="#dc2626" />
                                            </TouchableOpacity>
                                        </View>
                                    ))}
                                    <TouchableOpacity style={[styles.addPhotoBox, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444' }]} onPress={handleAddPhoto}>
                                        <Ionicons name="camera-outline" size={20} color={Theme.colors.primary} />
                                        <Text style={[styles.addPhotoBoxText, isDarkMode && { color: '#aaaaaa' }]}>+ Photo</Text>
                                    </TouchableOpacity>
                                </ScrollView>
                            </View>
                        </ScrollView>

                        <View style={styles.modalFooter}>
                            <TouchableOpacity
                                style={[styles.footerCancelBtn, isDarkMode && { borderColor: '#444444' }]}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={[styles.footerCancelText, isDarkMode && { color: '#ffffff' }]}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.footerSaveBtn}
                                onPress={handleSave}
                            >
                                <Text style={styles.footerSaveText}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Modal Dialog for Preview Details */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={previewVisible}
                onRequestClose={() => setPreviewVisible(false)}
            >
                <View style={[styles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
                    <View style={[styles.previewContent, isDarkMode && { backgroundColor: '#1e1e1e' }]}>
                        <View style={[styles.modalHeader, { borderBottomWidth: 0 }]}>
                            <Text style={[styles.modalHeaderTitle, isDarkMode && { color: '#ffffff' }]}>Property Preview</Text>
                            <TouchableOpacity onPress={() => setPreviewVisible(false)}>
                                <Ionicons name="close" size={24} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} />
                            </TouchableOpacity>
                        </View>

                        {selectedListing && (
                            <View style={styles.previewBody}>
                                {selectedListing.photos && selectedListing.photos.length > 0 ? (
                                    <View style={styles.previewImagesScrollContainer}>
                                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                            {selectedListing.photos.map((uri, idx) => (
                                                <Image key={idx} source={{ uri }} style={styles.previewDetailImage} />
                                            ))}
                                        </ScrollView>
                                    </View>
                                ) : (
                                    <View style={[styles.previewImagePlace, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                                        <Ionicons name="business" size={48} color={Theme.colors.primary} />
                                        <Text style={[styles.previewImageLabel, isDarkMode && { color: '#888888' }]}>Live Photo (Simulated)</Text>
                                    </View>
                                )}

                                <Text style={[styles.previewName, isDarkMode && { color: '#ffffff' }]}>{selectedListing.name}</Text>
                                <Text style={[styles.previewAddress, isDarkMode && { color: '#888888' }]}>
                                    <Ionicons name="location-outline" size={14} /> {selectedListing.address}
                                </Text>

                                <View style={styles.previewSpecsGrid}>
                                    <View style={[styles.previewSpecItem, isDarkMode && { backgroundColor: '#2a2a2a', borderColor: '#3a3a3a' }]}>
                                        <Text style={[styles.specLabel, isDarkMode && { color: '#888888' }]}>Rent Price</Text>
                                        <Text style={[styles.specVal, isDarkMode && { color: '#ffffff' }]}>Rs. {selectedListing.price.toLocaleString()}/mo</Text>
                                    </View>
                                    <View style={[styles.previewSpecItem, isDarkMode && { backgroundColor: '#2a2a2a', borderColor: '#3a3a3a' }]}>
                                        <Text style={[styles.specLabel, isDarkMode && { color: '#888888' }]}>Rating Score</Text>
                                        <Text style={[styles.specVal, isDarkMode && { color: '#ffffff' }]}>⭐ {selectedListing.rating}</Text>
                                    </View>
                                </View>

                                <View style={styles.previewSpecsGrid}>
                                    <View style={[styles.previewSpecItem, isDarkMode && { backgroundColor: '#2a2a2a', borderColor: '#3a3a3a' }]}>
                                        <Text style={[styles.specLabel, isDarkMode && { color: '#888888' }]}>Tenant Focus</Text>
                                        <Text style={[styles.specVal, isDarkMode && { color: '#ffffff' }, { textTransform: 'capitalize' }]}>
                                            {selectedListing.category === 'boys' ? 'Boys Only' : selectedListing.category === 'girls' ? 'Girls Only' : 'Co-Ed'}
                                        </Text>
                                    </View>
                                    <View style={[styles.previewSpecItem, isDarkMode && { backgroundColor: '#2a2a2a', borderColor: '#3a3a3a' }]}>
                                        <Text style={[styles.specLabel, isDarkMode && { color: '#888888' }]}>Room & Capacity</Text>
                                        <Text style={[styles.specVal, isDarkMode && { color: '#ffffff' }]}>
                                            {selectedListing.room_type === 'single' ? 'Single Room' : 'Shared Room'} ({selectedListing.available_count || 1} space(s))
                                        </Text>
                                    </View>
                                </View>

                                <Text style={styles.previewAboutTitle}>About Property</Text>
                                <Text style={styles.previewAboutText}>
                                    This boarding place is fully optimized for nearby university students. It has standard security checks, high-speed WiFi, steady water supply, and easy walking distance to public transport links.
                                </Text>
                            </View>
                        )}

                        <TouchableOpacity
                            style={styles.previewCloseBtn}
                            onPress={() => setPreviewVisible(false)}
                        >
                            <Text style={styles.previewCloseText}>Close Preview</Text>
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
        backgroundColor: '#f8faf9',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 14,
        backgroundColor: '#ffffff',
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
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Theme.colors.primary,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 10,
    },
    addButtonText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: '#ffffff',
        fontWeight: '700',
    },
    scrollList: {
        flex: 1,
        padding: 20,
    },
    emptyCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 40,
    },
    emptyTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 16,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginTop: 16,
        marginBottom: 6,
    },
    emptyDesc: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
        textAlign: 'center',
        lineHeight: 18,
    },
    propertyCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        marginBottom: 16,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 4,
        elevation: 1,
    },
    cardImageMock: {
        height: 180,
        backgroundColor: '#e3ece8',
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    statusBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        backgroundColor: '#10b981',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusBadgeText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        fontWeight: '700',
        color: '#ffffff',
        textTransform: 'uppercase',
    },
    cardBody: {
        padding: 16,
    },
    cardTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 16,
        color: Theme.colors.textDark,
        fontWeight: '700',
    },
    cardAddress: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
        marginTop: 4,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10,
        marginBottom: 10,
    },
    statMiniItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 14,
    },
    statMiniVal: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginLeft: 4,
    },
    cardPrice: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 16,
        color: Theme.colors.primary,
        fontWeight: '700',
        marginBottom: 14,
    },
    cardButtonsRow: {
        flexDirection: 'row',
    },
    outlineBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 10,
        height: 38,
        backgroundColor: '#ffffff',
    },
    btnText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    deleteBtn: {
        width: 38,
        height: 38,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#fca5a5',
        backgroundColor: '#fff5f5',
        alignItems: 'center',
        justifyContent: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 24,
        maxHeight: width * 1.5,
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
    modalForm: {
        marginBottom: 20,
    },
    inputLabel: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 13,
        color: Theme.colors.textDark,
        fontWeight: '600',
        marginBottom: 6,
        marginTop: 10,
    },
    textInput: {
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        backgroundColor: '#f9fbf9',
        borderRadius: 10,
        height: 44,
        paddingHorizontal: 12,
        fontSize: 13,
        color: Theme.colors.textDark,
        fontFamily: Theme.fonts.body,
    },
    modalFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    footerCancelBtn: {
        flex: 1,
        height: 48,
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    footerCancelText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 14,
        color: Theme.colors.textMuted,
    },
    footerSaveBtn: {
        flex: 1,
        height: 48,
        backgroundColor: Theme.colors.primary,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    footerSaveText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: '#ffffff',
        fontWeight: '700',
    },
    previewContent: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 24,
    },
    previewBody: {
        marginBottom: 20,
    },
    previewImagePlace: {
        height: 140,
        backgroundColor: '#f1f5f2',
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    previewImageLabel: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginTop: 6,
    },
    previewName: {
        fontFamily: Theme.fonts.heading,
        fontSize: 20,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
    },
    previewAddress: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textMuted,
        marginTop: 4,
        marginBottom: 16,
    },
    previewSpecsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    previewSpecItem: {
        width: '48%',
        backgroundColor: '#f8faf9',
        borderWidth: 1,
        borderColor: '#e2ece7',
        borderRadius: 10,
        padding: 10,
    },
    specLabel: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
    },
    specVal: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginTop: 2,
    },
    previewAboutTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginTop: 10,
        marginBottom: 6,
    },
    previewAboutText: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
        lineHeight: 18,
    },
    previewCloseBtn: {
        height: 48,
        backgroundColor: Theme.colors.primary,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    previewCloseText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: '#ffffff',
        fontWeight: '700',
    },
    cardImageContainer: {
        height: 180,
        position: 'relative',
    },
    cardImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    photoListContainer: {
        marginTop: 6,
        marginBottom: 12,
        flexDirection: 'row',
    },
    photoItem: {
        width: 60,
        height: 60,
        marginRight: 10,
        position: 'relative',
    },
    photoImage: {
        width: 60,
        height: 60,
        borderRadius: 8,
    },
    photoDeleteBtn: {
        position: 'absolute',
        top: -6,
        right: -6,
        backgroundColor: '#ffffff',
        borderRadius: 9,
    },
    addPhotoBox: {
        width: 60,
        height: 60,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e2ece7',
        borderStyle: 'dashed',
        backgroundColor: '#f8faf9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    addPhotoBoxText: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
        marginTop: 2,
    },
    previewImagesScrollContainer: {
        height: 140,
        marginBottom: 16,
    },
    previewDetailImage: {
        width: 240,
        height: 140,
        marginRight: 10,
        borderRadius: 12,
        resizeMode: 'cover',
    },
});
