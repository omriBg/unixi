import Constants from 'expo-constants';
import { NativeModules, Platform } from 'react-native';
import type { User, ValidateResponse } from '../types/user';

/** Mock API default port (see unixi_mobile_mock_api / main.py). */
const DEFAULT_API_PORT = 8080;

function hostFromHostUri(hostUri: string): string | undefined {
  const host = hostUri.split(':')[0]?.trim();
  if (!host || host === 'localhost' || host === '127.0.0.1') {
    return undefined;
  }
  return host;
}

/**
 * Expo Go exposes `debuggerHost` (e.g. 10.0.0.12:8081). Dev builds expose `hostUri`.
 * This is more reliable than `SourceCode.scriptURL` inside Expo Go.
 */
function getDevApiBaseUrlFromExpoConstants(): string | undefined {
  if (!__DEV__) {
    return undefined;
  }
  try {
    const expoConfig = Constants.expoConfig as { hostUri?: string } | null | undefined;
    const hostUri = expoConfig?.hostUri ?? Constants.expoGoConfig?.debuggerHost;
    if (!hostUri || typeof hostUri !== 'string') {
      return undefined;
    }
    const host = hostFromHostUri(hostUri);
    if (!host) {
      return undefined;
    }
    return `http://${host}:${DEFAULT_API_PORT}`;
  } catch {
    return undefined;
  }
}

/**
 * In dev, the JS bundle URL points at Metro on the same machine as the mock API
 * (e.g. http://10.0.0.12:8081/...). On a physical iOS device, `localhost` is the
 * phone itself, so we derive the host from the packager URL when possible.
 */
function getDevApiBaseUrlFromPackager(): string | undefined {
  if (!__DEV__) {
    return undefined;
  }
  try {
    const scriptURL = NativeModules.SourceCode?.scriptURL as string | undefined;
    if (!scriptURL || typeof scriptURL !== 'string') {
      return undefined;
    }
    const match = scriptURL.match(/^https?:\/\/([^:?/]+)(?::\d+)?/);
    if (!match) {
      return undefined;
    }
    const host = match[1];
    if (host === 'localhost' || host === '127.0.0.1') {
      return undefined;
    }
    return `http://${host}:${DEFAULT_API_PORT}`;
  } catch {
    return undefined;
  }
}

const defaultBaseUrl =
  getDevApiBaseUrlFromExpoConstants() ??
  getDevApiBaseUrlFromPackager() ??
  (Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080');

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? defaultBaseUrl;

const REQUEST_TIMEOUT_MS = 30_000;

function assertHttpsInProduction(baseUrl: string) {
  if (__DEV__) {
    return;
  }
  const lower = baseUrl.trim().toLowerCase();
  if (lower.startsWith('http://')) {
    throw new Error('API base URL must use HTTPS in release builds');
  }
}

async function fetchWithTimeout(
  input: string,
  init: RequestInit | undefined,
  timeoutMs: number = REQUEST_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') {
      throw new Error('Request timed out');
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

function formatFastApiDetail(detail: unknown): string | undefined {
  if (typeof detail === 'string') {
    return detail;
  }
  if (detail && typeof detail === 'object' && !Array.isArray(detail) && 'error' in detail) {
    const err = (detail as { error?: unknown }).error;
    return typeof err === 'string' ? err : undefined;
  }
  if (Array.isArray(detail)) {
    const first = detail[0] as { msg?: unknown } | undefined;
    return typeof first?.msg === 'string' ? first.msg : undefined;
  }
  return undefined;
}

type ResolveQrRequest = {
  qr_token: string;
};

type ValidateAuthRequest = {
  user_id: string;
  password: string;
};

type RequestConfig = {
  baseUrl?: string | null;
  appId?: string | null;
};

function normalizeBaseUrl(baseUrl?: string | null) {
  const url = (baseUrl ?? API_BASE_URL).trim().replace(/\/+$/, '');
  assertHttpsInProduction(url);
  return url;
}

async function parseResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = data?.detail;
    const message =
      formatFastApiDetail(detail) ??
      (typeof detail === 'object' && detail !== null && !Array.isArray(detail)
        ? JSON.stringify(detail)
        : undefined) ??
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data as T;
}

export async function resolveQrToken(payload: ResolveQrRequest, config?: RequestConfig): Promise<User> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (config?.appId) {
    headers['x-app-id'] = config.appId;
  }

  const response = await fetchWithTimeout(`${normalizeBaseUrl(config?.baseUrl)}/qr/resolve`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  return parseResponse<User>(response);
}

export async function validatePassword(
  payload: ValidateAuthRequest,
  config?: RequestConfig
): Promise<ValidateResponse> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (config?.appId) {
    headers['x-app-id'] = config.appId;
  }

  const response = await fetchWithTimeout(`${normalizeBaseUrl(config?.baseUrl)}/auth/validate`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  return parseResponse<ValidateResponse>(response);
}

/**
 * GET /health — returns true if the server responds with a success status.
 */
export async function fetchHealth(config?: RequestConfig): Promise<boolean> {
  const headers: Record<string, string> = {};
  if (config?.appId) {
    headers['x-app-id'] = config.appId;
  }

  try {
    const base = normalizeBaseUrl(config?.baseUrl);
    const response = await fetchWithTimeout(`${base}/health`, {
      method: 'GET',
      headers: Object.keys(headers).length ? headers : undefined,
    });
    return response.ok;
  } catch {
    return false;
  }
}

export { API_BASE_URL };
