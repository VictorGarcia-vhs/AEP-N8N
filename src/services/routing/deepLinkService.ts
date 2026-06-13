import { Linking, Platform } from 'react-native';

const JIRA_NATIVE_SCHEMES = ['jira://', 'com.atlassian.jira.app://'];

function buildNativeUrls(issueKey: string): string[] {
  return [
    `jira://browse/${issueKey}`,
    `com.atlassian.jira.app://browse/${issueKey}`,
    `jira://issue/${issueKey}`,
  ];
}

async function tryOpenNative(issueKey: string): Promise<boolean> {
  const urls = buildNativeUrls(issueKey);

  for (const url of urls) {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
        return true;
      }
    } catch {
      continue;
    }
  }

  return false;
}

async function openWebFallback(webUrl: string): Promise<void> {
  const canOpen = await Linking.canOpenURL(webUrl);
  if (!canOpen) {
    throw new Error('Não foi possível abrir o link do Jira.');
  }
  await Linking.openURL(webUrl);
}

export interface OpenJiraOptions {
  issueKey: string;
  webUrl: string;
}

export interface OpenJiraResult {
  openedVia: 'native' | 'web';
  platform: typeof Platform.OS;
}

/**
 * Deep Linking inteligente:
 * 1. Tenta abrir o app nativo Jira Mobile (jira://)
 * 2. Fallback para Jira Web no navegador padrão
 */
export async function openJiraIssue(options: OpenJiraOptions): Promise<OpenJiraResult> {
  const { issueKey, webUrl } = options;

  const openedNative = await tryOpenNative(issueKey);
  if (openedNative) {
    return { openedVia: 'native', platform: Platform.OS };
  }

  await openWebFallback(webUrl);
  return { openedVia: 'web', platform: Platform.OS };
}
