import axios, {
  AxiosInstance,
  InternalAxiosRequestConfig,
  AxiosResponse,
} from "axios";
import { guestRequestResult } from './guestSession';
import { hasUiDictionary } from '@/components/languages/uiCopy';

interface GenericResponse<T = any> {
  success: boolean;
  status?: number;
  returnCode?: number;
  message?: string;
  returnMessage?: string;
  data?: T;
  returnData?: T;
}

interface PostRequestOptions {
  includeLanguage?: boolean;
  timeout?: number;
  /**
   * Send this login's token instead of the current browser token. Used when
   * reconciling onboarding after an account switch where an in-flight request
   * must not silently adopt the newer login.
   */
  authorizationToken?: string;
}

// Backend origin used for all API calls.
// Resolution order (highest priority first):
//   1. VITE_API_URL — explicit override via .env / CI / runtime (recommended)
//   2. Local dev backend while running `npm run dev` / `vite` (Vite sets DEV=true)
//   3. Production backend (deployed / preview / production builds)
const getBaseURL = () => {
  if (import.meta.env.VITE_SAME_ORIGIN_API === "true") return "/api";
  const configured = import.meta.env.VITE_API_URL;
  if (configured) return configured.replace(/\/+$/, "");

  if (import.meta.env.DEV) {
    return "http://localhost:5001";
  }
  return "https://exegesisbackend-production.up.railway.app";
};

const BASE_URL = getBaseURL();

// Visible in the browser console + on-screen so it's never ambiguous where
// requests are going (dev vs production). Useful for the "wrong backend" bug.
export const API_BASE_URL = BASE_URL;
export const USE_WEB_SESSION = BASE_URL === "/api";
export const TOKEN_KEY = "auth_token";
export const USER_KEY = "user_data";

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Throttle for the "subscription expired" prompt (ms). Prevents a storm of
// toasts/redirects when several gated requests fail at once, while still
// reminding the user again if they ignore the prompt.
const SUBSCRIPTION_EXPIRED_COOLDOWN_MS = 90000;
let lastSubscriptionExpiredAt = 0;

// Request interceptor
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    // An explicit token wins so account-reconciliation requests cannot be
    // re-pointed at a different login while they are in flight.
    if (USE_WEB_SESSION) {
      const session = config.headers.get("X-Web-Session") || localStorage.getItem(TOKEN_KEY);
      if (typeof session === "string" && session.startsWith("web.")) config.headers.set("X-Web-Session", session);
      else config.headers.delete("X-Web-Session");
      config.headers.delete("Authorization");
      return config;
    }
    const explicitToken = config.headers?.Authorization;
    const token = explicitToken ? String(explicitToken) : localStorage.getItem(TOKEN_KEY);
    if (token && config.headers) {
      config.headers.Authorization = token.startsWith("Bearer ")
        ? token
        : `Bearer ${token}`;
    }
    if (import.meta.env.DEV) console.log("🚀 Request:", config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse<GenericResponse>) => {
    const data = response.data;
    // Skip binary responses (ArrayBuffer, Blob) — the interceptor
    // would otherwise corrupt them by writing JSON properties onto the buffer.
    if (data instanceof ArrayBuffer || data instanceof Blob) {
      return response;
    }
    if (data.returnCode === undefined) {
      data.returnCode = data.status ?? (data.success ? 200 : 400);
      data.returnMessage = data.returnMessage ?? data.message ?? "";
      if (data.returnData === undefined && data.data !== undefined) {
        data.returnData = data.data;
      }
    }
    return response;
  },
  (error) => {
    const responseData = error.response?.data;
    if (responseData && typeof responseData === 'object' && !Array.isArray(responseData)) {
      responseData.returnCode =
        responseData.returnCode ??
        responseData.status ??
        error.response?.status ??
        500;
      responseData.returnMessage =
        responseData.returnMessage ?? responseData.message ?? error.message;
      if (
        responseData.returnData === undefined &&
        responseData.data !== undefined
      ) {
        responseData.returnData = responseData.data;
      }
    }
    const originalRequest = error.config;
    const hasToken = originalRequest?.headers?.Authorization;
    const currentToken = localStorage.getItem(TOKEN_KEY);
    const isCurrentLogin = !!currentToken && (USE_WEB_SESSION
      ? originalRequest?.headers?.["X-Web-Session"] === currentToken
      : hasToken === `Bearer ${currentToken}`);
    if (error.response?.status === 401 && isCurrentLogin) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      console.error("Session Expired. Please login again.");
      window.dispatchEvent(new CustomEvent("session-expired"));
    }
    // Detect an expired subscription (backend returns 403 "Subscription expired"
    // from requireTier). Fire a global event once per cooldown window so the app
    // can notify the user and redirect them back to the subscription page.
    const isExpired =
      responseData &&
      (responseData.returnCode === 403 || responseData.status === 403) &&
      typeof responseData.returnMessage === "string" &&
      /expired/i.test(responseData.returnMessage);
    const now = Date.now();
    if (
      isExpired &&
      isCurrentLogin &&
      now - lastSubscriptionExpiredAt > SUBSCRIPTION_EXPIRED_COOLDOWN_MS
    ) {
      lastSubscriptionExpiredAt = now;
      window.dispatchEvent(new CustomEvent("subscription-expired", { detail: responseData }));
    }
    return Promise.reject(error);
  },
);

