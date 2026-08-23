import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { insforgeDb } from '../services/insforgeService';
import { calculateMeasurementsFromPolygons } from '../services/mask2formerService';
import { 
  User, Patient, AnalysisSession, ImplantSpec, SystemNotification, AuditLogEntry, ClinicalReport, SegmentationPolygon 
} from '../types';

interface AppState {
  // User & Auth
  currentUser: User | null;
  users: User[];
  setCurrentUser: (user: User | null) => void;
  updateUserRole: (userId: string, newRole: User['role']) => void;
  addUser: (user: Omit<User, 'id'>) => void;

  // Patients
  patients: Patient[];
  addPatient: (patient: Omit<Patient, 'id' | 'customId' | 'createdAt' | 'updatedAt'>) => Patient;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  archivePatient: (id: string) => void;
  syncFromInsforgeDb: () => Promise<void>;

  // Analysis Sessions
  analyses: AnalysisSession[];
  currentAnalysis: AnalysisSession | null;
  setCurrentAnalysis: (analysis: AnalysisSession | null) => void;
  createAnalysis: (patientId: string, modality: AnalysisSession['modality'], viewType: AnalysisSession['viewType'], imageUrls: string[], notes?: string) => AnalysisSession;
  updatePolygons: (analysisId: string, polygons: SegmentationPolygon[]) => void;
  addClinicianNote: (analysisId: string, noteText: string) => void;

  // Implants Catalog (Admin)
  implants: ImplantSpec[];
  addImplant: (implant: Omit<ImplantSpec, 'id'>) => void;
  updateImplant: (id: string, updates: Partial<ImplantSpec>) => void;
  toggleImplantStatus: (id: string) => void;
  bulkImportImplants: (newImplants: Omit<ImplantSpec, 'id'>[]) => void;

  // Reports
  reports: ClinicalReport[];
  createReport: (patientId: string, analysisId: string, summary: string) => ClinicalReport;

  // Notifications
  notifications: SystemNotification[];
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  clearAllNotifications: () => void;

  // Audit Logs
  auditLogs: AuditLogEntry[];
  addAuditLog: (action: AuditLogEntry['action'], resource: string, status?: AuditLogEntry['status']) => void;
}

// Initial Mock Data
const INITIAL_USERS: User[] = [
  {
    id: 'usr-1',
    name: 'Dr. Sarah Jenkins',
    email: 's.jenkins@medknee-ortho.org',
    role: 'Clinician',
    institution: 'St. Jude Orthopedic Center',
    title: 'Lead Orthopedic Surgeon',
    avatarUrl: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=150&auto=format&fit=crop&q=80',
    mfaEnabled: true,
    status: 'Active',
    lastLogin: '2026-08-22 09:14',
  },
  {
    id: 'usr-2',
    name: 'Dr. Marcus Vance',
    email: 'm.vance@medknee-ortho.org',
    role: 'Admin',
    institution: 'Metropolitan Medical Center',
    title: 'Chief Medical Information Officer',
    avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
    mfaEnabled: true,
    status: 'Active',
    lastLogin: '2026-08-22 08:30',
  },
  {
    id: 'usr-3',
    name: 'Dr. Elena Rostova',
    email: 'e.rostova@medknee-ortho.org',
    role: 'Viewer',
    institution: 'Central Clinical Research Lab',
    title: 'Musculoskeletal Radiologist',
    mfaEnabled: false,
    status: 'Active',
    lastLogin: '2026-08-21 14:20',
  }
];

