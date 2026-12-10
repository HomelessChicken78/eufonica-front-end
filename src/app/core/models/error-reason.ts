import { CommonErrorReason } from './common-error-reason';
import { AuthErrorReason } from '../../auth/models/auth-error-reason';
import { EngagementErrorReason } from '../../engagement/models/engagement-error-reason';

export type ErrorReason = CommonErrorReason | AuthErrorReason | EngagementErrorReason;
