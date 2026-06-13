import { useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { SectorCard } from '@/components/dashboard/SectorCard';
import { AlertModal } from '@/components/dashboard/AlertModal';
import { useAuth } from '@/hooks/useAuth';
import { usePermissions } from '@/hooks/usePermissions';
import { useSectors } from '@/hooks/useSectors';
import { SectorSummary } from '@/types';
import { colors, spacing, typography } from '@/theme';

export default function DashboardScreen() {
  const { user, logout } = useAuth();
  const permissions = usePermissions();
  const { sectors, isLoading, error, refresh } = useSectors();
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<SectorSummary | null>(null);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const totalAlerts = sectors.reduce((sum, s) => sum + s.openCount, 0);

  if (!user) return null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        <DashboardHeader user={user} onLogout={logout} />

        <View style={styles.summaryBar}>
          <Text style={styles.summaryLabel}>Alertas em aberto</Text>
          <Text style={styles.summaryCount}>{totalAlerts}</Text>
        </View>

        <Text style={styles.sectionTitle}>Setores</Text>

        {isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.accent} />
            <Text style={styles.loadingText}>Sincronizando com Jira...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          sectors.map((sector) => (
            <SectorCard
              key={sector.sector.id}
              data={sector}
              onPress={() => setSelected(sector)}
            />
          ))
        )}

        {permissions && !permissions.canExportReports ? (
          <Text style={styles.rbacHint}>
            Perfil {permissions.label}: visualização de alertas habilitada.
          </Text>
        ) : null}
      </ScrollView>

      <AlertModal
        visible={Boolean(selected)}
        sector={selected?.sector ?? null}
        issue={selected?.latestIssue ?? null}
        onClose={() => setSelected(null)}
        canOpenJira={permissions?.canOpenJiraLinks ?? false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  summaryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  summaryCount: {
    ...typography.title,
    fontSize: 32,
    color: colors.accentLight,
  },
  sectionTitle: {
    ...typography.label,
    color: colors.textMuted,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
  },
  loadingBox: {
    alignItems: 'center',
    padding: spacing.xxl,
    gap: spacing.md,
  },
  loadingText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  errorBox: {
    backgroundColor: `${colors.error}15`,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.error,
  },
  errorText: {
    ...typography.body,
    color: colors.error,
    textAlign: 'center',
  },
  rbacHint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
