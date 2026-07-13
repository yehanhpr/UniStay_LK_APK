import React, { useState, useRef, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Dimensions,
    ScrollView,
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import { Theme } from '../theme/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../services/supabase';

const { width } = Dimensions.get('window');

interface Message {
    id: string;
    sender: 'user' | 'ai';
    text: string;
    comparisonData?: {
        name: string;
        price: string;
        distance: string;
        features: string;
    }[];
}

const CHIPS_PROMPTS = [
    { label: '📊 Compare Prices', query: 'Compare prices of available boardings.' },
    { label: '📍 Cheapest near Campus', query: 'Which rooms are closest to University of Peradeniya?' },
    { label: '📶 Single rooms with WiFi', query: 'Show single rooms that have WiFi.' },
];

const AVAILABLE_PLACES = [
    {
        id: '1',
        name: 'Sunrise Student Residence',
        rating: '4.8',
        address: 'Peradeniya Road, Kandy',
        distance: '0.4 km',
        gender: 'Girls Only',
        roomType: 'Single Room',
        price: 'Rs. 8,500/month',
        features: ['WiFi', 'Parking', 'Security'],
        extraFeatureCount: 2,
        university: 'University of Peradeniya',
    },
    {
        id: '2',
        name: 'Green Valley Boys Hostel',
        rating: '4.5',
        address: 'Gatambe, Kandy',
        distance: '0.9 km',
        gender: 'Boys Only',
        roomType: 'Shared Room',
        price: 'Rs. 6,500/month',
        features: ['WiFi', 'Security', 'Hot Water'],
        extraFeatureCount: 1,
        university: 'University of Peradeniya',
    },
    {
        id: '3',
        name: 'Scholars Inn',
        rating: '4.9',
        address: 'Ampitiya, Kandy',
        distance: '1.2 km',
        gender: 'Mixed',
        roomType: 'Single Room',
        price: 'Rs. 9,200/month',
        features: ['WiFi', 'Parking', 'Security'],
        extraFeatureCount: 3,
        university: 'University of Peradeniya',
    },
    {
        id: '4',
        name: 'Nelum Mahal Ladies Boarding',
        rating: '4.7',
        address: 'Dharmaraja Road, Kandy',
        distance: '2.0 km',
        gender: 'Girls Only',
        roomType: 'Shared Room',
        price: 'Rs. 8,000/month',
        features: ['WiFi', 'Security', 'Hot Water'],
        extraFeatureCount: 2,
        university: 'University of Peradeniya',
    },
];

// Local NLP Rules / Intent Solver acting as chatbot intelligence model training
const queryChatbot = (queryText: string, placesList: any[]) => {
    const query = queryText.toLowerCase().trim();

    // 1. Greetings: Hello, Hi, Hey, Yo
    if (query === 'hi' || query === 'hello' || query === 'hey' || query.includes('hello') || query.includes('hey assistant') || query.includes('good morning') || query.includes('good afternoon') || query === 'yo') {
        return {
            replyText: "Hello there! 😊 I'm your UniStay AI Assistant. How can I help you find the perfect boarding accommodation near Kandy and Peradeniya today?\n\nYou can ask me:\n• \"Show me boarding places near campus\"\n• \"Which room is single room with wifi?\"\n• \"Do you have girls only boarding under 8500?\"\n• \"Compare prices of boardings\""
        };
    }

    let filtered = [...placesList];
    const appliedFilters: string[] = [];

    // Geographical location filter: Colombo, Hambantota, Moratuwa, Kelaniya etc.
    const locationKeywords = [
        { key: 'colombo', label: 'Colombo' },
        { key: 'colombe', label: 'Colombo' },
        { key: 'hambanthota', label: 'Hambantota' },
        { key: 'hambantota', label: 'Hambantota' },
        { key: 'moratuwa', label: 'Moratuwa' },
        { key: 'kelaniya', label: 'Kelaniya' },
        { key: 'jaffna', label: 'Jaffna' },
        { key: 'ruhuna', label: 'Ruhuna' },
        { key: 'matara', label: 'Matara' },
        { key: 'nugegoda', label: 'Jayewardenepura' },
        { key: 'jayewardenepura', label: 'Jayewardenepura' },
        { key: 'sjp', label: 'Sri Jayewardenepura' },
    ];

    const matchedLocation = locationKeywords.find(loc => query.includes(loc.key));

    if (matchedLocation) {
        filtered = filtered.filter(p =>
            p.address.toLowerCase().includes(matchedLocation.key) ||
            p.university.toLowerCase().includes(matchedLocation.key)
        );

        if (filtered.length === 0) {
            return {
                replyText: `No results found for boarding places near "${matchedLocation.label}". 

Currently, UniStay only offers verified boarding places near the **University of Peradeniya (Kandy)**.`,
                comparisonData: undefined
            };
        }
    }

    // Helper: Parse prices from string (e.g. "Rs. 8,500/month" -> 8500)
    const getNumericPrice = (pStr: string): number => {
        const cleaned = pStr.replace(/[^0-9]/g, '');
        return parseInt(cleaned, 10) || 0;
    };

    // Helper: Parse distance (e.g. "0.4 km" -> 0.4)
    const getNumericDistance = (dStr: string): number => {
        const cleaned = dStr.replace(/[^\d.]/g, '');
        return parseFloat(cleaned) || 0.0;
    };

    // 2. Gender filtering
    const isGirls = query.includes('girl') || query.includes('female') || query.includes('lady') || query.includes('ladies') || query.includes('women');
    const isBoys = query.includes('boy') || query.includes('male') || query.includes('gentlemen') || query.includes('gentleman');
    const isMixed = query.includes('mixed') || query.includes('co-ed') || query.includes('coed');

    if (isGirls) {
        filtered = filtered.filter(p => p.gender === 'Girls Only');
        appliedFilters.push("Girls Only");
    } else if (isBoys) {
        filtered = filtered.filter(p => p.gender === 'Boys Only');
        appliedFilters.push("Boys Only");
    } else if (isMixed) {
        filtered = filtered.filter(p => p.gender === 'Mixed');
        appliedFilters.push("Mixed / Co-ed");
    }

    // 3. Room Type filtering
    const isSingle = query.includes('single') || query.includes('private') || query.includes('individual');
    const isShared = query.includes('share') || query.includes('sharing') || query.includes('double') || query.includes('roommate');

    if (isSingle) {
        filtered = filtered.filter(p => p.roomType === 'Single Room');
        appliedFilters.push("Single Room");
    } else if (isShared) {
        filtered = filtered.filter(p => p.roomType === 'Shared Room');
        appliedFilters.push("Shared Room");
    }

    // 4. Amenities filtering
    const needsWiFi = query.includes('wifi') || query.includes('wi-fi') || query.includes('internet');
    const needsParking = query.includes('park') || query.includes('vehicle') || query.includes('car') || query.includes('bike');
    const needsSecurity = query.includes('sec') || query.includes('safe') || query.includes('guard') || query.includes('cctv');
    const needsHotWater = query.includes('hot water') || query.includes('geyser') || query.includes('shower');

    if (needsWiFi) {
        filtered = filtered.filter(p => p.features.some((f: string) => f.toLowerCase().includes('wifi')));
        appliedFilters.push("WiFi");
    }
    if (needsParking) {
        filtered = filtered.filter(p => p.features.some((f: string) => f.toLowerCase().includes('park')));
        appliedFilters.push("Parking");
    }
    if (needsSecurity) {
        filtered = filtered.filter(p => p.features.some((f: string) => f.toLowerCase().includes('sec')));
        appliedFilters.push("Security");
    }
    if (needsHotWater) {
        filtered = filtered.filter(p => p.features.some((f: string) => f.toLowerCase().includes('hot water')));
        appliedFilters.push("Hot Water");
    }

    // 5. Budget filter ("under 8000")
    const numberMatches = query.match(/\b\d{4,6}\b/g);
    const isUnder = query.includes('under') || query.includes('below') || query.includes('less than') || query.includes('max') || query.includes('<') || query.includes('budget') || query.includes('cheap');

    if (numberMatches && isUnder) {
        const val = parseInt(numberMatches[0], 10);
        filtered = filtered.filter(p => getNumericPrice(p.price) <= val);
        appliedFilters.push(`Rent <= Rs. ${val.toLocaleString()}`);
    }

    // 6. Name matching
    const placesMentioned: any[] = [];
    placesList.forEach(p => {
        if (query.includes(p.name.toLowerCase())) {
            placesMentioned.push(p);
        }
    });

    if (placesMentioned.length === 0) {
        if (query.includes('sunrise')) {
            const match = placesList.find(p => p.name.toLowerCase().includes('sunrise'));
            if (match) placesMentioned.push(match);
        }
        if (query.includes('scholars')) {
            const match = placesList.find(p => p.name.toLowerCase().includes('scholars'));
            if (match) placesMentioned.push(match);
        }
        if (query.includes('green valley') || query.includes('boys hostel')) {
            const match = placesList.find(p => p.name.toLowerCase().includes('green valley'));
            if (match) placesMentioned.push(match);
        }
        if (query.includes('nelum mahal') || query.includes('ladies boarding')) {
            const match = placesList.find(p => p.name.toLowerCase().includes('nelum mahal'));
            if (match) placesMentioned.push(match);
        }
    }

    if (placesMentioned.length > 0) {
        filtered = placesMentioned;
    }

    // 7. Proximity or Cheapest Sort
    const isCheapest = query.includes('cheap') || query.includes('lowest') || query.includes('affordable') || query.includes('low price');
    const isClosest = query.includes('close') || query.includes('near') || query.includes('proximity') || query.includes('shortest') || query.includes('distance') || query.includes('boarding place') || query.includes('boarding');

    if (isCheapest) {
        filtered.sort((a, b) => getNumericPrice(a.price) - getNumericPrice(b.price));
    } else if (isClosest) {
        filtered.sort((a, b) => getNumericDistance(a.distance) - getNumericDistance(b.distance));
    }

    // Formulate result
    if (filtered.length === 0) {
        let errText = "I couldn't find boardings matching those criteria.";
        if (appliedFilters.length > 0) {
            errText += ` (Filtered by: ${appliedFilters.join(' + ')})`;
        }
        errText += "\n\nHere is a list of all places in Kandy on UniStay:";

        return {
            replyText: errText,
            comparisonData: placesList.map(p => ({
                name: p.name,
                price: p.price.replace('/month', '/mo'),
                distance: p.distance + ` (${p.address.split(',').shift()})`,
                features: `${p.roomType || 'Shared'} · ${p.features.join(' · ')}`
            }))
        };
    }

    // Map rows for the comparison component
    const comparisonData = filtered.map(p => ({
        name: p.name,
        price: p.price.replace('/month', '/mo'),
        distance: p.distance + ` (${p.address.split(',').shift()})`,
        features: `${p.roomType || 'Shared'} · ${p.features.join(' · ')}`
    }));

    let replyText = "";
    if (placesMentioned.length > 0) {
        if (placesMentioned.length === 1) {
            const p = placesMentioned[0];
            replyText = `Here are the details for **${p.name}**:\n\n` +
                `• **Rent Charge:** ${p.price}\n` +
                `• **Location:** ${p.address} (${p.distance} from campus)\n` +
                `• **Gender Rules:** ${p.gender}\n` +
                `• **Layout:** ${p.roomType || 'Shared Room'}\n` +
                `• **Features:** ${p.features.join(', ')}\n` +
                `• **Rating:** ⭐ ${p.rating}/5.0\n\n` +
                `You can view and book ${p.name} directly via your UniStay app!`;
        } else {
            replyText = `Here is a side-by-side comparison of the properties matching your request:`;
        }
    } else {
        const filtersStr = appliedFilters.length > 0 ? ` matching your filters (${appliedFilters.join(', ')})` : '';
        const sortStr = isCheapest ? ", sorted by lowest price" : isClosest ? ", sorted by closest proximity to university" : "";
        replyText = `I found **${filtered.length}** boarding place${filtered.length > 1 ? 's' : ''}${filtersStr}${sortStr}:`;
    }

    return {
        replyText,
        comparisonData
    };
};

interface StudentAIScreenProps {
    isDarkMode?: boolean;
}

export default function StudentAIScreen({ isDarkMode = false }: StudentAIScreenProps) {
    const [places, setPlaces] = useState<any[]>(AVAILABLE_PLACES);
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            sender: 'ai',
            text: 'Hello! I am your UniStay AI Assistant. Ask me to compare prices, locate boarding places near campus, or search for specific amenities like WiFi.',
        },
    ]);
    const [inputText, setInputText] = useState('');
    const [loading, setLoading] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    useEffect(() => {
        const fetchRealPlaces = async () => {
            try {
                const { data: listingsData, error } = await supabase
                    .from('listings')
                    .select('*')
                    .eq('status', 'active');

                if (error) throw error;
                if (listingsData && listingsData.length > 0) {
                    const formatted = listingsData.map((item: any) => ({
                        id: item.id,
                        name: item.name,
                        rating: (item.rating || 5.0).toString(),
                        address: item.address,
                        distance: '0.5 km',
                        gender: item.category === 'boys' ? 'Boys Only' : item.category === 'girls' ? 'Girls Only' : 'Mixed',
                        roomType: item.room_type === 'single' ? 'Single Room' : 'Shared Room',
                        price: `Rs. ${item.price.toLocaleString()}/month`,
                        features: item.photos && item.photos.length > 0 ? ['WiFi', 'Verified'] : ['WiFi'],
                        extraFeatureCount: item.available_count || 1,
                        university: 'University of Peradeniya',
                    }));
                    setPlaces(formatted);
                }
            } catch (err) {
                console.error('AI Screen failed to load real boardings:', err);
            }
        };
        fetchRealPlaces();
    }, []);

    const handleSend = (textToSend: string) => {
        if (!textToSend.trim()) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            sender: 'user',
            text: textToSend,
        };

        setMessages((prev) => [...prev, userMsg]);
        setInputText('');
        setLoading(true);

        // Query the local trained rules solver
        setTimeout(() => {
            const { replyText, comparisonData } = queryChatbot(textToSend, places);

            const aiResponse: Message = {
                id: (Date.now() + 1).toString(),
                sender: 'ai',
                text: replyText,
                comparisonData: comparisonData,
            };

            setMessages((prev) => [...prev, aiResponse]);
            setLoading(false);

            // Scroll to end
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }, 1000);
    };

    const renderMessage = ({ item }: { item: Message }) => {
        const isAI = item.sender === 'ai';
        return (
            <View style={[styles.bubbleWrapper, isAI ? styles.aiWrapper : styles.userWrapper]}>
                {isAI && (
                    <View style={styles.aiAvatar}>
                        <Ionicons name="logo-android" size={16} color="#ffffff" />
                    </View>
                )}

                <View style={{ flex: 1 }}>
                    <View style={[styles.bubble, isAI ? styles.aiBubble : styles.userBubble, isAI && isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2d2d2d' }]}>
                        <Text style={[styles.bubbleText, isAI ? styles.aiText : styles.userText, isAI && isDarkMode && { color: '#ffffff' }]}>
                            {item.text}
                        </Text>
                    </View>

                    {item.comparisonData && (
                        <View style={[styles.comparisonTable, isDarkMode && { backgroundColor: '#1e1e1e', borderColor: '#2d2d2d' }]}>
                            <View style={[styles.tableHeader, isDarkMode && { borderBottomColor: '#2d2d2d' }]}>
                                <Text style={[styles.thName, isDarkMode && { color: '#ffffff' }]}>Boarding</Text>
                                <Text style={[styles.thPrice, isDarkMode && { color: '#ffffff' }]}>Price</Text>
                                <Text style={[styles.thFeature, isDarkMode && { color: '#ffffff' }]}>Details</Text>
                            </View>
                            {item.comparisonData.map((row, idx) => (
                                <View key={idx} style={[styles.tableRow, isDarkMode && { borderBottomColor: '#2d2d2d' }]}>
                                    <View style={styles.tdNameCol}>
                                        <Text style={[styles.tdName, isDarkMode && { color: '#ffffff' }]} numberOfLines={1}>{row.name}</Text>
                                        <Text style={[styles.tdDist, isDarkMode && { color: '#888888' }]}>{row.distance}</Text>
                                    </View>
                                    <Text style={styles.tdPrice}>{row.price}</Text>
                                    <Text style={[styles.tdFeat, isDarkMode && { color: '#888888' }]} numberOfLines={1}>{row.features}</Text>
                                </View>
                            ))}
                        </View>
                    )}
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={[styles.container, isDarkMode && { backgroundColor: '#121212' }]} edges={['bottom']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={[styles.container, isDarkMode && { backgroundColor: '#121212' }]}
            >
                {/* Header */}
                <View style={[styles.header, isDarkMode && { backgroundColor: '#1a1a1a', borderBottomColor: '#2b2b2b' }]}>
                    <View style={styles.headerTitleRow}>
                        <View style={styles.assistantIcon}>
                            <Ionicons name="chatbubble-ellipses" size={20} color="#ffffff" />
                        </View>
                        <View>
                            <Text style={[styles.headerTitle, isDarkMode && { color: '#ffffff' }]}>UniStay AI Assistant</Text>
                            <Text style={styles.headerSubtitle}>Online · Ready to Help</Text>
                        </View>
                    </View>
                </View>

                {/* Conversation viewport */}
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={(item) => item.id}
                    renderItem={renderMessage}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                    ListFooterComponent={
                        loading ? (
                            <View style={styles.typingContainer}>
                                <ActivityIndicator color={Theme.colors.primary} size="small" />
                                <Text style={[styles.typingText, isDarkMode && { color: '#888888' }]}>UniStay Agent is analyzing...</Text>
                            </View>
                        ) : null
                    }
                />

                {/* Prompts chips row */}
                <View style={[styles.chipsContainer, isDarkMode && { backgroundColor: '#1a1a1a', borderTopColor: '#2b2b2b' }]}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollChips}>
                        {CHIPS_PROMPTS.map((chip, idx) => (
                            <TouchableOpacity
                                key={idx}
                                style={[styles.chipButton, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#3d3d3d' }]}
                                onPress={() => handleSend(chip.query)}
                            >
                                <Text style={[styles.chipText, isDarkMode && { color: '#ffffff' }]}>{chip.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Input row */}
                <View style={[styles.inputRow, isDarkMode && { backgroundColor: '#1a1a1a', borderTopColor: '#2b2b2b' }]}>
                    <TextInput
                        style={[styles.chatInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#3d3d3d', color: '#ffffff' }]}
                        placeholder="Ask me: 'compare Peradeniya boardings'..."
                        placeholderTextColor={Theme.colors.textPlaceholder}
                        value={inputText}
                        onChangeText={setInputText}
                        onSubmitEditing={() => handleSend(inputText)}
                    />
                    <TouchableOpacity
                        style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
                        onPress={() => handleSend(inputText)}
                        disabled={!inputText.trim()}
                    >
                        <Ionicons name="send" size={18} color="#ffffff" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8faf9',
    },
    header: {
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: Theme.colors.borderLight,
        paddingHorizontal: 20,
        paddingVertical: 14,
    },
    headerTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    assistantIcon: {
        width: 38,
        height: 38,
        borderRadius: 12,
        backgroundColor: Theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    headerTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 15,
        color: Theme.colors.textDark,
        fontWeight: '700',
    },
    headerSubtitle: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: '#10b981',
        fontWeight: '500',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 20,
    },
    bubbleWrapper: {
        flexDirection: 'row',
        marginBottom: 16,
        width: '100%',
    },
    aiWrapper: {
        alignItems: 'flex-start',
    },
    userWrapper: {
        justifyContent: 'flex-end',
    },
    aiAvatar: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: Theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
        marginTop: 4,
    },
    bubble: {
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 11,
        maxWidth: width * 0.75,
    },
    aiBubble: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 4,
        borderWidth: 1,
        borderColor: '#e8edf0',
    },
    userBubble: {
        backgroundColor: Theme.colors.primary,
        borderTopRightRadius: 4,
        alignSelf: 'flex-end',
    },
    bubbleText: {
        fontFamily: Theme.fonts.body,
        fontSize: 14,
        lineHeight: 20,
    },
    aiText: {
        color: Theme.colors.textDark,
    },
    userText: {
        color: '#ffffff',
    },
    typingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingLeft: 42,
        marginVertical: 10,
    },
    typingText: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textMuted,
        marginLeft: 10,
    },
    chipsContainer: {
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: '#f1f5f2',
        paddingVertical: 10,
    },
    scrollChips: {
        paddingHorizontal: 16,
    },
    chipButton: {
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 8,
        marginRight: 8,
        backgroundColor: '#f8faf9',
    },
    chipText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderTopColor: '#f1f5f2',
    },
    chatInput: {
        flex: 1,
        height: 48,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        paddingHorizontal: 16,
        fontFamily: Theme.fonts.body,
        fontSize: 14,
        backgroundColor: '#f8faf9',
        color: Theme.colors.textDark,
    },
    sendButton: {
        backgroundColor: Theme.colors.primary,
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: 10,
    },
    sendButtonDisabled: {
        backgroundColor: '#9ca3af',
    },
    comparisonTable: {
        marginTop: 10,
        backgroundColor: '#fbfdfc',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e8edf0',
        padding: 10,
        minWidth: width * 0.72,
    },
    tableHeader: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#eef2f0',
        paddingBottom: 6,
        marginBottom: 6,
    },
    thName: {
        flex: 2,
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        color: Theme.colors.textDark,
        fontWeight: '700',
    },
    thPrice: {
        flex: 1,
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        color: Theme.colors.textDark,
        fontWeight: '700',
        textAlign: 'right',
    },
    thFeature: {
        flex: 1.5,
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 11,
        color: Theme.colors.textDark,
        fontWeight: '700',
        textAlign: 'right',
    },
    tableRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f8faf9',
    },
    tdNameCol: {
        flex: 2,
    },
    tdName: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 12,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    tdDist: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
    },
    tdPrice: {
        flex: 1,
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 12,
        color: Theme.colors.primary,
        fontWeight: '700',
        textAlign: 'right',
    },
    tdFeat: {
        flex: 1.5,
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
        textAlign: 'right',
    },
});
