import { useContext } from 'react';
import { AuthContext } from '@/contexts/authContextStore';

// An administrative role alone does not confer licensed Bible access.
export function useBibleSubscription() {
  const account = useContext(AuthContext);
  const subscribed = !!account?.isAuthenticated &&
    /^(individual|family|group)(_monthly)?$/.test(account.subscriptionTier) &&
    (account.accessExpiresAt == null || Date.parse(account.accessExpiresAt) > Date.now());
  return { subscribed, pending: !!account?.subscriptionLoading && !subscribed };
}
