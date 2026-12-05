import { useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { demoUser, getProfileById } from '../data/mockData';
import { photosRevealed } from '../store/demoState';
import { overlapScore } from '../store/matching';
import { useAppStore } from '../store/useAppStore';
import type { MockProfile } from '../types/demo';
import { fonts, spacing } from '../theme';
import { makeStyles } from '../useTheme';
import { ChallengeModal } from './ChallengeModal';
import { CoOpModal } from './CoOpModal';
import { NoteModal } from './NoteModal';
import { ProfileActionBar } from './ProfileActionBar';
import { ProfileDetailsPanel } from './ProfileDetailsPanel';
import { ProfilePhotos } from './ProfilePhotos';
import { ReplyBar } from './ReplyBar';
import { ReportModal } from './ReportModal';

const TAB = 22;

// Wireframes 8a, 8aa, and 8x: a full photo card, a details panel that slides over it,
// and the contextual actions with their charisma cost.
export function PersonScreen() {
  const styles = useStyles();
  const data = useAppStore();
  const profile = data.viewingProfileId ? getProfileById(data.viewingProfileId) : undefined;
  const [noteOpen, setNoteOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [coOpFor, setCoOpFor] = useState<MockProfile | null>(null);
  const [challengeFor, setChallengeFor] = useState<MockProfile | null>(null);
  const [card, setCard] = useState({ width: 0, height: 0 });
  const [detailsOpen, setDetailsOpen] = useState(false);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slider = useRef<ScrollView>(null);

  if (!profile) {
    return null;
  }
  const firstName = profile.name.split(' ')[0] ?? profile.name;
  const shared = profile.interests.filter((interest) => demoUser.interests.includes(interest));
  const hidden = !photosRevealed(data, profile.id);
  // Opened from Interested (wireframe 10bb): they already liked you, so the choice is Nope or Yeah.
  const incoming = data.incomingLikes.some((item) => item.id === profile.id);
  const verified = (data.verifiedUntil[profile.id] ?? 0) > Date.now();
  const panelWidth = Math.round(card.width * 0.88);
  const travel = Math.max(panelWidth - TAB, 1);

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setCard({ width: Math.round(width), height: Math.round(height) });
  };

  const toggleDetails = () => {
    slider.current?.scrollTo({ x: detailsOpen ? 0 : travel, animated: !data.reduceMotion });
  };

  return (
    <View style={styles.screen}>
      <View style={styles.cardWrap}>
        <View style={styles.card} onLayout={onLayout}>
          {card.width > 0 ? (
            <Animated.ScrollView
              ref={slider}
              horizontal
              showsHorizontalScrollIndicator={false}
              bounces={false}
              snapToOffsets={[0, travel]}
              decelerationRate="fast"
              disableIntervalMomentum
              scrollEventThrottle={16}
              onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
                useNativeDriver: false,
                listener: (event: { nativeEvent: { contentOffset: { x: number } } }) => {
                  const open = event.nativeEvent.contentOffset.x > travel / 2;
                  if (open !== detailsOpen) {
                    setDetailsOpen(open);
                  }
                },
              })}
              contentContainerStyle={{ width: card.width - TAB + panelWidth }}
            >
              <View style={{ width: card.width - TAB, height: card.height }}>
                <Animated.View
                  style={{
                    width: card.width,
                    height: card.height,
                    transform: [{ translateX: scrollX }],
                    opacity: scrollX.interpolate({ inputRange: [0, travel], outputRange: [1, 0.45], extrapolate: 'clamp' }),
                  }}
                >
                  <ProfilePhotos profile={profile} hidden={hidden} width={card.width} height={card.height} />
                </Animated.View>
              </View>
              <ProfileDetailsPanel
                profile={profile}
                width={panelWidth}
                height={card.height}
                tab={TAB}
                open={detailsOpen}
                shared={shared}
                overlap={overlapScore(demoUser.interests, profile.interests)}
                verified={verified}
                hidden={hidden}
                onToggle={toggleDetails}
                onHeard={() => data.markVoiceHeard(profile.id)}
                onCoOp={() => setCoOpFor(profile)}
                onChallenge={() => {
                  void data.issueChallenge(profile.id).then((ok) => {
                    if (ok) {
                      setChallengeFor(profile);
                    }
                  });
                }}
              />
            </Animated.ScrollView>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Close ${firstName}'s profile`}
            hitSlop={10}
            onPress={() => data.closePerson()}
            style={styles.close}
          >
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
        </View>
      </View>
      {incoming ? (
        <ReplyBar
          firstName={firstName}
          onNope={() => {
            data.passIncoming(profile.id);
            data.closePerson();
          }}
          onYeah={() => {
            data.reciprocateLike(profile.id);
            data.closePerson();
          }}
        />
      ) : (
        <ProfileActionBar
          firstName={firstName}
          onHome={() => data.goTo('Home')}
          onLike={() => {
            if (data.sendLike(profile.id, null)) {
              data.closePerson();
            }
          }}
          onIntro={() => setNoteOpen(true)}
          onSkip={() => data.skipProfile(profile.id)}
          onReport={() => setReportOpen(true)}
        />
      )}
      <NoteModal
        name={noteOpen ? firstName : null}
        onClose={() => setNoteOpen(false)}
        onSend={(note) => {
          if (data.sendLike(profile.id, note)) {
            data.closePerson();
          }
          setNoteOpen(false);
        }}
      />
      <ReportModal
        name={reportOpen ? firstName : null}
        onClose={() => setReportOpen(false)}
        onConfirm={() => {
          setReportOpen(false);
          data.blockProfile(profile.id);
        }}
      />
      <CoOpModal profile={coOpFor} onClose={() => setCoOpFor(null)} onComplete={(profileId) => data.markCoOpComplete(profileId)} />
      <ChallengeModal
        profileName={challengeFor?.name ?? null}
        onClose={() => setChallengeFor(null)}
        onPass={() => {
          if (challengeFor) {
            data.grantVerified(challengeFor.id);
          }
        }}
      />
    </View>
  );
}

const useStyles = makeStyles(({ colors }) =>
  StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: 0,
  },
  cardWrap: {
    flex: 1,
    minHeight: 0,
    padding: spacing.md,
  },
  card: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.gold,
    borderRadius: 2,
    backgroundColor: colors.twilight,
  },
  close: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(27, 46, 73, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(254, 250, 240, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontFamily: fonts.bodyBold,
    color: colors.onInverse,
    fontSize: 16,
    lineHeight: 18,
  },
  }),
);
