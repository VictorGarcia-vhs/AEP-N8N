import { JiraIssue, SectorConfig, SectorSummary } from '@/types';
import { SECTORS } from '@/constants/sectors';
import { encodeBasicAuth, parseAdfDescription } from '@/utils/jiraHelpers';

interface JiraIssueResponse {
  id: string;
  key: string;
  fields: {
    summary: string;
    description?: unknown;
    status: { name: string };
    priority?: { name: string };
    created: string;
  };
}

interface JiraSearchResponse {
  issues: JiraIssueResponse[];
}

interface JiraCountResponse {
  count: number;
}

const MOCK_ISSUES: Record<string, JiraIssue[]> = {
  SA: [
    {
      id: '10001',
      key: 'SA-2',
      summary: '[CVSS 9.8] - Incidente de Possível Injeção SQL',
      description: 'Incidente crítico detectado pelo SOAR. Verifique no Jira para detalhes completos.',
      status: 'Em andamento',
      priority: 'Crítica',
      created: '2026-06-12T14:32:00.000Z',
      webUrl: 'https://hugorodriguesdeoliveiravictor.atlassian.net/browse/SA-2',
    },
  ],
  IA: [
    {
      id: '20001',
      key: 'IA-1',
      summary: 'Alerta de infraestrutura',
      description: 'Verifique no Jira para detalhes completos.',
      status: 'Aberto',
      priority: 'Alta',
      created: '2026-06-12T13:10:00.000Z',
      webUrl: 'https://hugorodriguesdeoliveiravictor.atlassian.net/browse/IA-1',
    },
  ],
  SUP: [
    {
      id: '30001',
      key: 'SUP-1',
      summary: 'Chamado de suporte em aberto',
      description: 'Verifique no Jira para detalhes completos.',
      status: 'Aberto',
      priority: 'Alta',
      created: '2026-06-12T11:45:00.000Z',
      webUrl: 'https://hugorodriguesdeoliveiravictor.atlassian.net/browse/SUP-1',
    },
  ],
};

function getJiraConfig() {
  return {
    baseUrl: process.env.EXPO_PUBLIC_JIRA_BASE_URL ?? '',
    email: process.env.EXPO_PUBLIC_JIRA_EMAIL ?? '',
    apiToken: process.env.EXPO_PUBLIC_JIRA_API_TOKEN ?? '',
  };
}

function isJiraConfigured(): boolean {
  const { baseUrl, email, apiToken } = getJiraConfig();
  return Boolean(baseUrl && email && apiToken);
}

function buildWebUrl(baseUrl: string, issueKey: string): string {
  return `${baseUrl.replace(/\/$/, '')}/browse/${issueKey}`;
}

function buildOpenJql(projectKey: string): string {
  return `project = ${projectKey} AND statusCategory != Done ORDER BY created DESC`;
}

function buildCountJql(projectKey: string): string {
  return `project = ${projectKey} AND statusCategory != Done`;
}

async function jiraFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const { baseUrl, email, apiToken } = getJiraConfig();
  const auth = encodeBasicAuth(email, apiToken);

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      Authorization: `Basic ${auth}`,
      Accept: 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(`Jira API error: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

async function fetchOpenCount(projectKey: string): Promise<number> {
  const data = await jiraFetch<JiraCountResponse>('/rest/api/3/search/approximate-count', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jql: buildCountJql(projectKey) }),
  });

  return data.count;
}

async function fetchLatestIssue(
  sector: SectorConfig,
  baseUrl: string,
): Promise<JiraIssue | null> {
  const jql = encodeURIComponent(buildOpenJql(sector.projectKey));
  const fields = encodeURIComponent('summary,description,status,priority,created');

  const data = await jiraFetch<JiraSearchResponse>(
    `/rest/api/3/search/jql?jql=${jql}&maxResults=1&fields=${fields}`,
  );

  const latest = data.issues[0];
  if (!latest) return null;

  return {
    id: latest.id,
    key: latest.key,
    summary: latest.fields.summary,
    description: parseAdfDescription(latest.fields.description),
    status: latest.fields.status.name,
    priority: latest.fields.priority?.name ?? 'Normal',
    created: latest.fields.created,
    webUrl: buildWebUrl(baseUrl, latest.key),
  };
}

async function fetchFromJira(sector: SectorConfig): Promise<SectorSummary> {
  const { baseUrl } = getJiraConfig();

  const [openCount, latestIssue] = await Promise.all([
    fetchOpenCount(sector.projectKey),
    fetchLatestIssue(sector, baseUrl),
  ]);

  return { sector, openCount, latestIssue };
}

function fetchMock(sector: SectorConfig): SectorSummary {
  const issues = MOCK_ISSUES[sector.projectKey] ?? [];
  const openIssues = issues.filter((i) => i.status !== 'Resolvido');

  return {
    sector,
    openCount: openIssues.length,
    latestIssue: issues[0] ?? null,
  };
}

export async function fetchSectorSummary(sector: SectorConfig): Promise<SectorSummary> {
  if (isJiraConfigured()) {
    try {
      return await fetchFromJira(sector);
    } catch {
      return fetchMock(sector);
    }
  }
  return fetchMock(sector);
}

export async function fetchAllSectors(): Promise<SectorSummary[]> {
  return Promise.all(SECTORS.map(fetchSectorSummary));
}
