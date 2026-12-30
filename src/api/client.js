// The ONLY place the server address is set.
//
//  • Phone with Expo Go: your laptop's Wi-Fi IP, e.g. http://192.168.1.15:5000
//    (run `npm run dev` in /server; it prints the right address).
//  • Android emulator:  http://10.0.2.2:5000
//  • iOS simulator / web on the same laptop: http://localhost:5000
//
// You can also set EXPO_PUBLIC_API_URL in a .env file in the project root
// instead of editing this line. "localhost" on a phone means the PHONE, not your laptop.
export const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://aala-wraps-api.onrender.com';

// Free hosting sleeps when idle; the first request can take up to a minute to wake it.
const TIMEOUT_MS = 60000;

let authToken = null;
let onUnauthorized = null;

// AuthContext calls these so every request automatically carries the token.
export const setAuthToken = (token) => {
  authToken = token;
};
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 = could not reach the server
    this.data = data;
  }
}

/**
 * Sends a request to the server.
 * - adds the JSON header, and "Authorization: Bearer <token>" when logged in
 * - parses the JSON response
 * - throws ApiError with the SERVER's message when the request fails
 */
const MAX_MESSAGE = 160;
function friendlyMessage(message, status) {
  if (typeof message === 'string' && message.trim()) {
    const m = message.trim();
    return m.length > MAX_MESSAGE ? `${m.slice(0, MAX_MESSAGE)}…` : m;
  }
  if (status === 413) return 'The photo is too large. Choose a smaller one.';
  if (status >= 500) return 'The server had a problem. Please try again.';
  return `Request failed (${status})`;
}

export async function request(path, { method = 'GET', body, token = authToken } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (error) {
    const message =
      error.name === 'AbortError'
        ? 'The server took too long to answer. It may be waking up — please try again in a moment.'
        : `Can't reach the server (${BASE_URL}). Check your internet connection and try again.`;
    throw new ApiError(message, 0);
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  const isJson = (response.headers.get('content-type') || '').includes('application/json');
  let data = null;
  if (text && isJson) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    // Expired or invalid token: log the user out (but not for a failed login attempt).
    if (response.status === 401 && token && onUnauthorized) onUnauthorized();
    // SAFETY: only show the server's own short JSON message. Anything else (an HTML page,
    // a proxy reply, a huge body) is never shown, so the screen can't freeze on giant text.
    throw new ApiError(friendlyMessage(data?.message, response.status), response.status, data);
  }
  if (!isJson) throw new ApiError(`Unexpected reply from the server at ${BASE_URL}. Is the address right?`, response.status);
  return data;
}

export const api = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
};

export default api;
