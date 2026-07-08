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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Theme } from '../../theme/theme';

const { width } = Dimensions.get('window');

interface Inquiry {
    id: string;
    sender: string;
    university: string;
    property: string;
    message: string;
    time: string;
    status: 'new' | 'replied' | 'pending';
}

interface OwnerInquiriesTabProps {
    inquiries: Inquiry[];
    onUpdateInquiryStatus: (id: string, status: 'replied' | 'pending') => void;
    isDarkMode: boolean;
}

export default function OwnerInquiriesTab({
    inquiries,
    onUpdateInquiryStatus,
    isDarkMode,
}: OwnerInquiriesTabProps) {
    const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);
    const [chatVisible, setChatVisible] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [filterCategory, setFilterCategory] = useState<'all' | 'new' | 'replied' | 'pending'>('all');

    // Filter inquiries
    const filteredInquiries = inquiries.filter((inq) => {
        if (filterCategory === 'all') return true;
        return inq.status === filterCategory;
    });

    const handleOpenChat = (inquiry: Inquiry) => {
        setSelectedInquiry(inquiry);
        setReplyText('');
        setChatVisible(true);
    };

    const handleSendReply = () => {
        if (!replyText.trim()) {
            Alert.alert('Empty Reply', 'Please write a message before sending.');
            return;
        }

        if (selectedInquiry) {
            onUpdateInquiryStatus(selectedInquiry.id, 'replied');
            Alert.alert('Reply Sent', `Your message was sent to ${selectedInquiry.sender}!`);
        }

        setChatVisible(false);
    };

    return (
        <View style={[styles.container, isDarkMode && { backgroundColor: '#121212' }]}>
            {/* Header section */}
            <View style={[styles.header, isDarkMode && { backgroundColor: '#1a1a1a', borderBottomColor: '#2b2b2b' }]}>
                <Text style={[styles.tabTitle, isDarkMode && { color: '#ffffff' }]}>Inquiries</Text>
                <Text style={[styles.tabSubtitle, isDarkMode && { color: '#888888' }]}>
                    {inquiries.filter((i) => i.status === 'new').length} new messages
                </Text>
            </View>

            {/* Filter Badges Scroll */}
            <View style={[styles.filterRow, isDarkMode && { backgroundColor: '#1a1a1a', borderBottomColor: '#2b2b2b' }]}>
                {(['all', 'new', 'replied', 'pending'] as const).map((cat) => {
                    const count = cat === 'all' ? inquiries.length : inquiries.filter(i => i.status === cat).length;
                    const isActive = filterCategory === cat;

                    return (
                        <TouchableOpacity
                            key={cat}
                            style={[
                                styles.filterBadge,
                                isDarkMode && { backgroundColor: '#2d2d2d' },
                                isActive && styles.filterBadgeActive,
                                isActive && isDarkMode && { backgroundColor: Theme.colors.primary }
                            ]}
                            onPress={() => setFilterCategory(cat)}
                        >
                            <Text style={[
                                styles.filterText,
                                isDarkMode && { color: '#888888' },
                                isActive && styles.filterTextActive,
                                isActive && isDarkMode && { color: '#ffffff' }
                            ]}>
                                {cat.charAt(0).toUpperCase() + cat.slice(1)} ({count})
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Message Feed */}
            <ScrollView style={styles.scrollFeed} showsVerticalScrollIndicator={false}>
                {filteredInquiries.length === 0 ? (
                    <View style={[styles.emptyCard, isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' }]}>
                        <Ionicons name="chatbubbles-outline" size={48} color={Theme.colors.dotInactive} />
                        <Text style={[styles.emptyTitle, isDarkMode && { color: '#ffffff' }]}>No Inquiries Found</Text>
                        <Text style={[styles.emptyDesc, isDarkMode && { color: '#888888' }]}>
                            {filterCategory === 'all'
                                ? 'Students searching for boarding houses in your area will contact you here.'
                                : `You don't have any inquiries marked as "${filterCategory}".`}
                        </Text>
                    </View>
                ) : (
                    filteredInquiries.map((item) => {
                        const isNew = item.status === 'new';
                        const isReplied = item.status === 'replied';

                        return (
                            <TouchableOpacity
                                key={item.id}
                                style={[
                                    styles.card,
                                    isDarkMode && { backgroundColor: '#1a1a1a', borderColor: '#2b2b2b' },
                                    isNew && styles.cardNew,
                                    isNew && isDarkMode && { borderLeftColor: Theme.colors.primary }
                                ]}
                                onPress={() => handleOpenChat(item)}
                                activeOpacity={0.85}
                            >
                                <View style={styles.cardHeader}>
                                    <View style={styles.userAvatar}>
                                        <Text style={styles.avatarText}>{item.sender[0]}</Text>
                                    </View>
                                    <View style={styles.userMeta}>
                                        <Text style={[styles.userName, isDarkMode && { color: '#ffffff' }]}>{item.sender}</Text>
                                        <Text style={[styles.userSub, isDarkMode && { color: '#888888' }]}>{item.university}</Text>
                                    </View>
                                    <Text style={[styles.timeText, isDarkMode && { color: '#888888' }]}>{item.time}</Text>
                                </View>

                                <View style={[styles.bubble, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                                    <Text style={[styles.messageText, isDarkMode && { color: '#ffffff' }]} numberOfLines={2}>
                                        "{item.message}"
                                    </Text>
                                </View>

                                <View style={styles.cardFooter}>
                                    <View style={styles.propertyRow}>
                                        <Ionicons name="home-outline" size={12} color={Theme.colors.textMuted} />
                                        <Text style={[styles.propertyText, isDarkMode && { color: '#888888' }]}>{item.property}</Text>
                                    </View>

                                    {/* Action Status Badge */}
                                    <View
                                        style={[
                                            styles.statusBadge,
                                            isNew ? styles.badgeNew : isReplied ? styles.badgeReplied : styles.badgePending,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.statusBadgeText,
                                                isNew ? styles.textNew : isReplied ? styles.textReplied : styles.textPending,
                                            ]}
                                        >
                                            {item.status}
                                        </Text>
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    })
                )}
                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Chat Reply Modal Dialog */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={chatVisible}
                onRequestClose={() => setChatVisible(false)}
            >
                <View style={[styles.modalOverlay, isDarkMode && { backgroundColor: 'rgba(0,0,0,0.6)' }]}>
                    <View style={[styles.chatContent, isDarkMode && { backgroundColor: '#1e1e1e' }]}>
                        <View style={[styles.modalHeader, isDarkMode && { borderBottomColor: '#2b2b2b' }]}>
                            <View style={styles.modalHeaderUser}>
                                <View style={styles.userAvatar}>
                                    <Text style={styles.avatarText}>
                                        {selectedInquiry ? selectedInquiry.sender[0] : ''}
                                    </Text>
                                </View>
                                <View>
                                    <Text style={[styles.modalHeaderTitle, isDarkMode && { color: '#ffffff' }]}>
                                        {selectedInquiry ? selectedInquiry.sender : ''}
                                    </Text>
                                    <Text style={[styles.modalHeaderSub, isDarkMode && { color: '#888888' }]}>
                                        {selectedInquiry ? selectedInquiry.university : ''}
                                    </Text>
                                </View>
                            </View>
                            <TouchableOpacity onPress={() => setChatVisible(false)}>
                                <Ionicons name="close" size={24} color={isDarkMode ? '#ffffff' : Theme.colors.textDark} />
                            </TouchableOpacity>
                        </View>

                        {selectedInquiry && (
                            <ScrollView style={styles.chatScroller} contentContainerStyle={{ paddingVertical: 10 }}>
                                <View style={[styles.propertyContextBox, isDarkMode && { backgroundColor: '#173623' }]}>
                                    <Ionicons name="home" size={14} color={Theme.colors.primary} />
                                    <Text style={[styles.propertyContextLabel, isDarkMode && { color: '#ffffff' }]}>
                                        Inquiry about: <Text style={{ fontWeight: 'bold' }}>{selectedInquiry.property}</Text>
                                    </Text>
                                </View>

                                {/* Student Request Message bubble */}
                                <View style={styles.incomingBubble}>
                                    <Text style={styles.chatTime}>{selectedInquiry.time}</Text>
                                    <View style={[styles.incomingBubbleContent, isDarkMode && { backgroundColor: '#2d2d2d' }]}>
                                        <Text style={[styles.incomingChatText, isDarkMode && { color: '#ffffff' }]}>{selectedInquiry.message}</Text>
                                    </View>
                                </View>

                                {/* Existing Replied indicator */}
                                {selectedInquiry.status === 'replied' && (
                                    <View style={styles.outgoingBubble}>
                                        <Text style={[styles.chatTime, { textAlign: 'right' }]}>Just now</Text>
                                        <View style={styles.outgoingBubbleContent}>
                                            <Text style={styles.outgoingChatText}>
                                                Thank you for your interest! Yes, the room is available. Let's arrange a viewing!
                                            </Text>
                                        </View>
                                    </View>
                                )}
                            </ScrollView>
                        )}

                        <View style={[styles.chatFooter, isDarkMode && { backgroundColor: '#1a1a1a', borderTopColor: '#2b2b2b' }]}>
                            <TextInput
                                style={[styles.chatInput, isDarkMode && { backgroundColor: '#2d2d2d', borderColor: '#444444', color: '#ffffff' }]}
                                placeholder="Type your reply here..."
                                placeholderTextColor={isDarkMode ? '#666666' : Theme.colors.textPlaceholder}
                                value={replyText}
                                onChangeText={setReplyText}
                                multiline
                            />
                            <TouchableOpacity style={styles.sendBtn} onPress={handleSendReply}>
                                <Ionicons name="send" size={18} color="#ffffff" />
                            </TouchableOpacity>
                        </View>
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
    header: {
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
    filterRow: {
        flexDirection: 'row',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f2',
    },
    filterBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
        backgroundColor: '#f1f5f2',
        marginRight: 8,
    },
    filterBadgeActive: {
        backgroundColor: Theme.colors.primary,
    },
    filterText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textMuted,
    },
    filterTextActive: {
        color: '#ffffff',
        fontWeight: 'bold',
    },
    scrollFeed: {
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
    card: {
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.01,
        shadowRadius: 3,
        elevation: 1,
    },
    cardNew: {
        borderColor: '#fcd34d',
        backgroundColor: '#fefdfb',
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    userAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Theme.colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    avatarText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 14,
        color: Theme.colors.primary,
        fontWeight: 'bold',
    },
    userMeta: {
        flex: 1,
    },
    userName: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 13,
        color: Theme.colors.textDark,
        fontWeight: '600',
    },
    userSub: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
    },
    timeText: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
    },
    bubble: {
        backgroundColor: '#f8faf9',
        borderRadius: 10,
        padding: 10,
        marginBottom: 12,
    },
    messageText: {
        fontFamily: Theme.fonts.body,
        fontSize: 12,
        color: Theme.colors.textMuted,
        lineHeight: 18,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    propertyRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    propertyText: {
        fontFamily: Theme.fonts.bodyMedium,
        fontSize: 11,
        color: Theme.colors.textMuted,
        marginLeft: 4,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
    },
    statusBadgeText: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 9,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    badgeNew: {
        backgroundColor: '#fef3c7',
    },
    textNew: {
        color: '#d97706',
    },
    badgeReplied: {
        backgroundColor: '#dcfce7',
    },
    textReplied: {
        color: '#15803d',
    },
    badgePending: {
        backgroundColor: '#fee2e2',
    },
    textPending: {
        color: '#b91c1c',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        justifyContent: 'flex-end',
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
    chatContent: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        padding: 20,
        height: width * 1.5,
    },
    modalHeaderUser: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    modalHeaderTitle: {
        fontFamily: Theme.fonts.bodyBold,
        fontSize: 15,
        color: Theme.colors.textDark,
        fontWeight: '700',
    },
    modalHeaderSub: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.textMuted,
    },
    chatScroller: {
        flex: 1,
    },
    propertyContextBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Theme.colors.primaryLight,
        borderRadius: 8,
        padding: 8,
        marginBottom: 16,
    },
    propertyContextLabel: {
        fontFamily: Theme.fonts.body,
        fontSize: 11,
        color: Theme.colors.primary,
        marginLeft: 6,
    },
    incomingBubble: {
        alignSelf: 'flex-start',
        maxWidth: '85%',
        marginBottom: 16,
    },
    incomingBubbleContent: {
        backgroundColor: '#f1f5f2',
        borderRadius: 16,
        borderTopLeftRadius: 4,
        padding: 12,
        marginTop: 4,
    },
    incomingChatText: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: Theme.colors.textDark,
        lineHeight: 18,
    },
    chatTime: {
        fontFamily: Theme.fonts.body,
        fontSize: 10,
        color: Theme.colors.textMuted,
    },
    outgoingBubble: {
        alignSelf: 'flex-end',
        maxWidth: '85%',
        marginBottom: 16,
    },
    outgoingBubbleContent: {
        backgroundColor: Theme.colors.primary,
        borderRadius: 16,
        borderTopRightRadius: 4,
        padding: 12,
        marginTop: 4,
    },
    outgoingChatText: {
        fontFamily: Theme.fonts.body,
        fontSize: 13,
        color: '#ffffff',
        lineHeight: 18,
    },
    chatFooter: {
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#f1f5f2',
        paddingTop: 10,
        backgroundColor: '#ffffff',
    },
    chatInput: {
        flex: 1,
        borderWidth: 1,
        borderColor: Theme.colors.borderLight,
        borderRadius: 20,
        height: 40,
        paddingHorizontal: 16,
        paddingTop: 10,
        fontSize: 13,
        color: Theme.colors.textDark,
        backgroundColor: '#f9fbf9',
        fontFamily: Theme.fonts.body,
        maxHeight: 80,
    },
    sendBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Theme.colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 10,
    },
});
