export type Language = 'en' | 'te';

export type UserType = 'rural' | 'urban';

export type UserRole = 'citizen' | 'officer';

export type ScreenId =
  | 'login'
  | 'register'
  | 'home'
  | 'issues'
  | 'report'
  | 'detail'
  | 'profile';

export type IssueStatus =
  | 'reported'
  | 'verified'
  | 'forwarded'
  | 'in_progress'
  | 'resolved'
  | 'rejected';

export type IssueSeverity = 'low' | 'medium' | 'high';

export type ReportedFor = 'self' | 'parents' | 'neighbor' | 'other';

export interface LocationSelection {
  locationType: UserType;
  stateId: string;
  districtId: string;
  mandalId?: string;
  villageId?: string;
  cityId?: string;
  areaId?: string;
  pincode: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  userType: UserType;
  language: Language;
  location: LocationSelection;
}

export interface LocationNode {
  id: string;
  type: 'state' | 'district' | 'mandal' | 'village' | 'city' | 'area';
  name: string;
  nameTe: string;
  parentId: string | null;
  lgdCode: string;
  pincodes?: string[];
}

export interface DistrictMapPoint {
  id: string;
  name: string;
  nameTe: string;
  region: 'North Andhra' | 'Coastal Andhra' | 'Rayalaseema';
  /** Normalized 0..1000 X coordinate on the AP SVG canvas */
  x: number;
  /** Normalized 0..760 Y coordinate on the AP SVG canvas */
  y: number;
  hub?: boolean;
  /** Approximate polygon vertices in SVG space for district highlight */
  zoneRadius: number;
  color: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  nameTe: string;
  ruralAuthority: string;
  ruralAuthorityTe: string;
  urbanAuthority: string;
  urbanAuthorityTe: string;
  subCategories: {
    id: string;
    name: string;
    nameTe: string;
  }[];
}

export interface IssueUpdate {
  id: string;
  status: IssueStatus;
  note: string;
  noteTe?: string;
  changedBy: string;
  changedByRole: UserRole;
  changedAt: string;
}

export interface IssueComment {
  id: string;
  userId: string;
  authorName: string;
  authorRole: UserRole;
  text: string;
  createdAt: string;
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  subCategoryId: string;
  severity: IssueSeverity;
  status: IssueStatus;
  reportedFor: ReportedFor;
  beneficiaryName?: string;
  anonymous: boolean;
  createdBy: string;
  reporterDisplayName: string;
  createdAt: string;
  updatedAt: string;
  location: LocationSelection;
  locationSource: 'profile' | 'custom';
  geo: { lat: number; lng: number; gpsMismatch?: boolean };
  mediaLabels: string[];
  supportCount: number;
  supportedByMe?: boolean;
  updates: IssueUpdate[];
  comments: IssueComment[];
}
