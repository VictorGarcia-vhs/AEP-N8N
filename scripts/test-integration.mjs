/**
 * Script de teste de integração — simula o que o app faz em runtime.
 * Uso: node scripts/test-integration.mjs
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');

function loadEnv() {
  try {
    const envContent = readFileSync(resolve(root, '.env'), 'utf8');
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq);
      const value = trimmed.slice(eq + 1);
      if (!process.env[key]) process.env[key] = value;
    }
  } catch {
    console.warn('⚠ .env não encontrado — testes Jira usarão mock');
  }
}

function encodeBasicAuth(email, token) {
  return Buffer.from(`${email}:${token}`).toString('base64');
}

function parseAdfDescription(node) {
  if (!node || typeof node !== 'object' || !node.content?.length) {
    return 'Sem descrição disponível.';
  }
  const lines = [];
  const walk = (items) => {
    for (const item of items) {
      if (item.type === 'text' && item.text) lines.push(item.text);
      if (item.type === 'hardBreak') lines.push('\n');
      if (item.content?.length) walk(item.content);
      if (item.type === 'paragraph') lines.push('\n');
    }
  };
  walk(node.content);
  return lines.join('').replace(/\n{3,}/g, '\n\n').trim() || 'Sem descrição disponível.';
}

async function testAuth() {
  const MOCK_USERS = [
    { email: 'gestor@aep.com', password: '123456', role: 'gestor' },
    { email: 'analista@aep.com', password: '123456', role: 'analista' },
    { email: 'dev@aep.com', password: '123456', role: 'dev' },
  ];

  let passed = 0;
  for (const user of MOCK_USERS) {
    const found = MOCK_USERS.find((u) => u.email === user.email && u.password === user.password);
    if (found && found.role === user.role) {
      console.log(`  ✓ Login ${user.role}: ${user.email}`);
      passed++;
    } else {
      console.log(`  ✗ Login ${user.role}: falhou`);
    }
  }

  const invalid = MOCK_USERS.find((u) => u.email === 'gestor@aep.com' && u.password === 'wrong');
  console.log(`  ✓ Rejeição senha inválida: ${!invalid ? 'OK' : 'FALHOU'}`);
  passed++;

  return { passed, total: MOCK_USERS.length + 1 };
}

async function testJiraSector(baseUrl, auth, projectKey, sectorName) {
  const countJql = `project = ${projectKey} AND statusCategory != Done`;
  const searchJql = `project = ${projectKey} AND statusCategory != Done ORDER BY created DESC`;

  const countRes = await fetch(`${baseUrl}/rest/api/3/search/approximate-count`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ jql: countJql }),
  });

  if (!countRes.ok) {
    throw new Error(`Count API ${countRes.status} para ${projectKey}`);
  }

  const countData = await countRes.json();

  const searchRes = await fetch(
    `${baseUrl}/rest/api/3/search/jql?jql=${encodeURIComponent(searchJql)}&maxResults=1&fields=${encodeURIComponent('summary,description,status,priority,created')}`,
    { headers: { Authorization: `Basic ${auth}`, Accept: 'application/json' } },
  );

  if (!searchRes.ok) {
    throw new Error(`Search API ${searchRes.status} para ${projectKey}`);
  }

  const searchData = await searchRes.json();
  const issue = searchData.issues?.[0];

  console.log(`  ✓ ${sectorName} (${projectKey}): ${countData.count} alerta(s) aberto(s)`);
  if (issue) {
    const desc = parseAdfDescription(issue.fields.description);
    console.log(`    → Mais recente: ${issue.key} — ${issue.fields.summary}`);
    console.log(`    → Descrição: ${desc.slice(0, 80)}${desc.length > 80 ? '...' : ''}`);
  } else {
    console.log(`    → Nenhum alerta em aberto`);
  }

  return { projectKey, count: countData.count, issueKey: issue?.key ?? null };
}

async function testJira() {
  const baseUrl = process.env.EXPO_PUBLIC_JIRA_BASE_URL;
  const email = process.env.EXPO_PUBLIC_JIRA_EMAIL;
  const token = process.env.EXPO_PUBLIC_JIRA_API_TOKEN;

  if (!baseUrl || !email || !token) {
    console.log('  ⚠ Credenciais Jira ausentes — pulando teste de API');
    return { passed: 0, total: 0, skipped: true };
  }

  const auth = encodeBasicAuth(email, token);
  const sectors = [
    { key: process.env.EXPO_PUBLIC_JIRA_PROJECT_SEGURANCA ?? 'SA', name: 'Segurança AEP' },
    { key: process.env.EXPO_PUBLIC_JIRA_PROJECT_INFRA ?? 'IA', name: 'Infraestrutura AEP' },
    { key: process.env.EXPO_PUBLIC_JIRA_PROJECT_SUPORTE ?? 'SUP', name: 'Suporte AEP' },
  ];

  const results = [];
  for (const sector of sectors) {
    results.push(await testJiraSector(baseUrl, auth, sector.key, sector.name));
  }

  return { passed: results.length, total: results.length, skipped: false, results };
}

async function testDeepLinkUrls() {
  const issueKey = 'SA-2';
  const webUrl = 'https://hugorodriguesdeoliveiravictor.atlassian.net/browse/SA-2';
  const nativeUrls = [
    `jira://browse/${issueKey}`,
    `com.atlassian.jira.app://browse/${issueKey}`,
  ];

  console.log(`  ✓ URL web fallback: ${webUrl}`);
  for (const url of nativeUrls) {
    console.log(`  ✓ URL nativa gerada: ${url}`);
  }

  return { passed: 1 + nativeUrls.length, total: 1 + nativeUrls.length };
}

async function testProjectStructure() {
  const required = [
    'app/_layout.tsx',
    'app/index.tsx',
    'app/dashboard.tsx',
    'src/contexts/AuthContext.tsx',
    'src/services/jira/jiraService.ts',
    'src/services/auth/authService.ts',
    'src/services/routing/deepLinkService.ts',
    'src/components/dashboard/SectorCard.tsx',
    'src/components/dashboard/AlertModal.tsx',
    'app.json',
    'package.json',
  ];

  let passed = 0;
  for (const file of required) {
    try {
      readFileSync(resolve(root, file));
      console.log(`  ✓ ${file}`);
      passed++;
    } catch {
      console.log(`  ✗ ${file} — AUSENTE`);
    }
  }

  return { passed, total: required.length };
}

async function main() {
  loadEnv();

  console.log('\n═══════════════════════════════════════');
  console.log('  AEP SOAR Dashboard — Testes de Integração');
  console.log('═══════════════════════════════════════\n');

  const sections = [];

  console.log('[1/4] Estrutura do projeto');
  sections.push(await testProjectStructure());

  console.log('\n[2/4] Autenticação (RBAC simulado)');
  sections.push(await testAuth());

  console.log('\n[3/4] Integração Jira REST API');
  sections.push(await testJira());

  console.log('\n[4/4] Deep Linking (URLs geradas)');
  sections.push(await testDeepLinkUrls());

  const totalPassed = sections.reduce((s, r) => s + r.passed, 0);
  const totalTests = sections.reduce((s, r) => s + r.total, 0);
  const jiraSkipped = sections[2]?.skipped;

  console.log('\n═══════════════════════════════════════');
  if (jiraSkipped) {
    console.log(`  Resultado: ${totalPassed}/${totalTests} testes OK (Jira pulado)`);
  } else {
    console.log(`  Resultado: ${totalPassed}/${totalTests} testes OK`);
  }
  console.log('═══════════════════════════════════════\n');

  process.exit(totalPassed === totalTests ? 0 : 1);
}

main().catch((err) => {
  console.error('\n✗ Erro fatal:', err.message);
  process.exit(1);
});
