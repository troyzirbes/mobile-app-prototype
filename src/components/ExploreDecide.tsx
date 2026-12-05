import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { activityMeta } from '../data/exploreGames';
import { explorationFor, photosRevealed } from '../store/demoState';
import { DAY_MS } from '../store/energy';
import { useAppStore } from '../store/useAppStore';
import type { ConnectIntent, MockProfile } from '../types/demo';
import { fonts, radii, spacing } from '../theme';
import { makeStyles, useTheme } from '../useTheme';
import { Avatar } from './Avatar';
import { ChallengeModal } from './ChallengeModal';
import { InfoBubble } from './InfoBubble';
import { ReportModal } from './ReportModal';
import { ScreenHeading } from './ScreenHeading';

const intents: ConnectIntent[] = ['Chat', 'Dates', 'IRL Friends'];

type Props = {
  profile: MockProfile;
  onBack: () => void;
  onAnotherRound: () => void;
};

// Wireframe 10be: after an activity, decide. Keep exploring, part ways kindly,
// or connect with an intent (which opens a chat). Safety tools sit at the bottom.
export function ExploreDecide({ profile, onBack, onAnotherRound }: Props) {
  const { colors } = useTheme();
  const styles = useStyles();
  const data = useAppStore();
  const [safetyInfo, setSafetyInfo] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [challenging, setChallenging] = useState(false);
  const exploration = explorationFor(data, profile.id);
  const firstName = profile.name.split(' ')[0] ?? profile.name;
  const last = data.lastChallengeIssuedTimestamp;
  const challengesLeft = last !== null && Date.now() - last < DAY_MS ? 0 : 1;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable accessibilityRole="button" onPress={onBack} hitSlop={8} style={styles.back}>
        <Text style={styles.link}>← Exploring</Text>
      </Pressable>
      <ScreenHeading
        title={`What do you think, ${data.userName}?`}
        detail={`${firstName} only learns what you pick. "Not a fit" makes you strangers again, quietly.`}
      />
      {exploration.activity && exploration.rounds > 0 ? (
        <Text style={styles.played}>
          You played {activityMeta(exploration.activity).label}. {exploration.rounds} {exploration.rounds === 1 ? 'round' : 'rounds'} together so far.
        </Text>
      ) : null}

      <View style={styles.who}>
        <Avatar
          name={profile.name}
          profileId={profile.id}
          color={profile.photos[0] ?? colors.pass}
          hidden={!photosRevealed(data, profile.id)}
          size={56}
        />
        <Text style={styles.question}>Do you want to continue with {firstName}?</Text>
      </View>
      <View style={styles.row}>
        <Pressable accessibilityRole="button" onPress={onAnotherRound} style={[styles.choice, styles.go]}>
          <Text style={styles.goText}>Propose another round</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            data.disallowDM(profile.id);
            onBack();
          }}
          style={[styles.choice, styles.quiet]}
        >
          <Text style={styles.quietText}>Thanks, but not a fit right now</Text>
        </Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Let's make a connection with intent:</Text>
        <Text style={styles.hint}>Opens a chat with {firstName}, and you both see why you're there.</Text>
        <View style={styles.row}>
          {intents.map((intent) => (
            <Pressable
              key={intent}
              accessibilityRole="button"
              accessibilityLabel={`Connect with ${firstName} for ${intent}`}
              onPress={() => {
                data.connectFromExploring(profile.id, intent);
                onBack();
              }}
              style={[styles.choice, styles.go]}
            >
              <Text style={styles.goText}>{intent}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.safetyHead}>
          <Text style={styles.sectionLabel}>Something happen?</Text>
          <InfoBubble open={safetyInfo} onPress={() => setSafetyInfo((value) => !value)} />
        </View>
        {safetyInfo ? (
          <Text style={styles.detail}>
            A bot challenge asks {firstName} to copy three hand signs on camera within a minute. You can send one a day.
            Report & Block removes {firstName} from everything on this device.
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Issue bot challenge. ${challengesLeft} left today.`}
          disabled={challengesLeft === 0}
          onPress={() => {
            void data.issueChallenge(profile.id).then((ok) => {
              if (ok) {
                setChallenging(true);
              }
            });
          }}
          style={[styles.challenge, challengesLeft === 0 ? styles.disabled : null]}
        >
          <Text style={styles.challengeText}>Issue bot challenge</Text>
          <View style={styles.counter}>
            <Text style={styles.counterText}>{challengesLeft}</Text>
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setReportOpen(true)} style={styles.report}>
          <Text style={styles.reportText}>Report & Block</Text>
        </Pressable>
      </View>

      <ReportModal
        name={reportOpen ? firstName : null}
        onClose={() => setReportOpen(false)}
        onConfirm={() => {
          setReportOpen(false);
          data.blockProfile(profile.id);
          onBack();
        }}
      />
      <ChallengeModal
        profileName={challenging ? profile.name : null}
        onClose={() => setChallenging(false)}
        onPass={() => data.grantVerified(profile.id)}
      />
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
    back: {
      alignSelf: 'flex-start',
    },
    link: {
      fontFamily: fonts.bodyBold,
      color: colors.sapphire,
    },
    played: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.muted,
      textAlign: 'center',
    },
    who: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
    },
    question: {
      flex: 1,
      fontFamily: fonts.display,
      fontSize: 18,
      lineHeight: 24,
      color: colors.ink,
    },
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    choice: {
      flexGrow: 1,
      flexBasis: 90,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: radii.button,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      borderWidth: 1,
    },
    go: {
      backgroundColor: colors.verdant,
      borderColor: colors.verdant,
    },
    goText: {
      fontFamily: fonts.bodyBold,
      color: colors.onAccent,
      textAlign: 'center',
    },
    quiet: {
      backgroundColor: colors.parchmentStrong,
      borderColor: colors.line,
    },
    quietText: {
      fontFamily: fonts.bodyBold,
      color: colors.ink,
      textAlign: 'center',
    },
    section: {
      gap: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: colors.hairline,
      paddingTop: spacing.md,
    },
    sectionLabel: {
      fontFamily: fonts.bodyBold,
      fontSize: 15,
      color: colors.ink,
    },
    hint: {
      fontFamily: fonts.body,
      fontSize: 13,
      lineHeight: 19,
      color: colors.muted,
    },
    safetyHead: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    detail: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.muted,
      borderLeftWidth: 2,
      borderLeftColor: colors.gold,
      paddingLeft: spacing.md,
    },
    challenge: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.card,
      borderRadius: radii.button,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
    },
    challengeText: {
      fontFamily: fonts.mono,
      fontSize: 13,
      color: colors.ink,
    },
    counter: {
      width: 28,
      height: 28,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.ink,
      alignItems: 'center',
      justifyContent: 'center',
    },
    counterText: {
      fontFamily: fonts.bodyBold,
      color: colors.ink,
    },
    disabled: {
      opacity: 0.5,
    },
    report: {
      backgroundColor: colors.passStamp,
      borderRadius: radii.button,
      alignItems: 'center',
      paddingVertical: spacing.md,
    },
    reportText: {
      fontFamily: fonts.bodyBold,
      color: colors.onAccent,
    },
  }),
);