const INITIAL_PATIENTS: Patient[] = [
  {
    id: 'pat-101',
    customId: 'MK-2026-084',
    fullName: 'Robert Henderson',
    dob: '1961-04-12',
    age: 65,
    sex: 'Male',
    oaStatus: 'OA',
    affectedKnee: 'Right',
    contactNumber: '+1 (555) 234-8901',
    referringPhysician: 'Dr. Alan Grant',
    bmi: 28.4,
    notes: 'Grade III osteoarthritis in medial compartment. Persistent pain during weight bearing.',
    createdAt: '2026-08-10',
    updatedAt: '2026-08-20',
  },
  {
    id: 'pat-102',
    customId: 'MK-2026-092',
    fullName: 'Eleanor Vance',
    dob: '1973-11-28',
    age: 52,
    sex: 'Female',
    oaStatus: 'OA',
    affectedKnee: 'Left',
    contactNumber: '+1 (555) 876-1234',
    referringPhysician: 'Dr. Sarah Jenkins',
    bmi: 25.1,
    notes: 'Prior meniscectomy 5 years ago. Progressive joint space narrowing.',
    createdAt: '2026-08-15',
    updatedAt: '2026-08-21',
  },
  {
    id: 'pat-103',
    customId: 'MK-2026-105',
    fullName: 'David Miller',
    dob: '1988-07-04',
    age: 38,
    sex: 'Male',
    oaStatus: 'Non-OA',
    affectedKnee: 'Left',
    contactNumber: '+1 (555) 432-9087',
    referringPhysician: 'Dr. Marcus Vance',
    bmi: 23.8,
    notes: 'Sports injury during marathon training. Rule out acute meniscal tear.',
    createdAt: '2026-08-18',
    updatedAt: '2026-08-18',
  },
  {
    id: 'pat-104',
    customId: 'MK-2026-118',
    fullName: 'Sophia Martinez',
    dob: '1958-02-19',
    age: 68,
    sex: 'Female',
    oaStatus: 'OA',
    affectedKnee: 'Bilateral',
    contactNumber: '+1 (555) 901-4567',
    referringPhysician: 'Dr. Sarah Jenkins',
    bmi: 30.2,
    notes: 'Severe bilateral osteoarthritis. Pre-operative assessment for right TKA.',
    createdAt: '2026-08-19',
    updatedAt: '2026-08-21',
  }
];

const SAMPLE_KNEE_IMAGE = "/sample_knee_xray.png";

