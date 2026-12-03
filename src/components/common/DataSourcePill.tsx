import { Ionicons } from '@expo/vector-icons';
import styled, { useTheme } from 'styled-components/native';

interface DataSourcePillProps {
  isOffline: boolean;
  updatedAt: string;
}

const HeaderRow = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  margin-bottom: ${({ theme }) => theme.spacing.md}px;
`;

const BrandTitle = styled.Text`
  color: ${({ theme }) => theme.colors.onSurface};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 15px;
  letter-spacing: -0.2px;
`;

const Pill = styled.View`
  flex-direction: row;
  align-items: center;
  gap: 4px;
  padding: 5px 12px;
  border-radius: ${({ theme }) => theme.radii.pill}px;
  background-color: ${({ theme }) => theme.colors.surfaceContainer};
  border-width: 1px;
  border-color: ${({ theme }) => theme.colors.outline};
`;

const PillText = styled.Text`
  color: ${({ theme }) => theme.colors.onSurfaceVariant};
  font-family: ${({ theme }) => theme.fonts.bodySemiBold};
  font-size: 11px;
`;

function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return '--/--';
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

export function DataSourcePill({ isOffline, updatedAt }: DataSourcePillProps) {
  const theme = useTheme();
  const formattedDate = formatShortDate(updatedAt);
  const label = isOffline
    ? `Offline • ${formattedDate}`
    : `Base atualizada • ${formattedDate}`;

  return (
    <HeaderRow>
      <BrandTitle>TIMÃO SCOUT</BrandTitle>
      <Pill>
        <Ionicons
          name={isOffline ? 'cloud-offline-outline' : 'checkmark-circle'}
          size={14}
          color={theme.colors.secondary}
        />
        <PillText style={{ fontVariant: ['tabular-nums'] }}>{label}</PillText>
      </Pill>
    </HeaderRow>
  );
}