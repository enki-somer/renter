export const PRIVACY_POLICY_PATH = '/privacy';
export const TERMS_OF_USE_PATH = '/terms';

export function privacyPolicyUrl(origin?: string): string {
  if (origin) return `${origin.replace(/\/$/, '')}${PRIVACY_POLICY_PATH}`;
  return PRIVACY_POLICY_PATH;
}

export function termsOfUseUrl(origin?: string): string {
  if (origin) return `${origin.replace(/\/$/, '')}${TERMS_OF_USE_PATH}`;
  return TERMS_OF_USE_PATH;
}