const INITIAL_ANALYSES: AnalysisSession[] = [
  {
    id: 'an-501',
    patientId: 'pat-101',
    createdAt: '2026-08-20 11:30',
    imagingDate: '2026-08-20',
    modality: 'X-Ray',
    viewType: 'AP',
    status: 'Completed',
    imageUrls: [SAMPLE_KNEE_IMAGE],
    notes: 'Marked joint space loss on medial aspect with subchondral sclerosis.',
    confidenceScores: {
      femur: 96.8,
      tibia: 94.2,
      medialMeniscus: 87.5,
    },
    polygons: [
      {
        id: 'p-femur',
        label: 'Femur',
        color: '#0F9B8E',
        confidence: 96.8,
        points: [
          { x: 220, y: 80 }, { x: 380, y: 80 }, { x: 420, y: 140 },
          { x: 450, y: 220 }, { x: 430, y: 280 }, { x: 360, y: 310 },
          { x: 300, y: 270 }, { x: 240, y: 310 }, { x: 170, y: 280 },
          { x: 150, y: 220 }, { x: 180, y: 140 }
        ]
      },
      {
        id: 'p-tibia',
        label: 'Tibia',
        color: '#2E6DA4',
        confidence: 94.2,
        points: [
          { x: 160, y: 350 }, { x: 250, y: 335 }, { x: 300, y: 360 },
          { x: 350, y: 335 }, { x: 440, y: 350 }, { x: 420, y: 440 },
          { x: 360, y: 520 }, { x: 240, y: 520 }, { x: 180, y: 440 }
        ]
      },
      {
        id: 'p-meniscus',
        label: 'Medial Meniscus',
        color: '#F5A623',
        confidence: 87.5,
        points: [
          { x: 175, y: 310 }, { x: 235, y: 315 }, { x: 245, y: 332 },
          { x: 170, y: 338 }
        ]
      }
    ],
    measurements: {
      meniscusThicknessMidpoint: 3.42,
      meniscusThicknessAnteriorHorn: 4.10,
      meniscusThicknessPosteriorHorn: 3.15,
      femoralMLWidth: 76.85,
      femoralAPDimension: 62.40,
      tibialMLWidth: 72.10,
      tibialAPDimension: 48.30,
    },
    aiNarrative: 'Anatomical segmentation reveals moderate reduction in medial meniscus body thickness (3.42 mm vs. 5.10 mm non-OA population mean). Femoral condylar width measures 76.85 mm with symmetrical condylar ratio. Tibial plateau ML dimension measures 72.10 mm.',
    comparativeNarrative: 'The patient\'s medial meniscus thickness falls in the 18th percentile when compared against age-matched OA male cohorts (55-70 age group), demonstrating classic degenerative volume loss characteristic of symptomatic OA.',
    implantNarrative: 'Primary matching algorithm identifies Stryker Triathlon Size 5 (Femoral ML: 76.5mm, Tibial ML: 72.0mm) as the highest compatibility fit (96.8% match score) with minimal cortical mismatch risk.',
    modulesSelected: ['Medial Meniscus', 'Femoral Dimensions', 'Tibial Dimensions', 'Implant Matching', 'Comparative Analytics'],
  },
  {
    id: 'an-502',
    patientId: 'pat-102',
    createdAt: '2026-08-21 14:15',
    imagingDate: '2026-08-21',
    modality: 'MRI',
    viewType: 'Lateral',
    status: 'Completed',
    imageUrls: [SAMPLE_KNEE_IMAGE],
    notes: 'Prior meniscectomy patient. Severe medial meniscus volume loss.',
    confidenceScores: {
      femur: 98.2,
      tibia: 96.5,
      medialMeniscus: 91.8,
    },
    polygons: [
      {
        id: 'p-femur-102',
        label: 'Femur',
        color: '#0F9B8E',
        confidence: 98.2,
        points: [
          { x: 210, y: 75 }, { x: 370, y: 75 }, { x: 410, y: 135 },
          { x: 440, y: 215 }, { x: 420, y: 275 }, { x: 350, y: 305 },
          { x: 290, y: 265 }, { x: 230, y: 305 }, { x: 165, y: 275 },
          { x: 145, y: 215 }, { x: 175, y: 135 }
        ]
      },
      {
        id: 'p-tibia-102',
        label: 'Tibia',
        color: '#2E6DA4',
        confidence: 96.5,
        points: [
          { x: 155, y: 345 }, { x: 245, y: 330 }, { x: 295, y: 355 },
          { x: 345, y: 330 }, { x: 435, y: 345 }, { x: 415, y: 435 },
          { x: 355, y: 515 }, { x: 235, y: 515 }, { x: 175, y: 435 }
        ]
      },
      {
        id: 'p-meniscus-102',
        label: 'Medial Meniscus',
        color: '#F5A623',
        confidence: 91.8,
        points: [
          { x: 170, y: 312 }, { x: 220, y: 316 }, { x: 225, y: 326 },
          { x: 168, y: 330 }
        ]
      }
    ],
    measurements: {
      meniscusThicknessMidpoint: 2.10,
      meniscusThicknessAnteriorHorn: 2.52,
      meniscusThicknessPosteriorHorn: 1.93,
      femoralMLWidth: 73.40,
      femoralAPDimension: 59.80,
      tibialMLWidth: 69.80,
      tibialAPDimension: 46.10,
    },
    aiNarrative: 'Advanced meniscal height loss (2.10 mm vs 4.80 mm control) consistent with post-surgical meniscectomy changes. Severe joint space narrowing in medial compartment.',
    comparativeNarrative: 'Medial meniscus thickness falls into the 4th percentile for 52y female cohort.',
    implantNarrative: 'Best implant match: Zimmer Persona Size 4 (95.4% match score).',
    modulesSelected: ['Medial Meniscus', 'Femoral Dimensions', 'Tibial Dimensions', 'Implant Matching'],
  },
  {
    id: 'an-503',
    patientId: 'pat-103',
    createdAt: '2026-08-18 09:45',
    imagingDate: '2026-08-18',
    modality: 'MRI',
    viewType: 'AP',
    status: 'Completed',
    imageUrls: [SAMPLE_KNEE_IMAGE],
    notes: 'Non-OA patient with preserved joint space.',
    confidenceScores: {
      femur: 99.1,
      tibia: 98.4,
      medialMeniscus: 96.0,
    },
    polygons: [
      {
        id: 'p-femur-103',
        label: 'Femur',
        color: '#0F9B8E',
        confidence: 99.1,
        points: [
          { x: 230, y: 85 }, { x: 390, y: 85 }, { x: 430, y: 145 },
          { x: 460, y: 225 }, { x: 440, y: 285 }, { x: 370, y: 315 },
          { x: 310, y: 275 }, { x: 250, y: 315 }, { x: 180, y: 285 },
          { x: 160, y: 225 }, { x: 190, y: 145 }
        ]
      },
      {
        id: 'p-tibia-103',
        label: 'Tibia',
        color: '#2E6DA4',
        confidence: 98.4,
        points: [
          { x: 165, y: 355 }, { x: 255, y: 340 }, { x: 305, y: 365 },
          { x: 355, y: 340 }, { x: 445, y: 355 }, { x: 425, y: 445 },
          { x: 365, y: 525 }, { x: 245, y: 525 }, { x: 185, y: 445 }
        ]
      },
      {
        id: 'p-meniscus-103',
        label: 'Medial Meniscus',
        color: '#F5A623',
        confidence: 96.0,
        points: [
          { x: 180, y: 305 }, { x: 250, y: 310 }, { x: 260, y: 338 },
          { x: 175, y: 345 }
        ]
      }
    ],
    measurements: {
      meniscusThicknessMidpoint: 4.60,
      meniscusThicknessAnteriorHorn: 5.52,
      meniscusThicknessPosteriorHorn: 4.23,
      femoralMLWidth: 79.90,
      femoralAPDimension: 64.50,
      tibialMLWidth: 75.30,
      tibialAPDimension: 50.10,
    },
    aiNarrative: 'Healthy joint space preserved. Meniscus thickness measures 4.60 mm (within 78th percentile non-OA control range).',
    comparativeNarrative: 'Normal age-matched joint space.',
    implantNarrative: 'No surgical implant indicated.',
    modulesSelected: ['Medial Meniscus', 'Femoral Dimensions', 'Tibial Dimensions'],
  },
  {
    id: 'an-504',
    patientId: 'pat-104',
    createdAt: '2026-08-19 16:20',
    imagingDate: '2026-08-19',
    modality: 'X-Ray',
    viewType: 'Both',
    status: 'Completed',
    imageUrls: [SAMPLE_KNEE_IMAGE],
    notes: 'Bilateral OA evaluation.',
    confidenceScores: {
      femur: 94.5,
      tibia: 92.8,
      medialMeniscus: 83.2,
    },
    polygons: [
      {
        id: 'p-femur-104',
        label: 'Femur',
        color: '#0F9B8E',
        confidence: 94.5,
        points: [
          { x: 215, y: 82 }, { x: 375, y: 82 }, { x: 415, y: 142 },
          { x: 445, y: 222 }, { x: 425, y: 282 }, { x: 355, y: 312 },
          { x: 295, y: 272 }, { x: 235, y: 312 }, { x: 168, y: 282 },
          { x: 148, y: 222 }, { x: 178, y: 142 }
        ]
      },
      {
        id: 'p-tibia-104',
        label: 'Tibia',
        color: '#2E6DA4',
        confidence: 92.8,
        points: [
          { x: 158, y: 348 }, { x: 248, y: 333 }, { x: 298, y: 358 },
          { x: 348, y: 333 }, { x: 438, y: 348 }, { x: 418, y: 438 },
          { x: 358, y: 518 }, { x: 238, y: 518 }, { x: 178, y: 438 }
        ]
      },
      {
        id: 'p-meniscus-104',
        label: 'Medial Meniscus',
        color: '#F5A623',
        confidence: 83.2,
        points: [
          { x: 172, y: 308 }, { x: 238, y: 312 }, { x: 242, y: 334 },
          { x: 168, y: 340 }
        ]
      }
    ],
    measurements: {
      meniscusThicknessMidpoint: 3.80,
      meniscusThicknessAnteriorHorn: 4.56,
      meniscusThicknessPosteriorHorn: 3.50,
      femoralMLWidth: 75.10,
      femoralAPDimension: 61.20,
      tibialMLWidth: 70.90,
      tibialAPDimension: 47.50,
    },
    aiNarrative: 'Bilateral osteophytosis and joint space narrowing.',
    comparativeNarrative: 'Falls into 22nd percentile for female OA cohort.',
    implantNarrative: 'DePuy Attune Size 4 match score 94.8%.',
    modulesSelected: ['Medial Meniscus', 'Femoral Dimensions', 'Tibial Dimensions', 'Implant Matching'],
  }
];

