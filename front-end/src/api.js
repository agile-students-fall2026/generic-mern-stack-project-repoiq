function sessionExpired() {
  window.dispatchEvent(new Event("session-expired"));
  throw new DOMException("Please log in again.", "AbortError");
}

export async function authFetch(url, options = {}) {
  const token = sessionStorage.getItem("token");

  if (!token) sessionExpired();

  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  if (options.signal?.aborted || sessionStorage.getItem("token") !== token) {
    throw new DOMException("Request cancelled.", "AbortError");
  }

  if (response.status === 401) sessionExpired();

  return response;
}
