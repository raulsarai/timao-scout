import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';
import styled, { useTheme } from 'styled-components/native';

interface PlayerAvatarProps {
  shirtNumber: number | null;
  slot: 'A' | 'B' | 'neutral';
  size?: number;
  dimmed?: boolean;
}

const AvatarContainer = styled.View<{
  $slot: 'A' | 'B' | 'neutral';
  $size: number;
  $dimmed: boolean;
}>`
  width: ${({ $size }) => $size}px;
  height: ${({ $size }) => $size}px;
  border-radius: ${({ $size }) => $size / 2}px;
  background-color: ${({ theme }) => theme.colors.surfaceContainerHigh};
  border-width: 1.5px;
  border-color: ${({ theme, $slot }) => {
    if ($slot === 'A') return theme.colors.primary;
    if ($slot === 'B') return theme.colors.secondary;
    return theme.colors.outlineStrong;
  }};
  align-items: center;
  justify-content: center;
  overflow: hidden;
  opacity: ${({ $dimmed }) => ($dimmed ? 0.5 : 1)};
`;

export function PlayerAvatar({
  shirtNumber,
  slot,
  size = 48,
  dimmed = false,
}: PlayerAvatarProps) {
  const theme = useTheme();
  const accentColor =
    slot === 'B' ? theme.colors.secondary : theme.colors.onSurface;
  const numberColor =
    slot === 'B' ? theme.colors.secondary : theme.colors.primary;
  const svgSize = Math.round(size * 0.92);
  const label = shirtNumber !== null ? `#${shirtNumber}` : '—';

  return (
    <AvatarContainer $slot={slot} $size={size} $dimmed={dimmed}>
      <Svg width={svgSize} height={svgSize} viewBox="0 0 48 48">
        <Circle cx="24" cy="15" r="7" fill={accentColor} />
        <Path d="M10 44c0-9 6-14 14-14s14 5 14 14" fill={accentColor} />
        <Rect x="14" y="31" width="20" height="13" rx="3" fill="#0D0D0F" />
        <SvgText
          x="24"
          y="41"
          textAnchor="middle"
          fill={numberColor}
          fontWeight="700"
          fontSize="11"
        >
          {label}
        </SvgText>
      </Svg>
    </AvatarContainer>
  );
}