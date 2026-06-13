import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { JiraIssue, SectorConfig } from '@/types';
import { Button } from '@/components/ui/Button';
import { openJiraIssue } from '@/services/routing/deepLinkService';
import { colors, radius, spacing, typography } from '@/theme';

interface AlertModalProps {
  visible: boolean;
  sector: SectorConfig | null;
  issue: JiraIssue | null;
  onClose: () => void;
  canOpenJira: boolean;
}

export function AlertModal({ visible, sector, issue, onClose, canOpenJira }: AlertModalProps) {
  const [opening, setOpening] = useState(false);
  const [linkFeedback, setLinkFeedback] = useState('');

  const handleOpenJira = async () => {
    if (!issue || !canOpenJira) return;

    setOpening(true);
    setLinkFeedback('');

    try {
      const result = await openJiraIssue({
        issueKey: issue.key,
        webUrl: issue.webUrl,
      });

      setLinkFeedback(
        result.openedVia === 'native'
          ? 'Abrindo no app Jira Mobile...'
          : 'App Jira não detectado — abrindo no navegador.',
      );
    } catch {
      setLinkFeedback('Não foi possível abrir o Jira. Tente novamente.');
    } finally {
      setOpening(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />

          {sector ? (
            <View style={styles.header}>
              <Text style={styles.sectorIcon}>{sector.icon}</Text>
              <View>
                <Text style={styles.sectorTitle}>{sector.projectName}</Text>
                <Text style={styles.sectorSubtitle}>Alerta mais recente</Text>
              </View>
            </View>
          ) : null}

          {issue ? (
            <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
              <View style={styles.metaRow}>
                <Text style={styles.issueKey}>{issue.key}</Text>
                <View style={styles.priorityBadge}>
                  <Text style={styles.priorityText}>{issue.priority}</Text>
                </View>
              </View>

              <Text style={styles.summary}>{issue.summary}</Text>
              <Text style={styles.description}>{issue.description}</Text>

              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Status:</Text>
                <Text style={styles.statusValue}>{issue.status}</Text>
              </View>
            </ScrollView>
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Nenhum alerta em aberto neste setor.</Text>
            </View>
          )}

          {linkFeedback ? <Text style={styles.feedback}>{linkFeedback}</Text> : null}

          <View style={styles.actions}>
            {issue && canOpenJira ? (
              <Button
                title="Ir para o Jira"
                onPress={handleOpenJira}
                loading={opening}
                style={styles.jiraButton}
              />
            ) : null}
            <Button title="Fechar" onPress={onClose} variant="secondary" />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomWidth: 0,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: colors.borderLight,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  sectorIcon: {
    fontSize: 32,
  },
  sectorTitle: {
    ...typography.subtitle,
    color: colors.textPrimary,
  },
  sectorSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  body: {
    maxHeight: 280,
    marginBottom: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  issueKey: {
    ...typography.label,
    color: colors.accentLight,
    fontFamily: 'monospace',
  },
  priorityBadge: {
    backgroundColor: `${colors.warning}22`,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  priorityText: {
    ...typography.caption,
    color: colors.warning,
    fontWeight: '600',
  },
  summary: {
    ...typography.subtitle,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  statusRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statusLabel: {
    ...typography.caption,
    color: colors.textMuted,
  },
  statusValue: {
    ...typography.caption,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  empty: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  feedback: {
    ...typography.caption,
    color: colors.accentLight,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  actions: {
    gap: spacing.sm,
  },
  jiraButton: {
    backgroundColor: '#0052CC',
  },
});
