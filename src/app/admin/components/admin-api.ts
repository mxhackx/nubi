/* ============================================================
   ADMIN — APPELS API

   Toutes les pages du back-office passent par ici. La session
   vit dans un cookie même origine : fetch l'envoie tout seul,
   il n'y a rien à transmettre.
============================================================ */

export type AdminFetchOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  formData?: FormData;
};

export class AdminApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "AdminApiError";
    this.status = status;
  }
}

/* Les projections renvoyées par /api (voir src/lib/media/reference.ts). */
export type MediaSummary = {
  id: string;
  url: string;
  alt: string | null;
  width: number | null;
  height: number | null;
};

function failureMessage(payload: unknown, status: number) {
  const message =
    payload &&
    typeof payload === "object" &&
    "message" in payload &&
    typeof (payload as { message: unknown }).message === "string"
      ? (payload as { message: string }).message
      : null;

  if (status === 401) {
    return "Session expirée. Reconnectez-vous pour continuer.";
  }

  if (status === 403) {
    return "Ce compte n'a pas accès à cette modification.";
  }

  if (status === 404) {
    return message ?? "L'élément a été supprimé ailleurs.";
  }

  return message ?? `La demande a été refusée (${status}).`;
}

export async function adminFetch<T>(
  path: string,
  options: AdminFetchOptions = {}
): Promise<T> {
  const method = options.method ?? "GET";

  const response = await fetch(path, {
    method,
    cache: "no-store",
    ...(method === "GET"
      ? {}
      : {
          ...(options.formData
            ? { body: options.formData }
            : {
                headers: {
                  "Content-Type": "application/json",
                },
                body:
                  options.body === undefined
                    ? "{}"
                    : JSON.stringify(options.body),
              }),
        }),
  });

  /* Certaines routes répondent 204 ou renvoient du texte en cas d'erreur. */
  const payload: unknown = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    throw new AdminApiError(
      failureMessage(payload, response.status),
      response.status
    );
  }

  return payload as T;
}

export function errorMessage(error: unknown) {
  if (error instanceof AdminApiError) {
    return error.message;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Une erreur est survenue.";
}
