function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL;
}

export class ApiError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

function extractErrorMessage(payload: unknown) {
  if (typeof payload === "object" && payload !== null) {
    const maybeMessage = (payload as { message?: unknown }).message;

    if (typeof maybeMessage === "string") {
      return maybeMessage;
    }

    if (Array.isArray(maybeMessage)) {
      return maybeMessage.filter((item): item is string => typeof item === "string").join(", ");
    }
  }

  return "Something went wrong. Please try again.";
}

export async function apiRequest<TResponse>(path: string, init: RequestInit = {}) {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    throw new Error("NEXT_PUBLIC_API_BASE_URL is not configured.");
  }

  const response = await fetch(new URL(path, apiBaseUrl).toString(), {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  const isJson = response.headers.get("content-type")?.includes("application/json");
  const payload = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(extractErrorMessage(payload), response.status, payload);
  }

  return payload as TResponse;
}

export function createGoogleAuthUrl(userType: "TALENT" | "COMPANY", redirectTo = "/auth/callback") {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return "#";
  }

  const url = new URL("/v1/auth/google", apiBaseUrl);
  url.searchParams.set("userType", userType);
  url.searchParams.set("redirectTo", redirectTo);
  return url.toString();
}
