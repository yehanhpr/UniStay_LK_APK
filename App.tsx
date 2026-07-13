import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ActivityIndicator, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts, PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { Inter_400Regular, Inter_500Medium, Inter_700Bold } from '@expo-google-fonts/inter';
import SplashScreen from './src/screens/SplashScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import LoginScreen from './src/screens/LoginScreen';
import StudentSignUpScreen from './src/screens/StudentSignUpScreen';
import OwnerSignUpScreen from './src/screens/OwnerSignUpScreen';
import StudentDashboard from './src/screens/StudentDashboard';
import OwnerDashboard from './src/screens/OwnerDashboard';
import AdminDashboard from './src/screens/AdminDashboard';
import AdminLoginScreen from './src/screens/AdminLoginScreen';
import { supabase } from './src/services/supabase';

type ScreenState =
    | 'splash'
    | 'onboarding'
    | 'login'
    | 'student_signup'
    | 'owner_signup'
    | 'student_dashboard'
    | 'owner_dashboard'
    | 'admin_login'
    | 'admin_dashboard';

export default function App() {
    const [currentScreen, setCurrentScreen] = useState<ScreenState>('splash');
    const [nextScreen, setNextScreen] = useState<ScreenState>('onboarding');
    const [authLoading, setAuthLoading] = useState(true);
    const [session, setSession] = useState<any>(null);

    // Load custom expo-fonts
    const [fontsLoaded] = useFonts({
        PlayfairDisplay_700Bold,
        Inter_400Regular,
        Inter_500Medium,
        Inter_700Bold,
    });

    // Check session on startup and bind auth listener
    useEffect(() => {
        const checkSession = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession();
                setSession(session);
                if (session && session.user) {
                    // Check session recency (7 days)
                    const lastSignIn = session.user.last_sign_in_at ? new Date(session.user.last_sign_in_at) : null;
                    if (lastSignIn) {
                        const now = new Date();
                        const elapsedMs = now.getTime() - lastSignIn.getTime();
                        const elapsedDays = elapsedMs / (1000 * 60 * 60 * 24);
                        if (elapsedDays > 7) {
                            await supabase.auth.signOut();
                            setNextScreen('login');
                            return;
                        }
                    }

                    // Fetch user role from database
                    const { data: profile, error } = await supabase
                        .from('profiles')
                        .select('role')
                        .eq('id', session.user.id)
                        .single();

                    if (!error && profile) {
                        const role = profile.role;
                        if (role === 'student') {
                            setNextScreen('student_dashboard');
                        } else if (role === 'owner') {
                            setNextScreen('owner_dashboard');
                        } else if (role === 'admin') {
                            setNextScreen('admin_dashboard');
                        } else {
                            setNextScreen('login');
                        }
                    } else {
                        setNextScreen('login');
                    }
                }
            } catch (err) {
                console.log('Session lookup error:', err);
            } finally {
                setAuthLoading(false);
            }
        };

        checkSession();

        // Listen for Auth changes (Sign In / Out)
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            setSession(session);
            if (event === 'SIGNED_OUT') {
                setCurrentScreen('login');
            } else if (event === 'SIGNED_IN' && session) {
                // Fetch profiles role to route
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('role')
                    .eq('id', session.user.id)
                    .single();

                if (profile) {
                    const role = profile.role;
                    if (role === 'student') {
                        setCurrentScreen('student_dashboard');
                    } else if (role === 'owner') {
                        setCurrentScreen('owner_dashboard');
                    } else if (role === 'admin') {
                        setCurrentScreen('admin_dashboard');
                    }
                }
            }
        });

        return () => {
            subscription.unsubscribe();
        };
    }, []);

    const handleLoginSuccess = (role: 'student' | 'owner' | 'admin') => {
        if (role === 'student') {
            setCurrentScreen('student_dashboard');
        } else if (role === 'owner') {
            setCurrentScreen('owner_dashboard');
        } else {
            setCurrentScreen('admin_dashboard');
        }
    };

    if (!fontsLoaded || authLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#156a37" />
            </View>
        );
    }

    // Navigation routing switchboard
    switch (currentScreen) {
        case 'splash':
            return <SplashScreen onAnimationComplete={() => setCurrentScreen(nextScreen)} />;
        case 'onboarding':
            return <OnboardingScreen onComplete={() => setCurrentScreen('login')} />;
        case 'login':
            return (
                <LoginScreen
                    onNavigateToStudentSignUp={() => setCurrentScreen('student_signup')}
                    onNavigateToOwnerSignUp={() => setCurrentScreen('owner_signup')}
                    onNavigateToAdminPortal={() => setCurrentScreen('admin_login')}
                    onLoginSuccess={handleLoginSuccess}
                />
            );
        case 'student_signup':
            return (
                <StudentSignUpScreen
                    onBack={() => setCurrentScreen('login')}
                    onSignUpSuccess={() => setCurrentScreen('student_dashboard')}
                />
            );
        case 'owner_signup':
            return (
                <OwnerSignUpScreen
                    onBack={() => setCurrentScreen('login')}
                    onSignUpSuccess={() => setCurrentScreen('owner_dashboard')}
                />
            );
        case 'student_dashboard':
            return <StudentDashboard session={session} onLogout={() => setCurrentScreen('login')} />;
        case 'owner_dashboard':
            return <OwnerDashboard onLogout={() => setCurrentScreen('login')} />;
        case 'admin_login':
            return (
                <AdminLoginScreen
                    onBack={() => setCurrentScreen('login')}
                    onLoginSuccess={() => setCurrentScreen('admin_dashboard')}
                />
            );
        case 'admin_dashboard':
            return <AdminDashboard onLogout={() => setCurrentScreen('login')} />;
        default:
            return <SplashScreen onAnimationComplete={() => setCurrentScreen('onboarding')} />;
    }
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        backgroundColor: '#ffffff',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