/**
 * Custom error class that includes backend returnMessage
 */export class ApiError extends Error {
  constructor(
    message: string,
    public returnCode?: number,
    public returnMessage?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * Active UI language sent to the backend.
 *
 * Installed UI copy disables Google DOM translation, so localized commentary is
 * requested in that mode; otherwise English is retained for the online
 * fallback. Scripture stays in its selected edition, independent of UI
 * language. Exported so bespoke callers (e.g. the TTS player, which posts audio
 * directly) send the same language as the rest of the API layer instead of
 * omitting it.
 */
export const getRequestLanguage = (): string => {
  const selectedLanguage = localStorage.getItem('exegesis-language') || 'en';
  return hasUiDictionary(selectedLanguage) ? selectedLanguage : 'en';
};

/**
 * Generic POST request function
 * @param controller Controller name (e.g., 'auth')
 * @param request Request name (e.g., 'login')
 * @param data Request body (default empty object)
 * @returns GenericResponse
 */
export const sendPostRequest = async <T = any>(
  controller: string,
  request: string,
  data: object = {},
  options: PostRequestOptions = {},
): Promise<GenericResponse<T>> => {
  const guestResult = options.authorizationToken ? null : guestRequestResult(controller, request);
  if (guestResult) return guestResult as GenericResponse<T>;
  const measure = controller === "bible" && [
    "get-verse-explanation-for-edit", "add-verse-explanation", "get-admin-verses-explanations",
  ].includes(request);
  const startedAt = measure ? performance.now() : 0;
  try {
    const lang = getRequestLanguage();
    const headers: Record<string, string> = options.authorizationToken
      ? USE_WEB_SESSION ? { "X-Web-Session": options.authorizationToken } : { Authorization: `Bearer ${options.authorizationToken}` }
      : {};
    const response = await api.post<GenericResponse<T>>(
      `/${controller}/${request}`,
      options.includeLanguage === false ? data : { ...data, lang },
      {
        ...(options.timeout === undefined ? {} : { timeout: options.timeout }),
        ...(Object.keys(headers).length ? { headers } : {}),
      },
    );
    return response.data;
  } catch (error: any) {
    if (error.response) {
      const serverResponse = error.response.data;
      if (serverResponse && serverResponse.returnCode !== undefined) {
        return serverResponse;
      }
    }
    const serverResponse = error.response?.data;
    const serverMessage =
      serverResponse?.returnMessage ?? serverResponse?.message ?? error.message;
    const serverCode = serverResponse?.returnCode ?? serverResponse?.status;
    console.error(`❌ POST ${controller}/${request} failed`, serverMessage);
    return { returnCode: serverCode || 500, returnMessage: serverMessage, success: false };
  } finally {
    if (measure) {
      const name = `api.bible.${request}`;
      performance.clearMeasures?.(name);
      performance.measure?.(name, { start: startedAt });
    }
  }
};

/**
 * Generic GET request function
 */
export const sendGetRequest = async <T = any>(
  controller: string,
  request: string,
  params?: object,
): Promise<GenericResponse<T>> => {
  try {
    const response = await api.get<GenericResponse<T>>(
      `/${controller}/${request}`,
      { params: { ...params, lang: getRequestLanguage() } },
    );
    return response.data;
  } catch (error: any) {
    const serverResponse = error.response?.data;
    const serverMessage =
      serverResponse?.message ?? serverResponse?.returnMessage ?? error.message;
    const serverCode = serverResponse?.status ?? serverResponse?.returnCode;
    console.error(`❌ GET ${controller}/${request} failed`, serverMessage);
    throw new ApiError(serverMessage, serverCode, serverMessage);
  }
};

export default api;
