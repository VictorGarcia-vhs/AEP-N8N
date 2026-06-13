import { Pressable, StyleSheet, Text, View } from 'react-native';
import { User, ROLE_PERMISSIONS } from '@/types';
import { colors, spacing, typography } from '@/theme';

interface DashboardHeaderProps {
  user: User;
  onLogout: () => void;
}

export function DashboardHeader({ user, onLogout }: DashboardHeaderProps) {
  const roleInfo = ROLE_PERMISSIONS[user.role];

  return (
    <View style={styles.container}>
      <View>
        <Text style={styles.greeting}>Olá, {user.name.split(' ')[0]}</Text>
        <View style={styles.roleRow}>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{roleInfo.label}</Text>
          </View>
          <Text style={styles.email}>{user.email}</Text>
        </View>
      </View>
      <Pressable onPress={onLogout} style={styles.logoutBtn}>
        <Text style={styles.logoutText}>Sair</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.title,
    fontSize: 24,
    color: colors.textPrimary,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  roleBadge: {
    backgroundColor: `${colors.accent}33`,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  roleText: {
    ...typography.label,
    color: colors.accentLight,
    fontSize: 11,
  },
  email: {
    ...typography.caption,
    color: colors.textMuted,
  },
  logoutBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surfaceElevated,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoutText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
});
