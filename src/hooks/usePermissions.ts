import { useMemo } from 'react';
import { ROLE_PERMISSIONS } from '@/types';
import { useAuth } from '@/hooks/useAuth';

export function usePermissions() {
  const { user } = useAuth();

  return useMemo(() => {
    if (!user) {
      return null;
    }
    return ROLE_PERMISSIONS[user.role];
  }, [user]);
}
