/**
 * The Cloudflare bindings this Worker uses (see wrangler.jsonc), typed by hand so the project needs no
 * extra type package. Only the parts of D1 that the code calls are described.
 */
export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta?: { changes?: number };
}
export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<D1Result>;
}
export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<D1Result[]>;
}

export interface Env {
  /** The built site (the /out folder). */
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** Orders database. */
  DB: D1Database;
  /** Admin panel password (secret). The panel stays locked until it is set. */
  ADMIN_PASSWORD?: string;
  /** Optional extra secret for signing admin sessions. */
  SESSION_SECRET?: string;
  /** Optional new-order notifications: Telegram bot… */
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  /** …and/or email through Resend (resend.com, free plan). */
  RESEND_API_KEY?: string;
  NOTIFY_EMAIL?: string;
  /** Web Push (phone alerts for new orders): the public key (a var in wrangler.jsonc)… */
  VAPID_PUBLIC_KEY?: string;
  /** …and its private key as a JWK (a secret). */
  VAPID_PRIVATE_JWK?: string;
}

export interface Ctx {
  waitUntil(promise: Promise<unknown>): void;
}
