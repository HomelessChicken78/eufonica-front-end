import { CommonErrorReason } from './common-error-reason';
import { AuthErrorReason } from '../../auth/models/auth-error-reason';
import { EngagementErrorReason } from '../../engagement/models/engagement-error-reason';
import { CatalogErrorReason } from '../../catalog/models/catalog-error-reason';

export type ErrorReason =
  | CommonErrorReason
  | AuthErrorReason
  | EngagementErrorReason
  | CatalogErrorReason;
