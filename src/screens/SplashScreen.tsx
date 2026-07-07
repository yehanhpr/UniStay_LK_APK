import React, { useEffect, useRef } from 'react';
import { StyleSheet, View, Text, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../theme/theme';

const { height } = Dimensions.get('window');

interface SplashScreenProps {
    onAnimationComplete?: () => void;
}

export default function SplashScreen({ onAnimationComplete }: SplashScreenProps) {
    // Animated values for the 3 loading dots
    const dot1 = useRef(new Animated.Value(0.3)).current;
    const dot2 = useRef(new Animated.Value(0.3)).current;
    const dot3 = useRef(new Animated.Value(0.3)).current;

    // App logo fade-in
    const logoOpacity = useRef(new Animated.Value(0)).current;
    const logoScale = useRef(new Animated.Value(0.9)).current;

    useEffect(() => {
        // Fade in Logo
        Animated.parallel([
            Animated.timing(logoOpacity, {
                toValue: 1,
                duration: 1000,
                useNativeDriver: true,
            }),
            Animated.spring(logoScale, {
                toValue: 1,
                friction: 6,
                useNativeDriver: true,
            }),
        ]).start();

        // Loop dots animation
        const animateDots = () => {
            Animated.loop(
                Animated.sequence([
                    // Dot 1 flashes
                    Animated.timing(dot1, { toValue: 1, duration: 250, useNativeDriver: true }),
                    Animated.timing(dot1, { toValue: 0.3, duration: 250, useNativeDriver: true }),
                    // Dot 2 flashes
                    Animated.timing(dot2, { toValue: 1, duration: 250, useNativeDriver: true }),
                    Animated.timing(dot2, { toValue: 0.3, duration: 250, useNativeDriver: true }),
                    // Dot 3 flashes
                    Animated.timing(dot3, { toValue: 1, duration: 250, useNativeDriver: true }),
                    Animated.timing(dot3, { toValue: 0.3, duration: 250, useNativeDriver: true }),
                ])
            ).start();
        };

        animateDots();

        // Auto-transition after 4 seconds
        const timer = setTimeout(() => {
            if (onAnimationComplete) {
                onAnimationComplete();
            }
        }, 4000);

        return () => clearTimeout(timer);
    }, []);

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.centerContent, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
                {/* Rounded Green App Icon */}
                <View style={styles.logoIconContainer}>
                    <Ionicons name="home-outline" size={48} color={Theme.colors.textWhite} />
                </View>

                {/* Brand Name */}
                <Text style={styles.brandTitle}>UniStay</Text>
                <Text style={styles.brandSubtitle}>SRI LANKA</Text>

                {/* Sliding / Pulsing Loading Dots */}
                <View style={styles.dotsContainer}>
                    <Animated.View style={[styles.dot, { opacity: dot1 }]} />
                    <Animated.View style={[styles.dot, { opacity: dot2 }]} />
                    <Animated.View style={[styles.dot, { opacity: dot3 }]} />
                </View>
            </Animated.View>

            {/* Footer Text */}
            <View style={styles.footerContainer}>
                <Text style={styles.footerText}>Trusted by 4,200+ university students</Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Theme.colors.backgroundSplash,
        justifyContent: 'center',
        alignItems: 'center',
    },
    centerContent: {
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    logoIconContainer: {
        width: 96,
        height: 96,
        backgroundColor: Theme.colors.primary,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        shadowColor: Theme.colors.primary,
        shadowOpacity: 0.4,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 8 },
        elevation: 8,
    },
    brandTitle: {
        fontFamily: Theme.fonts.fallbackSerif, // Fallback to system Georgia if custom font hasn't loaded yet
        fontSize: 42,
        fontWeight: 'bold',
        color: Theme.colors.textWhite,
        marginBottom: 4,
    },
    brandSubtitle: {
        fontFamily: Theme.fonts.fallbackSans,
        fontSize: 12,
        letterSpacing: 6,
        fontWeight: '600',
        color: '#8e9e95', // Subdued tint matching the design
        marginBottom: 35,
        paddingLeft: 6, // Compensate for letter spacing
    },
    dotsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ffffff',
        marginHorizontal: 5,
    },
    footerContainer: {
        position: 'absolute',
        bottom: height * 0.06,
        alignSelf: 'center',
    },
    footerText: {
        fontFamily: Theme.fonts.fallbackSans,
        fontSize: 13,
        color: '#555555', // dark grey on black backdrop
        textAlign: 'center',
    },
});
