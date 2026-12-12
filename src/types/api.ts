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

  constructor(message: string, status = 500, errors: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}
