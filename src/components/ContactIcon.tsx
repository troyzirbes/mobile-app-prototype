import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../useTheme';

export type ContactIconName = 'chat' | 'call' | 'note' | 'line';

type Props = {
  name: ContactIconName;
  size?: number;
};

// Line icons for a connection row (wireframe 10c): chat, call, a private note, and the private line (a lock).
export function ContactIcon({ name, size = 22 }: Props) {
  const { colors } = useTheme();
  const stroke = colors.sapphire;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {name === 'chat' ? (
        <Path
          d="M4 5.5h16v10H10l-4.5 3.5V15.5H4z"
          stroke={stroke}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
      ) : null}
      {name === 'call' ? (
        <Path
          d="M6.5 3.5l3 3.2-1.8 2.4c1.2 2.5 3 4.3 5.4 5.4l2.4-1.8 3.2 3-1.6 3c-7.2-.4-12.6-5.8-13-13z"
          stroke={stroke}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
      ) : null}
      {name === 'note' ? (
        <Path
          d="M4 20l1-4.5L15.5 5a2 2 0 0 1 2.8 0l.7.7a2 2 0 0 1 0 2.8L8.5 19zM13.5 7l3.5 3.5"
          stroke={stroke}
          strokeWidth={1.7}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ) : null}
      {name === 'line' ? (
        <Path
          d="M7.5 11V8a4.5 4.5 0 0 1 9 0v3M5.5 11h13v9h-13zM12 14.5v2"
          stroke={stroke}
          strokeWidth={1.7}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      ) : null}
    </Svg>
  );
}
