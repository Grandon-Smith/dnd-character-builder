const DEFAULT_API_ORIGIN = 'http://localhost:3000';

function normalizeConfiguredApiUrl() {
  const configured =
    import.meta.env.VITE_API_URL ??
    import.meta.env.VITE_API_URL_DEV ??
    DEFAULT_API_ORIGIN;
  const trimmed = String(configured || '').trim();

  return trimmed || DEFAULT_API_ORIGIN;
}

function stripTrailingSlashes(value) {
  return String(value).replace(/\/+$/, '');
}

function stripApiSuffix(value) {
  return String(value).replace(/\/api(?:\/(auth|character|reference))?$/i, '');
}

function getApiOrigin() {
  const normalized = normalizeConfiguredApiUrl();
  return stripApiSuffix(stripTrailingSlashes(normalized));
}

export function buildApiPath(scope) {
  const normalizedScope = String(scope || '').replace(/^\/+|\/+$/g, '');
  const origin = getApiOrigin();

  return `${origin}/api/${normalizedScope}`;
}

export function getAssetBaseUrl() {
  return getApiOrigin();
}
