import React, { useState, useRef } from 'react';
import {
    StyleSheet,
    View,
    Text,
    Dimensions,
    FlatList,
    TouchableOpacity,
    NativeSyntheticEvent,
    NativeScrollEvent,
    Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Theme } from '../theme/theme';

const { width, height } = Dimensions.get('window');

interface Slide {
    id: string;
    title: string;
    description: string;
    iconName: string;
    iconType: 'ionicons' | 'feather' | 'material';
    imageSource: any;
}

const slides: Slide[] = [
    {
        id: '1',
        title: 'Find Your Ideal Room',
        description: 'Search hundreds of verified boarding places near your university – filtered by type, price, and amenities.',
        iconName: 'search-outline',
        iconType: 'ionicons',
        imageSource: require('../../assets/onboarding_room.png'),
    },
    {
        id: '2',
        title: 'Connect Instantly',
        description: 'Chat directly with owners, schedule viewings, and secure your room – all from your phone.',
        iconName: 'message-square',
        iconType: 'feather',
        imageSource: require('../../assets/onboarding_connect.png'),
    },
    {
        id: '3',
        title: 'AI Powered Search',
        description: 'Our smart AI assistant helps you find the perfect match by chatting naturally – no complicated filters needed.',
        iconName: 'robot-outline',
        iconType: 'material',
        imageSource: require('../../assets/onboarding_ai.png'),
    },
];
interface OnboardingScreenProps {
    onComplete: () => void;
}

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef<FlatList<Slide>>(null);

    const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
        const scrollOffset = event.nativeEvent.contentOffset.x;
        const index = Math.round(scrollOffset / width);
        setCurrentIndex(index);
    };

    const handleNext = () => {
        if (currentIndex < slides.length - 1) {
            flatListRef.current?.scrollToIndex({
                index: currentIndex + 1,
                animated: true,
            });
        } else {
            onComplete();
        }
    };

    const handleSkip = () => {
        onComplete();
    };

    const renderIcon = (slide: Slide) => {
        switch (slide.iconType) {
            case 'ionicons':
                return <Ionicons name={slide.iconName as any} size={28} color={Theme.colors.primary} />;
            case 'feather':
                return <Feather name={slide.iconName as any} size={26} color={Theme.colors.primary} />;
            case 'material':
                return <MaterialCommunityIcons name={slide.iconName as any} size={28} color={Theme.colors.primary} />;
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Slider list */}
            <FlatList
                ref={flatListRef}
                data={slides}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={handleScroll}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.slideContainer}>
                        {/* Upper illustration area */}
                        <View style={styles.mediaContainer}>
                            <Image source={item.imageSource} style={styles.illustrationImage} resizeMode="cover" />
                        </View>

                        {/* Pagination Line Indicators nested inside the UI card structure */}
                        <View style={styles.indicatorsWrapper}>
                            {slides.map((_, index) => (
                                <View
                                    key={index}
                                    style={[
                                        styles.indicatorDot,
                                        index === currentIndex ? styles.indicatorActive : styles.indicatorInactive,
                                    ]}
                                />
                            ))}
                        </View>

                        {/* Content card area */}
                        <View style={styles.cardContainer}>
                            {/* Icon Container */}
                            <View style={styles.pageIconContainer}>
                                {renderIcon(item)}
                            </View>

                            {/* Title text */}
                            <Text style={styles.slideTitle}>{item.title}</Text>

                            {/* Description text */}
                            <Text style={styles.slideDescription}>{item.description}</Text>
                        </View>
                    </View>
                )}
            />

            {/* Primary bottom control actions */}
            <View style={styles.bottomControls}>
                {currentIndex === slides.length - 1 ? (
                    /* Final slide: Full-width button */
                    <TouchableOpacity style={styles.getStartedButton} onPress={handleNext}>
                        <Text style={styles.getStartedText}>Get Started</Text>
                    </TouchableOpacity>
                ) : (
                    /* Slider page: Row with Skip & Next buttons */
                    <View style={styles.actionButtonRow}>
                        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
                            <Text style={styles.skipText}>Skip</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
                            <Text style={styles.nextText}>Next</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#ffffff',
    },
    slideContainer: {
        width: width,
        flex: 1,
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
    },
    mediaContainer: {
        flex: 1.1,
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    illustrationImage: {
        width: width,
        height: '100%',
        alignSelf: 'center',
    },
    // Card Container Styles
    cardContainer: {
        flex: 0.9,
        width: width * 0.9,
        alignItems: 'center',
        paddingHorizontal: 20,
        justifyContent: 'flex-start',
    },
    pageIconContainer: {
        width: 58,
        height: 58,
        borderRadius: 16,
        backgroundColor: Theme.colors.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    slideTitle: {
        fontFamily: Theme.fonts.fallbackSerif,
        fontSize: 26,
        fontWeight: 'bold',
        color: Theme.colors.textDark,
        textAlign: 'center',
        marginBottom: 12,
    },
    slideDescription: {
        fontFamily: Theme.fonts.fallbackSans,
        fontSize: 14,
        color: Theme.colors.textMuted,
        textAlign: 'center',
        lineHeight: 22,
    },
    // Indicator dot navigation bar
    indicatorsWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 15,
    },
    indicatorDot: {
        height: 5,
        borderRadius: 2.5,
        marginHorizontal: 3.5,
    },
    indicatorActive: {
        width: 22,
        backgroundColor: Theme.colors.dotActive,
    },
    indicatorInactive: {
        width: 5,
        backgroundColor: Theme.colors.dotInactive,
    },
    // Bottom button bar actions
    bottomControls: {
        width: '100%',
        paddingHorizontal: width * 0.08,
        paddingBottom: height * 0.04,
    },
    actionButtonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
    },
    skipButton: {
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Theme.colors.buttonOutline,
        width: '46%',
        alignItems: 'center',
    },
    skipText: {
        fontFamily: Theme.fonts.fallbackSans,
        fontSize: 14,
        fontWeight: '600',
        color: Theme.colors.textMuted,
    },
    nextButton: {
        backgroundColor: Theme.colors.primary,
        paddingVertical: 15,
        paddingHorizontal: 30,
        borderRadius: 12,
        width: '46%',
        alignItems: 'center',
        shadowColor: Theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 3,
    },
    nextText: {
        fontFamily: Theme.fonts.fallbackSans,
        fontSize: 14,
        fontWeight: '600',
        color: Theme.colors.textWhite,
    },
    getStartedButton: {
        backgroundColor: Theme.colors.primary,
        paddingVertical: 16,
        borderRadius: 12,
        width: '100%',
        alignItems: 'center',
        shadowColor: Theme.colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 3,
    },
    getStartedText: {
        fontFamily: Theme.fonts.fallbackSans,
        fontSize: 14,
        fontWeight: '600',
        color: Theme.colors.textWhite,
    },
});
