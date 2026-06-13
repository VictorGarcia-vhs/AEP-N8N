import { useCallback, useEffect, useState } from 'react';
import { SectorSummary } from '@/types';
import { fetchAllSectors } from '@/services/jira/jiraService';

interface UseSectorsResult {
  sectors: SectorSummary[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useSectors(): UseSectorsResult {
  const [sectors, setSectors] = useState<SectorSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAllSectors();
      setSectors(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar setores.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { sectors, isLoading, error, refresh: load };
}
