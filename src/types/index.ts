export type UserRole = 'Admin' | 'Clinician' | 'Viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  institution: string;
  title: string;
  avatarUrl?: string;
  mfaEnabled: boolean;
  status: 'Active' | 'Suspended';
  lastLogin?: string;
}

export type OAStatus = 'OA' | 'Non-OA' | 'Unknown';
export type AffectedKnee = 'Left' | 'Right' | 'Bilateral';
export type SexCategory = 'Male' | 'Female' | 'Other';
export type AgeGroup = '<40' | '40-55' | '55-70' | '70+';

export interface Patient {
  id: string;
  customId: string;
  fullName: string;
  dob: string;
  age: number;
  sex: SexCategory;
  oaStatus: OAStatus;
  affectedKnee: AffectedKnee;
  contactNumber?: string;
  referringPhysician: string;
  bmi?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  isArchived?: boolean;
  createdByUserId?: string;
  createdByEmail?: string;
}

export interface SegmentationPoint {
  x: number;
  y: number;
}

export interface SegmentationPolygon {
  id: string;
  label: 'Femur' | 'Tibia' | 'Medial Meniscus';
  points: SegmentationPoint[];
  color: string;
  confidence: number;
}

export interface MeasurementResult {
  meniscusThicknessMidpoint: number; // mm
  meniscusThicknessAnteriorHorn: number; // mm
  meniscusThicknessPosteriorHorn: number; // mm
  femoralMLWidth: number; // mm
  femoralAPDimension: number; // mm
  tibialMLWidth: number; // mm
  tibialAPDimension: number; // mm
}

export interface AnalysisSession {
  id: string;
  patientId: string;
  createdAt: string;
  imagingDate: string;
  modality: 'X-Ray' | 'MRI' | 'CT';
  viewType: 'AP' | 'Lateral' | 'Both';
  status: 'Completed' | 'Processing' | 'Failed';
  trackingStep?: string;
  trackingStatus?: 'Pending' | 'In Progress' | 'Completed' | 'Alert Flagged';
  imageUrls: string[];
  notes?: string;
  confidenceScores: {
    femur: number;
    tibia: number;
    medialMeniscus: number;
  };
  polygons: SegmentationPolygon[];
  measurements: MeasurementResult;
  aiNarrative?: string;
  comparativeNarrative?: string;
  implantNarrative?: string;
  modulesSelected: string[];
}

export interface ImplantSpec {
  id: string;
  manufacturer: string;
  modelName: string;
  componentType: 'Femoral' | 'Tibial' | 'Both';
  sizeLabel: string;
  femoralMLWidth: number; // mm
  femoralAPDimension: number; // mm
  tibialMLWidth: number; // mm
  tibialAPDimension: number; // mm
  material: string;
  notes?: string;
  status: 'Active' | 'Inactive';
}

export interface ImplantRecommendation {
  implant: ImplantSpec;
  matchScore: number; // 0 - 100
  fitCategory: 'Excellent' | 'Acceptable' | 'Borderline';
  compatibilityRationale: string;
}

export interface ClinicalReport {
  id: string;
  patientId: string;
  analysisId: string;
  generatedAt: string;
  clinicianName: string;
  summary: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'Analysis Complete' | 'Report Ready' | 'Low Confidence Alert' | 'System Notice';
  read: boolean;
  targetRoute?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userName: string;
  userEmail: string;
  action: 'Login' | 'Upload' | 'Analysis Run' | 'Report Generation' | 'Record Edit' | 'Delete' | 'User Invite' | 'Implant Edit';
  resource: string;
  ipAddress: string;
  status: 'Success' | 'Failed' | 'Warning';
}
