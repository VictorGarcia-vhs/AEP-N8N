import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SectorSummary } from '@/types';
import { colors, radius, spacing, typography } from '@/theme';

interface SectorCardProps {
  data: SectorSummary;
  onPress: () => void;
}

export function SectorCard({ data, onPress }: SectorCardProps) {
  const { sector, openCount } = data;
  const hasAlerts = openCount > 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.accentBar, { backgroundColor: sector.accentColor }]} />

      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.icon}>{sector.icon}</Text>
          <View style={[styles.badge, hasAlerts && { backgroundColor: `${sector.accentColor}22` }]}>
            <Text style={[styles.badgeText, hasAlerts && { color: sector.accentColor }]}>
              {openCount} {openCount === 1 ? 'alerta' : 'alertas'}
            </Text>
          </View>
        </View>

        <Text style={styles.title}>{sector.title}</Text>
        <Text style={styles.subtitle}>{sector.projectName}</Text>

        <View style={styles.footer}>
          <Text style={styles.projectKey}>Projeto: {sector.projectKey}</Text>
          <Text style={styles.tapHint}>Toque para detalhes →</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  accentBar: {
    height: 3,
    width: '100%',
  },
  content: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  icon: {
    fontSize: 28,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    backgroundColor: colors.surfaceElevated,
  },
  badgeText: {
    ...typography.label,
    color: colors.textSecondary,
    fontSize: 11,
  },
  title: {
    ...typography.subtitle,
    color: colors.textPrimary,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  projectKey: {
    ...typography.caption,
    color: colors.textMuted,
    fontFamily: 'monospace',
  },
  tapHint: {
    ...typography.caption,
    color: colors.accentLight,
  },
});