const INITIAL_IMPLANTS: ImplantSpec[] = [
  {
    id: 'imp-1',
    manufacturer: 'Stryker',
    modelName: 'Triathlon TKA',
    componentType: 'Femoral',
    sizeLabel: 'Size 3',
    femoralMLWidth: 68.50,
    femoralAPDimension: 55.50,
    tibialMLWidth: 64.00,
    tibialAPDimension: 42.00,
    material: 'CoCr Alloy',
    notes: 'Single radius design for small anatomical femora.',
    status: 'Active'
  },
  {
    id: 'imp-2',
    manufacturer: 'Stryker',
    modelName: 'Triathlon TKA',
    componentType: 'Femoral',
    sizeLabel: 'Size 4',
    femoralMLWidth: 72.50,
    femoralAPDimension: 59.00,
    tibialMLWidth: 68.00,
    tibialAPDimension: 45.00,
    material: 'CoCr Alloy',
    notes: 'Single radius design. Superior patellofemoral tracking.',
    status: 'Active'
  },
  {
    id: 'imp-3',
    manufacturer: 'Stryker',
    modelName: 'Triathlon TKA',
    componentType: 'Femoral',
    sizeLabel: 'Size 5',
    femoralMLWidth: 76.50,
    femoralAPDimension: 62.50,
    tibialMLWidth: 72.00,
    tibialAPDimension: 48.00,
    material: 'CoCr Alloy',
    notes: 'Standard anatomical match for mid-to-large male femora.',
    status: 'Active'
  },
  {
    id: 'imp-4',
    manufacturer: 'Stryker',
    modelName: 'Triathlon TKA',
    componentType: 'Femoral',
    sizeLabel: 'Size 6',
    femoralMLWidth: 80.50,
    femoralAPDimension: 66.00,
    tibialMLWidth: 76.00,
    tibialAPDimension: 51.00,
    material: 'CoCr Alloy',
    notes: 'Large femoral condylar component with deep trochlear groove.',
    status: 'Active'
  },
  {
    id: 'imp-5',
    manufacturer: 'Zimmer Biomet',
    modelName: 'Persona Personalized Knee',
    componentType: 'Both',
    sizeLabel: 'Size 4 Medium',
    femoralMLWidth: 70.00,
    femoralAPDimension: 56.50,
    tibialMLWidth: 66.00,
    tibialAPDimension: 43.50,
    material: 'Ti-6Al-4V / CoCr',
    notes: 'Side-specific anatomic tibia for precise fit.',
    status: 'Active'
  },
  {
    id: 'imp-6',
    manufacturer: 'Zimmer Biomet',
    modelName: 'Persona Personalized Knee',
    componentType: 'Both',
    sizeLabel: 'Size 5 Medium',
    femoralMLWidth: 73.50,
    femoralAPDimension: 59.50,
    tibialMLWidth: 69.50,
    tibialAPDimension: 46.00,
    material: 'Ti-6Al-4V / CoCr',
    notes: 'Morphometric component sizing with anatomical subchondral coverage.',
    status: 'Active'
  },
  {
    id: 'imp-7',
    manufacturer: 'Zimmer Biomet',
    modelName: 'Persona Personalized Knee',
    componentType: 'Both',
    sizeLabel: 'Size 7 Medium',
    femoralMLWidth: 77.00,
    femoralAPDimension: 63.00,
    tibialMLWidth: 73.00,
    tibialAPDimension: 49.00,
    material: 'Zirconium / Ti-6Al-4V',
    notes: 'Morphometric component sizing with side-specific anatomic tibia.',
    status: 'Active'
  },
  {
    id: 'imp-8',
    manufacturer: 'Zimmer Biomet',
    modelName: 'Persona Personalized Knee',
    componentType: 'Both',
    sizeLabel: 'Size 8 Large',
    femoralMLWidth: 81.50,
    femoralAPDimension: 67.00,
    tibialMLWidth: 77.50,
    tibialAPDimension: 52.50,
    material: 'Zirconium / Ti-6Al-4V',
    notes: 'Extra-large morphometric component for tall male patients.',
    status: 'Active'
  },
  {
    id: 'imp-9',
    manufacturer: 'DePuy Synthes',
    modelName: 'Attune Knee System',
    componentType: 'Both',
    sizeLabel: 'Size 3',
    femoralMLWidth: 69.00,
    femoralAPDimension: 56.00,
    tibialMLWidth: 65.00,
    tibialAPDimension: 43.00,
    material: 'CoCr / Porocoat',
    notes: 'GRADIUS curve design for smooth flexion stability.',
    status: 'Active'
  },
  {
    id: 'imp-10',
    manufacturer: 'DePuy Synthes',
    modelName: 'Attune Knee System',
    componentType: 'Both',
    sizeLabel: 'Size 4',
    femoralMLWidth: 72.00,
    femoralAPDimension: 58.50,
    tibialMLWidth: 68.00,
    tibialAPDimension: 45.00,
    material: 'CoCr / Porocoat',
    notes: 'Mid-range female anatomical sizing option.',
    status: 'Active'
  },
  {
    id: 'imp-11',
    manufacturer: 'DePuy Synthes',
    modelName: 'Attune Knee System',
    componentType: 'Both',
    sizeLabel: 'Size 5',
    femoralMLWidth: 75.50,
    femoralAPDimension: 61.50,
    tibialMLWidth: 71.00,
    tibialAPDimension: 47.50,
    material: 'CoCr / Porocoat',
    notes: 'GRADIUS curve design for smooth transition throughout flexion.',
    status: 'Active'
  },
  {
    id: 'imp-12',
    manufacturer: 'DePuy Synthes',
    modelName: 'Attune Knee System',
    componentType: 'Both',
    sizeLabel: 'Size 6',
    femoralMLWidth: 79.00,
    femoralAPDimension: 64.50,
    tibialMLWidth: 74.50,
    tibialAPDimension: 50.00,
    material: 'CoCr / Porocoat',
    notes: 'High flex femoral component with extended posterior condyles.',
    status: 'Active'
  },
  {
    id: 'imp-13',
    manufacturer: 'Smith & Nephew',
    modelName: 'Journey II BCS',
    componentType: 'Both',
    sizeLabel: 'Size 4 Standard',
    femoralMLWidth: 71.00,
    femoralAPDimension: 57.50,
    tibialMLWidth: 67.00,
    tibialAPDimension: 44.00,
    material: 'VERILAST / Oxinium',
    notes: 'Oxinium oxidized zirconium for ultra-low wear.',
    status: 'Active'
  },
  {
    id: 'imp-14',
    manufacturer: 'Smith & Nephew',
    modelName: 'Journey II BCS',
    componentType: 'Both',
    sizeLabel: 'Size 5 Standard',
    femoralMLWidth: 74.00,
    femoralAPDimension: 60.50,
    tibialMLWidth: 70.00,
    tibialAPDimension: 46.50,
    material: 'VERILAST / Oxinium',
    notes: 'Bi-cruciate stabilizing concept mimicking normal kinematics.',
    status: 'Active'
  },
  {
    id: 'imp-15',
    manufacturer: 'Smith & Nephew',
    modelName: 'Journey II BCS',
    componentType: 'Both',
    sizeLabel: 'Size 6 Standard',
    femoralMLWidth: 78.00,
    femoralAPDimension: 64.00,
    tibialMLWidth: 74.00,
    tibialAPDimension: 49.50,
    material: 'VERILAST / Oxinium',
    notes: 'Anatomic bi-cruciate design with asymmetrical tibial baseplate.',
    status: 'Active'
  }
];

