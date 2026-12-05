import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

type Props = {
  chatId: string;
  onBack: () => void;
};

// One conversation, opened from a connection's chat icon. Replies are simulated on this device.
export function ChatThread({ chatId, onBack }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const chat = useAppStore((state) => state.activeChats.find((item) => item.id === chatId));
  const intent = useAppStore((state) => (chat ? state.connectionIntents[chat.profile.id] : undefined));
  const sendChat = useAppStore((state) => state.sendChat);
  const receiveNpcReply = useAppStore((state) => state.receiveNpcReply);
  const closeChat = useAppStore((state) => state.closeChat);
  const [draft, setDraft] = useState('');
  const [confirmClose, setConfirmClose] = useState(false);

  if (!chat) {
    return null;
  }
  const firstName = chat.profile.name.split(' ')[0] ?? chat.profile.name;

  return (
    <View style={styles.thread}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={onBack} hitSlop={8}>
          <Text style={styles.link}>← Connections</Text>
        </Pressable>
        <View style={styles.titleBlock}>
          <Text style={styles.name}>{chat.profile.name}</Text>
          {intent ? <Text style={styles.intent}>{intent}</Text> : null}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={confirmClose ? `Tap again to end your chat with ${firstName}` : `End chat with ${firstName}`}
          onPress={() => {
            if (confirmClose) {
              closeChat(chat.id);
              onBack();
            } else {
              setConfirmClose(true);
            }
          }}
          hitSlop={8}
        >
          <Text style={[styles.link, confirmClose ? styles.danger : null]}>{confirmClose ? 'Tap to end' : 'End chat'}</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.messages}>
        {chat.messages.map((message) => (
          <View key={message.id} style={[styles.bubble, message.from === 'you' ? styles.mine : styles.theirs]}>
            <Text style={message.from === 'you' ? styles.mineText : styles.theirsText}>{message.text}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder={`Message ${firstName}`}
          placeholderTextColor={colors.muted}
          accessibilityLabel={`Message ${firstName}`}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            const text = draft.trim();
            if (!text) {
              return;
            }
            sendChat(chat.id, text);
            setDraft('');
            setTimeout(() => receiveNpcReply(chat.id), 700);
          }}
          style={styles.send}
        >
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    thread: {
      flex: 1,
      minHeight: 0,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.sm,
      padding: spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: colors.hairline,
    },
    titleBlock: {
      flex: 1,
      alignItems: 'center',
    },
    name: {
      fontFamily: fonts.display,
      color: colors.ink,
      fontSize: 18,
    },
    intent: {
      fontFamily: fonts.mono,
      fontSize: 10,
      color: colors.gold,
      textTransform: 'uppercase',
    },
    link: {
      fontFamily: fonts.bodyBold,
      color: colors.sapphire,
    },
    danger: {
      color: colors.emberDeep,
    },
    messages: {
      padding: spacing.lg,
      gap: spacing.sm,
    },
    bubble: {
      maxWidth: '80%',
      borderRadius: radii.stamp,
      padding: spacing.md,
    },
    mine: {
      alignSelf: 'flex-end',
      backgroundColor: colors.sapphire,
    },
    theirs: {
      alignSelf: 'flex-start',
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.line,
    },
    mineText: {
      color: colors.onAccent,
    },
    theirsText: {
      color: colors.ink,
    },
    composer: {
      flexDirection: 'row',
      gap: spacing.sm,
      padding: spacing.md,
    },
    input: {
      flex: 1,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.card,
      borderRadius: radii.button,
      paddingHorizontal: spacing.md,
      minHeight: 44,
      color: colors.ink,
      userSelect: 'text',
    },
    send: {
      backgroundColor: colors.inverse,
      borderRadius: radii.button,
      paddingHorizontal: spacing.md,
      justifyContent: 'center',
    },
    sendText: {
      fontFamily: fonts.bodyBold,
      color: colors.onInverse,
    },
  }),
);
