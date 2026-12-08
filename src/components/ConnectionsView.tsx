import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { chatNeedsReply, photosRevealed } from '../store/demoState';
import { relayNumber } from '../store/privateLine';
import { useAppStore } from '../store/useAppStore';
import type { ConnectIntent } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { Avatar } from './Avatar';
import { ContactIcon } from './ContactIcon';
import { FilterRow } from './FilterRow';
import { PrivateLineSheet } from './PrivateLineSheet';
import { ScreenHeading } from './ScreenHeading';

type Filter = 'Everyone' | ConnectIntent;
const filters: Filter[] = ['Everyone', 'Chat', 'Dates', 'IRL Friends'];

type Props = {
  onOpenChat: (chatId: string) => void;
};

// Wireframe 10c: your connections, each with chat, call, and a private note.
export function ConnectionsView({ onOpenChat }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const data = useAppStore();
  const [filter, setFilter] = useState<Filter>('Everyone');
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [lineFor, setLineFor] = useState<string | null>(null);
  const lineChat = data.activeChats.find((chat) => chat.profile.id === lineFor);
  const chats = data.activeChats.filter(
    (chat) => filter === 'Everyone' || (data.connectionIntents[chat.profile.id] ?? 'Chat') === filter,
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <ScreenHeading
        title={`Reach out to your connections, ${data.userName}.`}
        detail="People you connected with, and why. Chat any time, keep a private note only you can see, or open a private line to text from your phone without sharing your number."
      />
      <FilterRow options={filters} value={filter} onChange={setFilter} />
      {data.activeChats.length === 0 ? (
        <Text style={styles.empty}>No connections yet. They show up here after you connect from Exploring.</Text>
      ) : chats.length === 0 ? (
        <Text style={styles.empty}>Nobody here for {filter} yet.</Text>
      ) : null}
      {chats.map((chat) => {
        const person = chat.profile;
        const firstName = person.name.split(' ')[0] ?? person.name;
        const intent = data.connectionIntents[person.id] ?? 'Chat';
        const waiting = chatNeedsReply(chat);
        const note = data.connectionNotes[person.id];
        const editing = noteFor === person.id;
        const line = data.privateLines[person.id];
        return (
          <View key={chat.id} style={styles.row}>
            <View style={styles.rowMain}>
              <Avatar
                name={person.name}
                profileId={person.id}
                color={person.photos[0] ?? colors.pass}
                hidden={!photosRevealed(data, person.id)}
                size={56}
              />
              <View style={styles.meta}>
                <View style={styles.nameLine}>
                  <Text style={styles.name} numberOfLines={1}>
                    {person.name}
                  </Text>
                  {waiting ? <View style={styles.unread} accessibilityLabel="New message" /> : null}
                </View>
                <Text style={styles.intent}>{intent}</Text>
                <View style={styles.icons}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Chat with ${firstName}`}
                    onPress={() => onOpenChat(chat.id)}
                    hitSlop={6}
                    style={styles.icon}
                  >
                    <ContactIcon name="chat" />
                    <Text style={styles.iconLabel}>Chat</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Call ${firstName}`}
                    onPress={() => data.notify(`Calls aren't part of this demo, so nothing dials. In the real app this would call ${firstName}.`)}
                    hitSlop={6}
                    style={styles.icon}
                  >
                    <ContactIcon name="call" />
                    <Text style={styles.iconLabel}>Call</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={note ? `Edit your note about ${firstName}` : `Add a note about ${firstName}`}
                    accessibilityState={{ expanded: editing }}
                    onPress={() => {
                      setNoteFor(editing ? null : person.id);
                      setDraft(note ?? '');
                    }}
                    hitSlop={6}
                    style={styles.icon}
                  >
                    <ContactIcon name="note" />
                    <Text style={styles.iconLabel}>Note</Text>
                  </Pressable>
                  {line?.on ? null : (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Open a private line with ${firstName}`}
                      onPress={() => setLineFor(person.id)}
                      hitSlop={6}
                      style={styles.icon}
                    >
                      <ContactIcon name="line" />
                      <Text style={styles.iconLabel}>Line</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </View>
            {!editing && waiting ? (
              <Text style={styles.preview} numberOfLines={1}>
                “{chat.messages[chat.messages.length - 1]?.text}”
              </Text>
            ) : null}
            {!editing && note ? <Text style={styles.note}>Your note: {note}</Text> : null}
            {line?.on ? (
              <View style={styles.line}>
                <ContactIcon name="line" size={18} />
                <Text style={styles.lineText}>
                  Private line on · <Text style={styles.lineNumber}>{line.number}</Text>
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`End your private line with ${firstName}`}
                  onPress={() => data.endPrivateLine(person.id)}
                  hitSlop={6}
                >
                  <Text style={styles.lineEnd}>End line</Text>
                </Pressable>
              </View>
            ) : line ? (
              <Text style={styles.lineEnded}>Private line ended. {line.number} no longer works.</Text>
            ) : null}
            {editing ? (
              <View style={styles.noteEditor}>
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  multiline
                  autoFocus
                  accessibilityLabel={`Private note about ${firstName}`}
                  placeholder={`Only you see this. Like: ${firstName} loves night markets.`}
                  placeholderTextColor={colors.muted}
                  style={styles.input}
                />
                <View style={styles.noteActions}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      data.saveConnectionNote(person.id, draft);
                      setNoteFor(null);
                    }}
                    style={styles.save}
                  >
                    <Text style={styles.saveText}>Save note</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={() => setNoteFor(null)} style={styles.cancel}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            ) : null}
          </View>
        );
      })}
      {lineChat ? (
        <PrivateLineSheet
          theirName={lineChat.profile.name.split(' ')[0] ?? lineChat.profile.name}
          number={relayNumber(lineChat.profile.id, (data.privateLines[lineChat.profile.id]?.opened ?? 0) + 1)}
          onTurnOn={() => {
            data.openPrivateLine(lineChat.profile.id);
            setLineFor(null);
          }}
          onClose={() => setLineFor(null)}
        />
      ) : null}
    </ScrollView>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
    screen: {
      flex: 1,
    },
    content: {
      padding: spacing.lg,
      gap: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    empty: {
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 22,
      color: colors.muted,
      textAlign: 'center',
    },
    row: {
      gap: spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.hairline,
      paddingBottom: spacing.md,
    },
    rowMain: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    meta: {
      flex: 1,
      gap: 2,
    },
    nameLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    name: {
      flexShrink: 1,
      fontFamily: fonts.display,
      fontSize: 18,
      color: colors.ink,
    },
    unread: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.goldCore,
    },
    intent: {
      fontFamily: fonts.mono,
      fontSize: 10,
      color: colors.gold,
      textTransform: 'uppercase',
    },
    icons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: spacing.lg,
      marginTop: 2,
    },
    icon: {
      minHeight: 36,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.xs,
    },
    iconLabel: {
      fontFamily: fonts.bodyBold,
      fontSize: 13,
      color: colors.sapphire,
    },
    line: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.chip,
      borderRadius: radii.stamp,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    lineText: {
      flexShrink: 1,
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.ink,
    },
    lineNumber: {
      fontFamily: fonts.mono,
      color: colors.sapphireDeep,
    },
    lineEnd: {
      fontFamily: fonts.bodyBold,
      fontSize: 13,
      color: colors.sapphire,
    },
    lineEnded: {
      fontFamily: fonts.body,
      fontSize: 13,
      color: colors.muted,
    },
    preview: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.ink,
    },
    note: {
      fontFamily: fonts.displayItalic,
      fontSize: 14,
      lineHeight: 20,
      color: colors.muted,
    },
    noteEditor: {
      gap: spacing.sm,
    },
    input: {
      fontFamily: fonts.body,
      minHeight: 72,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.card,
      borderRadius: radii.stamp,
      padding: spacing.md,
      color: colors.ink,
      fontSize: 15,
      lineHeight: 21,
      textAlignVertical: 'top',
      userSelect: 'text',
    },
    noteActions: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    save: {
      backgroundColor: colors.sapphire,
      borderRadius: radii.button,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    saveText: {
      fontFamily: fonts.bodyBold,
      color: colors.onAccent,
    },
    cancel: {
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: radii.button,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    cancelText: {
      fontFamily: fonts.bodyBold,
      color: colors.ink,
    },
  }),
);
