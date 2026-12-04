import { CommonErrorReason } from './common-error-reason';

export interface ValidationErrorResponse {
  errors: Record<string, string>;
  timestamp: string;
  status: number;
  reason?: CommonErrorReason;
}
