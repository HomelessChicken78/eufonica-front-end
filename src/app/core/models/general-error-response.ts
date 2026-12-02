import { ErrorReason } from './error-reason';

export interface GeneralErrorResponse {
  message: string;
  timestamp: string;
  status: number;
  reason?: ErrorReason;
}
