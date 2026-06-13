export type UserRole = 'gestor' | 'analista' | 'dev';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export type SectorId = 'seguranca' | 'infraestrutura' | 'suporte';

export interface SectorConfig {
  id: SectorId;
  title: string;
  subtitle: string;
  projectKey: string;
  projectName: string;
  icon: string;
  accentColor: string;
}

export interface JiraIssue {
  id: string;
  key: string;
  summary: string;
  description: string;
  status: string;
  priority: string;
  created: string;
  webUrl: string;
}

export interface SectorSummary {
  sector: SectorConfig;
  openCount: number;
  latestIssue: JiraIssue | null;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface RolePermissions {
  canViewAllSectors: boolean;
  canOpenJiraLinks: boolean;
  canViewAlertDetails: boolean;
  canExportReports: boolean;
  label: string;
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  gestor: {
    canViewAllSectors: true,
    canOpenJiraLinks: true,
    canViewAlertDetails: true,
    canExportReports: true,
    label: 'Gestor',
  },
  analista: {
    canViewAllSectors: true,
    canOpenJiraLinks: true,
    canViewAlertDetails: true,
    canExportReports: false,
    label: 'Analista',
  },
  dev: {
    canViewAllSectors: true,
    canOpenJiraLinks: true,
    canViewAlertDetails: true,
    canExportReports: false,
    label: 'Dev',
  },
};
