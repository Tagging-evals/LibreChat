import type { TBalanceResponse, TUserTermsResponse, TUser } from 'librechat-data-provider';

/** `token` is a common name, so it is dropped only on the pages whose links carry one. */
const TOKEN_ROUTE = /\/(?:register|reset-password|verify)\/?$/i;

/**
 * Keeps sign-in credentials out of the URLs Pendo records; the browser URL is untouched.
 * Email verification, password reset and invite links carry `?token=`, the 2FA step carries
 * `?tempToken=`, and channel link tickets are the whole fragment. No route reads the hash
 * for navigation, so clearing it leaves every page's identity intact. Transforms must never
 * throw: a failure makes the agent record the untransformed URL.
 */
const transforms: PendoTransform[] = [
  {
    attr: 'search',
    action: 'ExcludeKeys',
    data: (_search, url) => {
      const path = typeof url?.pathname === 'string' ? url.pathname : '';
      return TOKEN_ROUTE.test(path) ? ['token', 'tempToken'] : ['tempToken'];
    },
  },
  { attr: 'hash', action: 'Clear' },
];

const toTime = (value?: Date | string | null): string | undefined =>
  value instanceof Date ? value.toISOString() : (value ?? undefined);

/** Boots the agent once per page as an anonymous visitor, before the app renders. */
export function initializePendo(): void {
  window.pendo?.initialize({ visitor: { id: '' }, location: { transforms } });
}

export function identifyPendo(
  user: TUser,
  balance?: TBalanceResponse,
  terms?: TUserTermsResponse,
): void {
  const visitor: PendoEntity = {
    id: user.id,
    email: user.email,
    full_name: user.name,
    username: user.username,
    role: user.role,
    tenantId: user.tenantId,
    provider: user.provider,
    emailVerified: user.emailVerified,
    twoFactorEnabled: user.twoFactorEnabled,
    termsAccepted: user.termsAccepted ?? terms?.termsAccepted,
    termsAcceptedAt: toTime(terms?.termsAcceptedAt),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    memoriesEnabled: user.personalization?.memories,
    statefulCodeEnvironment: user.personalization?.statefulCodeEnvironment,
    tokenCredits: balance?.tokenCredits,
  };
  /** Single-tenant deployments have no tenant, so their visitors carry no account. */
  if (!user.tenantId) {
    window.pendo?.identify({ visitor });
    return;
  }
  window.pendo?.identify({ visitor, account: { id: user.tenantId, tenantId: user.tenantId } });
}

/** Starts a fresh anonymous visitor so the next sign-in is not attributed to this one. */
export function clearPendo(): void {
  window.pendo?.clearSession?.();
}
