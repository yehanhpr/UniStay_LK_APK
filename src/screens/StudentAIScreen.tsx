import React, { useState, useRef } from 'react';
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

export default function StudentAIScreen() {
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

        // Simulate AI answering based on query terms
        setTimeout(() => {
            let replyText = "I'm searching my boarding database for you...";
            let compData: Message['comparisonData'] = undefined;

            const normalizedQuery = textToSend.toLowerCase();

            if (normalizedQuery.includes('compare') || normalizedQuery.includes('price') || normalizedQuery.includes('rate')) {
                replyText = 'Here is a price comparison of the boardings in Kandy listed on UniStay:';
                compData = [
                    { name: 'Green Valley Boys', price: 'Rs. 6,500/mo', distance: '0.9 km (Gatambe)', features: 'Shared · Hot Water' },
                    { name: 'Nelum Mahal Ladies', price: 'Rs. 8,000/mo', distance: '2.0 km (Dharmaraja Rd)', features: 'Shared · WiFi · Security' },
                    { name: 'Sunrise Student Res', price: 'Rs. 8,500/mo', distance: '0.4 km (Peradeniya Rd)', features: 'Single · WiFi · Parking' },
                    { name: 'Scholars Inn', price: 'Rs. 9,200/mo', distance: '1.2 km (Ampitiya)', features: 'Single · Fully Furnished' },
                ];
            } else if (normalizedQuery.includes('camp') || normalizedQuery.includes('close') || normalizedQuery.includes('near') || normalizedQuery.includes('peradeniya')) {
                replyText = 'The nearest boarding places to the University of Peradeniya (Kandy) are:';
                compData = [
                    { name: 'Sunrise Student Res', price: 'Rs. 8,500/mo', distance: '0.4 km away', features: 'Girls Only · SingleRoom' },
                    { name: 'Green Valley Boys', price: 'Rs. 6,500/mo', distance: '0.9 km away', features: 'Boys Only · SharedRoom' },
                    { name: 'Scholars Inn', price: 'Rs. 9,200/mo', distance: '1.2 km away', features: 'Mixed · SingleRoom' },
                ];
            } else if (normalizedQuery.includes('wifi') || normalizedQuery.includes('single')) {
                replyText = 'I found the following Single Rooms offering WiFi internet access:';
                compData = [
                    { name: 'Sunrise Student Res', price: 'Rs. 8,500/mo', distance: '0.4 km', features: 'Girls Only · WiFi · Security' },
                    { name: 'Scholars Inn', price: 'Rs. 9,200/mo', distance: '1.2 km', features: 'Mixed · WiFi · Gym' },
                ];
            } else {
                replyText = "I found 4 available boardings in Kandy. Sunrise Student Residence is a top choice (0.4 km from campus, Rs. 8,500/mo) followed by Green Valley Boys Hostel (Rs. 6,500/mo). Would you like to compare their amenities?";
            }

            const aiResponse: Message = {
                id: (Date.now() + 1).toString(),
                sender: 'ai',
                text: replyText,
                comparisonData: compData,
            };

            setMessages((prev) => [...prev, aiResponse]);
            setLoading(false);

            // Scroll to end
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }, 1200);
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
                    <View style={[styles.bubble, isAI ? styles.aiBubble : styles.userBubble]}>
                        <Text style={[styles.bubbleText, isAI ? styles.aiText : styles.userText]}>
                            {item.text}
                        </Text>
                    </View>

                    {item.comparisonData && (
                        <View style={styles.comparisonTable}>
                            <View style={styles.tableHeader}>
                                <Text style={styles.thName}>Boarding</Text>
                                <Text style={styles.thPrice}>Price</Text>
                                <Text style={styles.thFeature}>Details</Text>
                            </View>
                            {item.comparisonData.map((row, idx) => (
                                <View key={idx} style={styles.tableRow}>
                                    <View style={styles.tdNameCol}>
                                        <Text style={styles.tdName} numberOfLines={1}>{row.name}</Text>
                                        <Text style={styles.tdDist}>{row.distance}</Text>
                                    </View>
                                    <Text style={styles.tdPrice}>{row.price}</Text>
                                    <Text style={styles.tdFeat} numberOfLines={1}>{row.features}</Text>
                                </View>
                            ))}
                        </View>
                    )}
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.container}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerTitleRow}>
                        <View style={styles.assistantIcon}>
                            <Ionicons name="chatbubble-ellipses" size={20} color="#ffffff" />
                        </View>
                        <View>
                            <Text style={styles.headerTitle}>UniStay AI Assistant</Text>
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
                                <Text style={styles.typingText}>UniStay Agent is analyzing...</Text>
                            </View>
                        ) : null
                    }
                />

                {/* Prompts chips row */}
                <View style={styles.chipsContainer}>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollChips}>
                        {CHIPS_PROMPTS.map((chip, idx) => (
                            <TouchableOpacity
                                key={idx}
                                style={styles.chipButton}
                                onPress={() => handleSend(chip.query)}
                            >
                                <Text style={styles.chipText}>{chip.label}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                {/* Input row */}
                <View style={styles.inputRow}>
                    <TextInput
                        style={styles.chatInput}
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