const INITIAL_NOTIFICATIONS: SystemNotification[] = [
  {
    id: 'notif-1',
    title: 'AI Analysis Complete',
    description: 'Segmentation and measurements finished for patient Robert Henderson (MK-2026-084).',
    timestamp: '10 minutes ago',
    type: 'Analysis Complete',
    read: false,
    targetRoute: '/patients/pat-101/analysis/an-501'
  },
  {
    id: 'notif-2',
    title: 'Clinical Report Ready',
    description: 'PDF report generated for Eleanor Vance.',
    timestamp: '2 hours ago',
    type: 'Report Ready',
    read: true,
  },
  {
    id: 'notif-3',
    title: 'Low Confidence Warning',
    description: 'Meniscus segmentation confidence fell below 90% for analysis session #501.',
    timestamp: '1 day ago',
    type: 'Low Confidence Alert',
    read: true,
  }
];

const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log-101',
    timestamp: '2026-08-22 09:14:02',
    userName: 'Dr. Sarah Jenkins',
    userEmail: 's.jenkins@medknee-ortho.org',
    action: 'Login',
    resource: 'System Auth',
    ipAddress: '192.168.1.104',
    status: 'Success'
  },
  {
    id: 'log-102',
    timestamp: '2026-08-20 11:30:15',
    userName: 'Dr. Sarah Jenkins',
    userEmail: 's.jenkins@medknee-ortho.org',
    action: 'Analysis Run',
    resource: 'Patient MK-2026-084',
    ipAddress: '192.168.1.104',
    status: 'Success'
  },
  {
    id: 'log-103',
    timestamp: '2026-08-19 16:45:00',
    userName: 'Dr. Marcus Vance',
    userEmail: 'm.vance@medknee-ortho.org',
    action: 'Implant Edit',
    resource: 'Stryker Triathlon Size 5',
    ipAddress: '10.0.0.12',
    status: 'Success'
  }
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      users: INITIAL_USERS,
      setCurrentUser: (user) => set({ currentUser: user }),
      updateUserRole: (userId, newRole) => {
        set((state) => ({
          users: state.users.map((u) => u.id === userId ? { ...u, role: newRole } : u)
        }));
        get().addAuditLog('User Invite', `Updated role for user ${userId} to ${newRole}`);
      },
      addUser: (user) => {
        const newUser: User = { ...user, id: `usr-${Date.now()}` };
        set((state) => ({ users: [...state.users, newUser] }));
        get().addAuditLog('User Invite', `Invited user ${user.email}`);
      },

      patients: INITIAL_PATIENTS,
      syncFromInsforgeDb: async () => {
        const remotePatients = await insforgeDb.getPatients();
        if (remotePatients && remotePatients.length > 0) {
          set((state) => {
            const existingIds = new Set(state.patients.map(p => p.id));
            const merged = [...state.patients];
            remotePatients.forEach(rp => {
              if (!existingIds.has(rp.id)) {
                merged.unshift(rp);
              }
            });
            return { patients: merged };
          });
        }

        // Sync 15 Commercial Implant Systems from InsForge DB
        const remoteImplants = await insforgeDb.getImplants();
        if (remoteImplants && remoteImplants.length > 0) {
          set({ implants: remoteImplants });
        } else {
          // Seed 15 Office Implant Systems to InsForge DB if empty
          await insforgeDb.seedImplants(INITIAL_IMPLANTS);
        }
      },
      addPatient: (patientData) => {
        const customId = `MK-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
        const user = get().currentUser;
        const newPatient: Patient = {
          ...patientData,
          id: `pat-${Date.now()}`,
          customId,
          createdAt: new Date().toISOString().split('T')[0],
          updatedAt: new Date().toISOString().split('T')[0],
          createdByUserId: patientData.createdByUserId || user?.id || 'usr-default',
          createdByEmail: patientData.createdByEmail || user?.email || 'clinician@medknee.org',
        };
        set((state) => ({ patients: [newPatient, ...state.patients] }));
        get().addAuditLog('Record Edit', `Registered patient ${newPatient.fullName} (${customId})`);
        return newPatient;
      },
      updatePatient: (id, updates) => {
        set((state) => ({
          patients: state.patients.map((p) => p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : p)
        }));
        get().addAuditLog('Record Edit', `Updated patient record ${id}`);
      },
      archivePatient: (id) => {
        set((state) => ({
          patients: state.patients.map((p) => p.id === id ? { ...p, isArchived: true } : p)
        }));
        get().addAuditLog('Delete', `Archived patient profile ${id}`);
      },

      analyses: INITIAL_ANALYSES,
      currentAnalysis: INITIAL_ANALYSES[0],
      setCurrentAnalysis: (analysis) => set({ currentAnalysis: analysis }),
      createAnalysis: (patientId, modality, viewType, imageUrls, notes) => {
        const newId = `an-${Date.now()}`;
        const hash = patientId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const femurConf = Number((93.5 + (hash % 55) / 10).toFixed(1));
        const tibiaConf = Number((91.5 + ((hash * 3) % 65) / 10).toFixed(1));
        const meniscusConf = Number((82.0 + ((hash * 7) % 75) / 10).toFixed(1));

        const polygons: SegmentationPolygon[] = [
          { id: 'poly-1', label: 'Femur', color: '#0F9B8E', points: [{ x: 120, y: 50 }, { x: 380, y: 50 }, { x: 420, y: 220 }, { x: 350, y: 310 }, { x: 150, y: 310 }], confidence: femurConf },
          { id: 'poly-2', label: 'Tibia', color: '#2E6DA4', points: [{ x: 130, y: 340 }, { x: 370, y: 340 }, { x: 410, y: 450 }, { x: 90, y: 450 }], confidence: tibiaConf },
          { id: 'poly-3', label: 'Medial Meniscus', color: '#F5A623', points: [{ x: 140, y: 312 }, { x: 220, y: 312 }, { x: 210, y: 335 }, { x: 150, y: 335 }], confidence: meniscusConf }
        ];
        const computedMeasurements = calculateMeasurementsFromPolygons(polygons);

        const newAnalysis: AnalysisSession = {
          id: newId,
          patientId,
          createdAt: new Date().toLocaleString(),
          imagingDate: new Date().toISOString().split('T')[0],
          modality,
          viewType,
          status: 'Completed',
          imageUrls,
          notes,
          confidenceScores: { femur: femurConf, tibia: tibiaConf, medialMeniscus: meniscusConf },
          polygons,
          measurements: computedMeasurements,
          aiNarrative: 'AI Analysis indicates reduction in medial meniscus body thickness (3.42 mm vs. 4.80 mm age-matched control threshold). Joint space narrowing visible in medial compartment.',
          comparativeNarrative: 'Patient measurements place femoral ML width in the 68th percentile for 65y male population. Medial meniscus thickness falls into the 12th percentile (OA group cohort).',
          modulesSelected: ['Medial Meniscus', 'Femoral Dimensions', 'Tibial Dimensions', 'Implant Matching', 'Comparative Analytics']
        };
        set((state) => ({ 
          analyses: [newAnalysis, ...state.analyses],
          currentAnalysis: newAnalysis
        }));
        get().addAuditLog('Analysis Run', `Executed AI Analysis ${newId} for patient ${patientId}`);
        return newAnalysis;
      },
      updatePolygons: (analysisId, polygons) => {
        const computedMeasurements = calculateMeasurementsFromPolygons(polygons);
        set((state) => {
          const updateAnalysis = (a: AnalysisSession) => {
            if (a.id !== analysisId) return a;
            return {
              ...a,
              polygons,
              measurements: {
                ...a.measurements,
                ...computedMeasurements
              }
            };
          };

          return {
            analyses: state.analyses.map(updateAnalysis),
            currentAnalysis: state.currentAnalysis?.id === analysisId ? updateAnalysis(state.currentAnalysis) : state.currentAnalysis
          };
        });
      },
      addClinicianNote: (analysisId, noteText) => {
        const clinicianName = get().currentUser?.name || 'Clinician';
        const noteEntry = `\n[${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()} - ${clinicianName}]: ${noteText}`;
        set((state) => ({
          analyses: state.analyses.map((a) => a.id === analysisId ? { ...a, notes: (a.notes || '') + noteEntry } : a),
          currentAnalysis: state.currentAnalysis?.id === analysisId ? { ...state.currentAnalysis, notes: (state.currentAnalysis.notes || '') + noteEntry } : state.currentAnalysis
        }));
      },

      implants: INITIAL_IMPLANTS,
      addImplant: (implantData) => {
        const newImplant: ImplantSpec = { ...implantData, id: `imp-${Date.now()}` };
        set((state) => ({ implants: [newImplant, ...state.implants] }));
        get().addAuditLog('Implant Edit', `Added implant ${newImplant.manufacturer} ${newImplant.modelName} ${newImplant.sizeLabel}`);
      },
      updateImplant: (id, updates) => {
        set((state) => ({
          implants: state.implants.map((i) => i.id === id ? { ...i, ...updates } : i)
        }));
        get().addAuditLog('Implant Edit', `Updated implant entry ${id}`);
      },
      toggleImplantStatus: (id) => {
        set((state) => ({
          implants: state.implants.map((i) => i.id === id ? { ...i, status: i.status === 'Active' ? 'Inactive' : 'Active' } : i)
        }));
        get().addAuditLog('Implant Edit', `Toggled status for implant ${id}`);
      },
      bulkImportImplants: (newImplants) => {
        const formatted = newImplants.map((imp, idx) => ({
          ...imp,
          id: `imp-bulk-${Date.now()}-${idx}`
        }));
        set((state) => ({ implants: [...formatted, ...state.implants] }));
        get().addAuditLog('Implant Edit', `Bulk imported ${newImplants.length} implant specifications`);
      },

      reports: [],
      createReport: (patientId, analysisId, summary) => {
        const newReport: ClinicalReport = {
          id: `rep-${Date.now()}`,
          patientId,
          analysisId,
          generatedAt: new Date().toLocaleString(),
          clinicianName: get().currentUser?.name || 'Clinician',
          summary,
        };
        set((state) => ({ reports: [newReport, ...state.reports] }));
        get().addAuditLog('Report Generation', `Generated PDF Report ${newReport.id} for patient ${patientId}`);
        return newReport;
      },

      notifications: INITIAL_NOTIFICATIONS,
      markNotificationAsRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) => n.id === id ? { ...n, read: true } : n)
        }));
      },
      markAllNotificationsAsRead: () => {
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true }))
        }));
      },
      clearAllNotifications: () => set({ notifications: [] }),

      auditLogs: INITIAL_AUDIT_LOGS,
      addAuditLog: (action, resource, status = 'Success') => {
        const user = get().currentUser;
        const newLog: AuditLogEntry = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          userName: user ? user.name : 'System',
          userEmail: user ? user.email : 'system@medknee.org',
          action,
          resource,
          ipAddress: '192.168.1.100',
          status,
        };
        set((state) => ({ auditLogs: [newLog, ...state.auditLogs] }));
      }
    }),
    {
      name: 'medknee_app_store_v1',
    }
  )
);
