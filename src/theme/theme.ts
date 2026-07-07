export const Theme = {
    colors: {
        primary: '#156a37', // Brand Forest Green (rich primary button and icon background color)
        primaryLight: '#edf7ed', // Very light green for icon backgrounds
        backgroundSplash: '#000000', // Black splash screen
        backgroundLight: '#ffffff', // Card/Page background
        textDark: '#0b1c13', // Deep dark forest-green/black for headings
        textMuted: '#5d6b63', // Muted dark-grey for descriptions
        textWhite: '#ffffff',
        textPlaceholder: '#9ca3af',
        borderLight: '#e0e7e1', // Light frame border
        dotActive: '#156a37',
        dotInactive: '#d0ddd4',
        buttonOutline: '#e0e7e1',
    },
    fonts: {
        heading: 'PlayfairDisplay_700Bold',
        body: 'Inter_400Regular',
        bodyMedium: 'Inter_500Medium',
        bodyBold: 'Inter_700Bold',
        fallbackSerif: 'Georgia',
        fallbackSans: 'System',
    },
};
export type AppTheme = typeof Theme;
