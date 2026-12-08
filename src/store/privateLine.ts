import type { DemoData, PrivateLine, Step } from './demoState';
import { hashString } from './matching';
import type { Beat } from './stagedRound';

// A made-up relay number in the 555-0100 to 555-0199 range, which is set aside for fiction and never rings anyone.
export function relayNumber(profileId: string, opened: number): string {
  const last = String(hashString(`${profileId}-${opened}`) % 100).padStart(2, '0');
  return `(555) 555-01${last}`;
}

// The texts the staged demo plays, which also land in your Spark chat: history is kept on both sides.
export function privateLineTexts(theirName: string): Array<{ from: 'you' | 'them'; text: string }> {
  return [
    { from: 'you', text: `Hi ${theirName}, texting from my phone now. Can you see my number?` },
    { from: 'them', text: 'Nope, just the Spark line. Mine stays hidden too.' },
    { from: 'you', text: 'Perfect. Night market on Friday?' },
  ];
}

// The staged demo: both people turn the line on, then a few texts go through the relay number.
export function stagePrivateLine(theirName: string, number: string): Beat[] {
  return [
    { who: 'note', text: `You turned on a private line. Waiting for ${theirName}…` },
    { who: 'note', text: `${theirName} turned it on too. Your shared line is ${number}.` },
    ...privateLineTexts(theirName).map((item): Beat => ({ who: item.from, text: item.text, tag: 'via line' })),
    { who: 'note', text: 'Neither of you saw the other’s real number. The same texts are in both phones and in your Spark chat.' },
  ];
}

export function lineFor(data: DemoData, profileId: string): PrivateLine | null {
  return data.privateLines[profileId] ?? null;
}

export function openPrivateLine(data: DemoData, profileId: string, now: number): Step {
  const chat = data.activeChats.find((item) => item.profile.id === profileId);
  if (!chat) {
    return { data, ok: false, message: 'A private line needs a connection first.' };
  }
  const first = chat.profile.name.split(' ')[0] ?? chat.profile.name;
  const opened = (data.privateLines[profileId]?.opened ?? 0) + 1;
  const number = relayNumber(profileId, opened);
  const texts = privateLineTexts(first).map((item, index) => ({
    id: `m-${chat.id}-${now}-line-${index}`,
    from: item.from,
    text: item.text,
    at: now + index,
  }));
  return {
    data: {
      ...data,
      privateLines: { ...data.privateLines, [profileId]: { on: true, number, opened } },
      activeChats: data.activeChats.map((item) =>
        item.id === chat.id ? { ...item, messages: [...item.messages, ...texts] } : item,
      ),
    },
    ok: true,
    message: `Your private line with ${first} is on: ${number}.`,
  };
}

export function endPrivateLine(data: DemoData, profileId: string): Step {
  const line = data.privateLines[profileId];
  if (!line?.on) {
    return { data, ok: false, message: null };
  }
  return {
    data: { ...data, privateLines: { ...data.privateLines, [profileId]: { ...line, on: false } } },
    ok: true,
    message: `Line ended. ${line.number} no longer reaches either of you. Your Spark chat still has the history.`,
  };
}
