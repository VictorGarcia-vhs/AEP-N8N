import { SectorConfig } from '@/types';

export const SECTORS: SectorConfig[] = [
  {
    id: 'seguranca',
    title: 'Segurança',
    subtitle: 'Setor de Segurança',
    projectKey: process.env.EXPO_PUBLIC_JIRA_PROJECT_SEGURANCA ?? 'SA',
    projectName: 'Segurança AEP',
    icon: '🛡️',
    accentColor: '#ef4444',
  },
  {
    id: 'infraestrutura',
    title: 'Infraestrutura',
    subtitle: 'Setor de Infraestrutura',
    projectKey: process.env.EXPO_PUBLIC_JIRA_PROJECT_INFRA ?? 'IA',
    projectName: 'Infraestrutura AEP',
    icon: '🏗️',
    accentColor: '#3b82f6',
  },
  {
    id: 'suporte',
    title: 'Suporte',
    subtitle: 'Setor de Suporte',
    projectKey: process.env.EXPO_PUBLIC_JIRA_PROJECT_SUPORTE ?? 'SUP',
    projectName: 'Suporte AEP',
    icon: '🎧',
    accentColor: '#22c55e',
  },
];

export const MOCK_USERS = [
  { email: 'gestor@aep.com', password: '123456', role: 'gestor' as const, name: 'Carlos Gestor' },
  { email: 'analista@aep.com', password: '123456', role: 'analista' as const, name: 'Ana Analista' },
  { email: 'dev@aep.com', password: '123456', role: 'dev' as const, name: 'Diego Dev' },
];
