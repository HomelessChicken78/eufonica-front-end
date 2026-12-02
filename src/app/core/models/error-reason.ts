import { CommonErrorReason } from './common-error-reason';
import { AuthErrorReason } from '../../auth/models/auth-error-reason';

export type ErrorReason = CommonErrorReason | AuthErrorReason;
