import React from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    Dimensions,
    Image,
    Alert,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Theme } from '../theme/theme';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface StudentProfileScreenProps {
    onLogout: () => void;
    onViewSavedPlace: (placeId: string) => void;
    isDarkMode: boolean;
    studentProfile: {
        fullName: string;
        email: string;
        phone: string;
        university: string;
    } | null;
    applicationsCount: number;
    notificationsCount: number;
}

export default function StudentProfileScreen({
    onLogout,
    onViewSavedPlace,
    isDarkMode,
    studentProfile,
    applicationsCount,
    notificationsCount,
}: StudentProfileScreenProps) {

    const savedPlaces: any[] = [];

    const profileName = studentProfile?.fullName || 'Student Name';
    const email = studentProfile?.email || '';
    const phone = studentProfile?.phone || '';
    const universityName = studentProfile?.university || 'University of Peradeniya';

    return (
        <SafeAreaView style={[styles.container, isDarkMode && { backgroundColor: '#121212' }]} edges={['bottom']}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Profile Header Block */}
                <View style={styles.profileHeaderCard}>
                    {/* Top Green Background Shape Block */}
                    <View style={[styles.greenBannerShape, isDarkMode && { backgroundColor: '#14532d' }]} />

                    <View style={styles.headerInfoRow}>
                        {/* Avatar */}
                        <View style={[styles.avatarWrapper, isDarkMode && { backgroundColor: '#1e1e1e' }]}>
                            <View style={[styles.avatarMain, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                                <Ionicons name="person" size={54} color={Theme.colors.primary} />
                            </View>
                        </View>

                        <View style={styles.nameBlock}>
                            <Text style={[styles.profileName, isDarkMode && { color: '#ffffff' }]} numberOfLines={1}>{profileName}</Text>
                            <View style={[styles.roleBadge, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                                <Text style={[styles.roleText, isDarkMode && { color: '#888888' }]}>Student</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* College Info Card */}
                <View style={[styles.infoCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <Text style={[styles.cardSectionTitle, isDarkMode && { color: '#ffffff' }]}>University / College</Text>
                    <Text style={[styles.universityName, isDarkMode && { color: '#ffffff' }]}>{universityName}</Text>
                    <Text style={[styles.universityFaculty, isDarkMode && { color: '#aaaaaa' }]}>{email} · {phone}</Text>
                </View>


                {/* Saved Places Card */}
                <View style={[styles.infoCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    <View style={[styles.savedPlacesHeader, isDarkMode && { borderBottomColor: '#2b2b2b' }]}>
                        <Ionicons name="heart" size={20} color="#f43f5e" />
                        <Text style={[styles.savedPlacesTitle, isDarkMode && { color: '#ffffff' }]}>Saved Places <Text style={styles.savedCount}>({savedPlaces.length})</Text></Text>
                    </View>

                    {savedPlaces.map((place) => (
                        <TouchableOpacity
                            key={place.id}
                            style={[styles.savedItemRow, isDarkMode && { borderBottomColor: '#2b2b2b' }]}
                            onPress={() => onViewSavedPlace(place.id)}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.savedImageMock, isDarkMode && { backgroundColor: '#14532d' }]}>
                                <Ionicons name={place.imagePlaceholderIcon} size={22} color={Theme.colors.primary} />
                            </View>
                            <View style={styles.savedTexts}>
                                <Text style={[styles.savedName, isDarkMode && { color: '#ffffff' }]}>{place.name}</Text>
                                <Text style={styles.savedPrice}>{place.price}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={16} color={Theme.colors.textMuted} />
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Applications list settings */}
                <View style={[styles.menuListCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                    {/* My Applications */}
                    <TouchableOpacity
                        style={[styles.menuItem, isDarkMode && { borderBottomColor: '#2b2b2b' }]}
                        onPress={() => Alert.alert('My Applications', `You have ${applicationsCount} active viewing applications.`)}
                    >
                        <View style={styles.menuLeft}>
                            <Ionicons name="checkmark-circle-outline" size={22} color={Theme.colors.primary} />
                            <Text style={[styles.menuText, isDarkMode && { color: '#ffffff' }]}>My Applications</Text>
                        </View>
                        <View style={styles.menuRight}>
                            {applicationsCount > 0 && (
                                <View style={styles.badgeCount}>
                                    <Text style={styles.badgeText}>{applicationsCount}</Text>
                                </View>
                            )}
                            <Ionicons name="chevron-forward" size={18} color={Theme.colors.textMuted} />
                        </View>
                    </TouchableOpacity>

                    {/* Notifications */}
                    <TouchableOpacity
                        style={[styles.menuItem, isDarkMode && { borderBottomColor: '#2b2b2b' }]}
                        onPress={() => Alert.alert('Notifications', `You have ${notificationsCount} unread notifications.`)}
                    >
                        <View style={styles.menuLeft}>
                            <Ionicons name="notifications-outline" size={22} color={Theme.colors.primary} />
                            <Text style={[styles.menuText, isDarkMode && { color: '#ffffff' }]}>Notifications</Text>
                        </View>
                        <View style={styles.menuRight}>
                            {notificationsCount > 0 && (
                                <View style={[styles.badgeCount, { backgroundColor: '#10b981' }]}>
                                    <Text style={styles.badgeText}>{notificationsCount}</Text>
                                </View>
                            )}
                            <Ionicons name="chevron-forward" size={18} color={Theme.colors.textMuted} />
                        </View>
                    </TouchableOpacity>

                    {/* University Details */}
                    <TouchableOpacity
                        style={[styles.menuItem, isDarkMode && { borderBottomColor: '#2b2b2b' }]}
                        onPress={() => Alert.alert('University Details', 'Registration Details verified via Moratuwa Edu API.')}
                    >
                        <View style={styles.menuLeft}>
                            <Ionicons name="book-outline" size={22} color={Theme.colors.primary} />
                            <Text style={[styles.menuText, isDarkMode && { color: '#ffffff' }]}>University Details</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={Theme.colors.textMuted} />
                    </TouchableOpacity>

                    {/* Help & Support */}
                    <TouchableOpacity
                        style={[styles.menuItem, { borderBottomWidth: 0 }]}
                        onPress={() => Alert.alert('Help & Support', 'Reach out to UniStay operations: support@unistay.lk')}
                    >
                        <View style={styles.menuLeft}>
                            <Ionicons name="call-outline" size={22} color={Theme.colors.primary} />
                            <Text style={[styles.menuText, isDarkMode && { color: '#ffffff' }]}>Help & Support</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={Theme.colors.textMuted} />
                    </TouchableOpacity>
                </View>

                {/* Sign Out CTA Button */}
                <TouchableOpacity style={[styles.signOutButton, isDarkMode && { backgroundColor: '#2d1e21', borderColor: '#fca5a5' }]} onPress={onLogout}>
                    <Ionicons name="log-out-outline" size={20} color="#dc2626" style={styles.signOutIcon} />
                    <Text style={styles.signOutLabel}>Sign Out</Text>
                </TouchableOpacity>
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
        paddingBottom: 40,
    },
    profileHeaderCard: {
        height: 200,
        width: '100%',
        position: 'relative',
        marginBottom: 20,
    },
    greenBannerShape: {
        height: 140,
        backgroundColor: Theme.colors.primary,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
    },
    headerInfoRow: {
        position: 'absolute',
        bottom: 0,
        left: 20,
        right: 20,
        flexDirection: 'row',
        alignItems: 'flex-end',
    },
    avatarWrapper: {
        width: 100,
        height: 100,
        borderRadius: 24,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    avatarMain: {
        width: '100%',
        height: '100%',
        borderRadius: 20,
        backgroundColor: '#f1f5f3',
        justifyContent: 'center',
        alignItems: 'center',
    },
    nameBlock: {
        marginLeft: 16,
        marginBottom: 10,
        flex: 1,
    },
    profileName: {
        fontFamily: Theme.fonts.heading,
        fontSize: 24,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
        marginBottom: 6,
    },
    roleBadge: {
        alignSelf: 'flex-start',
        backgroundColor: '#e6ede8',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 8,
    },
    roleText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.primary,
        fontWeight: '600',
    },
    infoCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        marginHorizontal: 20,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 6,
        elevation: 1,
    },
    cardSectionTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 18,
        color: Theme.colors.textDark,
        fontWeight: '700',
        marginBottom: 10,
    },
    universityName: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 15,
        color: Theme.colors.textDark,
        fontWeight: '600',
        marginBottom: 4,
    },
    universityFaculty: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textMuted,
    },
    savedPlacesHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f2',
        paddingBottom: 12,
        marginBottom: 12,
    },
    savedPlacesTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 17,
        fontWeight: '700',
        color: Theme.colors.textDark,
        marginLeft: 8,
    },
    savedCount: {
        color: Theme.colors.textMuted,
        fontWeight: '500',
    },
    savedItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f8faf9',
    },
    savedImageMock: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: Theme.colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 14,
    },
    savedTexts: {
        flex: 1,
    },
    savedName: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: Theme.colors.textDark,
        fontWeight: '600',
        marginBottom: 4,
    },
    savedPrice: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.primary,
        fontWeight: '500',
    },
    menuListCard: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        marginHorizontal: 20,
        paddingHorizontal: 16,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 6,
        elevation: 1,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f2',
    },
    menuLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    menuText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 14,
        color: Theme.colors.textDark,
        marginLeft: 12,
        fontWeight: '500',
    },
    menuRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    badgeCount: {
        backgroundColor: Theme.colors.primary,
        width: 22,
        height: 22,
        borderRadius: 11,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    badgeText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        color: '#ffffff',
        fontWeight: '700',
    },
    signOutButton: {
        flexDirection: 'row',
        marginHorizontal: 20,
        borderWidth: 1,
        borderColor: '#fca5a5',
        borderRadius: 16,
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fffafb',
        marginBottom: 10,
    },
    signOutIcon: {
        marginRight: 8,
    },
    signOutLabel: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: '#dc2626',
        fontWeight: '600',
    },
});
