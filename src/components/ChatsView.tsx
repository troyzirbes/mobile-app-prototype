import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';

export function ChatsView() {
  const { colors } = useTheme();
  const styles = useStyles();
  const chats = useAppStore((state) => state.activeChats);
  const sendChat = useAppStore((state) => state.sendChat);
  const receiveNpcReply = useAppStore((state) => state.receiveNpcReply);
  const closeChat = useAppStore((state) => state.closeChat);
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const open = chats.find((chat) => chat.id === openId) ?? null;

  if (!open) {
    return (
      <ScrollView style={styles.thread} contentContainerStyle={styles.content}>
        <Text style={styles.lead}>
          A chat opens when you tap Allow in Exploring. The demo gate can also fill this list.
        </Text>
        {chats.length === 0 ? <Text style={styles.empty}>No active chats.</Text> : null}
        {chats.map((chat) => (
          <Pressable
            key={chat.id}
            accessibilityRole="button"
            onPress={() => setOpenId(chat.id)}
            style={styles.card}
          >
            <Text style={styles.name}>{chat.profile.name}</Text>
            <Text style={styles.preview} numberOfLines={1}>
              {chat.messages[chat.messages.length - 1]?.text}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    );
  }

  return (
    <View style={styles.thread}>
      <View style={styles.threadHeader}>
        <Pressable accessibilityRole="button" onPress={() => setOpenId(null)}>
          <Text style={styles.back}>Back</Text>
        </Pressable>
        <Text style={styles.name}>{open.profile.name}</Text>
        <Pressable accessibilityRole="button" onPress={() => closeChat(open.id)}>
          <Text style={styles.back}>Close</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.messages}>
        {open.messages.map((message) => (
          <View
            key={message.id}
            style={[styles.bubble, message.from === 'you' ? styles.mine : styles.theirs]}
          >
            <Text style={message.from === 'you' ? styles.mineText : styles.theirsText}>{message.text}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.composer}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Message"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            const text = draft.trim();
            if (!text) {
              return;
            }
            sendChat(open.id, text);
            setDraft('');
            setTimeout(() => receiveNpcReply(open.id), 700);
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
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  lead: {
    fontFamily: fonts.body,
    color: colors.muted,
    lineHeight: 20,
  },
  empty: {
    color: colors.ink,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.md,
    gap: spacing.xs,
  },
  name: {
    fontFamily: fonts.display,
    color: colors.ink,
    fontSize: 18,
  },
  preview: {
    color: colors.muted,
  },
  thread: {
    flex: 1,
    minHeight: 0,
  },
  threadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  back: {
    fontFamily: fonts.bodyBold,
    color: colors.coralDeep,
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
