export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown> & {
    total?: number;
    page?: number;
    per_page?: number;
    limit?: number;
    last_page?: number;
  };
}

export class ApiError extends Error {
  status: number;
  errors: unknown;
  /** Kode tetap dari backend (mis. ACTIVE_TICKET_LIMIT). Kosong selama backend belum mengirimnya. */
  code: string | null;
  /** ID permintaan untuk mencari baris log di server. */
  requestId: string | null;

  constructor(
    message: string,
    status = 500,
    errors: unknown = null,
    code: string | null = null,
    requestId: string | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.code = code;
    this.requestId = requestId;
  }
}
