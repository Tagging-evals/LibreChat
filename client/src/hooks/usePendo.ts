import { useEffect } from 'react';
import type { TUser } from 'librechat-data-provider';
import { useGetStartupConfig, useGetUserBalance, useUserTermsQuery } from '~/data-provider';
import { identifyPendo } from '~/lib/pendo';

/** Matches `useBalanceSummary`, so both readers share one cached balance reading. */
const BALANCE_STALE_MS = 30_000;

/**
 * Registers the signed-in user with Pendo. Balance and terms come from the queries the app
 * already runs, under the same keys and gates, so they add no request of their own.
 */
export default function usePendo(user: TUser | undefined, isAuthenticated: boolean): void {
  const { data: config } = useGetStartupConfig({ enabled: isAuthenticated });
  const { data: balance } = useGetUserBalance({
    enabled: isAuthenticated && config?.balance?.enabled === true,
    staleTime: BALANCE_STALE_MS,
  });
  const { data: terms } = useUserTermsQuery({
    enabled: isAuthenticated && config?.interface?.termsOfService?.modalAcceptance === true,
  });

  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      return;
    }
    identifyPendo(user, balance, terms);
  }, [isAuthenticated, user, balance, terms]);
}
