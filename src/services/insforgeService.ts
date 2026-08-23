import { insforge } from '../lib/insforge';
import { Patient, ImplantSpec } from '../types';

/**
 * Insforge Backend Integration Service
 * Manages database, auth, status tracking, and patient history persistence via @insforge/sdk.
 */

export const insforgeAuth = {
  // Clinician Sign Up with Email Verification Link redirect
  async signUp(email: string, password: string, name: string, redirectTo?: string) {
    try {
      const targetRedirect = redirectTo || `${window.location.origin}/verify-email`;
      const response = await insforge.auth.signUp({
        email,
        password,
        name,
        redirectTo: targetRedirect
      });
      return { data: response.data, error: response.error };
    } catch (err: any) {
      console.warn('Insforge Auth sign up error:', err);
      return { data: null, error: err };
    }
  },

  // Clinician Sign In
  async signIn(email: string, password: string) {
    try {
      const response = await insforge.auth.signInWithPassword({
        email,
        password
      });
      return { data: response.data, error: response.error };
    } catch (err: any) {
      console.warn('Insforge Auth sign in notice:', err);
      return { data: null, error: err };
    }
  },

  // Resend Verification Email via official InsForge SDK API
  async resendVerificationEmail(email: string, redirectTo?: string) {
    try {
      const targetRedirect = redirectTo || `${window.location.origin}/verify-email`;
      const response = await insforge.auth.resendVerificationEmail({
        email,
        redirectTo: targetRedirect
      });
      return { data: response.data, error: response.error };
    } catch (err: any) {
      console.warn('Insforge resend verification error:', err);
      return { data: null, error: err };
    }
  },

  // Verify Email OTP Code
  async verifyEmailCode(email: string, otp: string) {
    try {
      const response = await insforge.auth.verifyEmail({
        email,
        otp
      });
      return { data: response.data, error: response.error };
    } catch (err: any) {
      console.warn('Insforge verify email error:', err);
      return { data: null, error: err };
    }
  },

  // Get Current InsForge User Profile & Verification Status
  async getCurrentUser() {
    try {
      const response = await insforge.auth.getCurrentUser();
      return { data: response.data?.user || null, error: response.error };
    } catch (err: any) {
      console.warn('Insforge getCurrentUser error:', err);
      return { data: null, error: err };
    }
  },

  // Sign Out
  async signOut() {
    try {
      await insforge.auth.signOut();
    } catch (err) {
      console.warn('Insforge Auth signout notice:', err);
    }
  }
};

export const insforgeDb = {
  // Fetch Patients from Insforge DB table
  async getPatients(): Promise<Patient[] | null> {
    try {
      const { data, error } = await insforge.database
        .from('patients')
        .select('*');

      if (error || !data) return null;
      
      return (data as any[]).map((p: any) => ({
        id: p.id,
        customId: p.custom_id || p.customId || `MK-2026-${p.id}`,
        fullName: p.full_name || p.fullName,
        dob: p.dob || '1970-01-01',
        age: p.age || 50,
        sex: p.sex || 'Female',
        oaStatus: p.oa_status || p.oaStatus || 'OA',
        affectedKnee: p.affected_knee || p.affectedKnee || 'Right',
        contactNumber: p.contact_number || p.contactNumber,
        referringPhysician: p.referring_physician || p.referringPhysician || 'Dr. Sarah Jenkins',
        bmi: p.bmi || 25.0,
        notes: p.notes || '',
        createdAt: p.created_at || new Date().toISOString().split('T')[0],
        updatedAt: p.updated_at || new Date().toISOString().split('T')[0],
        isArchived: p.is_archived || false,
        createdByUserId: p.created_by_user_id || p.createdByUserId,
        createdByEmail: p.created_by_email || p.createdByEmail
      }));
    } catch (err) {
      console.warn('Insforge DB query fallback to local cache:', err);
      return null;
    }
  },

  // Create Patient record in Insforge DB
  async createPatient(patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt' | 'customId'> & { customId?: string }): Promise<Patient | null> {
    try {
      const customId = patient.customId || `MK-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
      const payload = {
        custom_id: customId,
        full_name: patient.fullName,
        dob: patient.dob,
        age: patient.age,
        sex: patient.sex,
        oa_status: patient.oaStatus,
        affected_knee: patient.affectedKnee,
        contact_number: patient.contactNumber || '',
        referring_physician: patient.referringPhysician,
        bmi: patient.bmi || 25,
        notes: patient.notes || '',
        is_archived: false,
        created_by_user_id: patient.createdByUserId || '',
        created_by_email: patient.createdByEmail || ''
      };

      const { data, error } = await insforge.database
        .from('patients')
        .insert([payload]);

      if (error || !data) return null;
      
      const p = (data as any[])[0];
      return {
        id: p?.id || `pt-${Date.now()}`,
        customId: p?.custom_id || customId,
        fullName: patient.fullName,
        dob: patient.dob,
        age: patient.age,
        sex: patient.sex,
        oaStatus: patient.oaStatus,
        affectedKnee: patient.affectedKnee,
        contactNumber: patient.contactNumber,
        referringPhysician: patient.referringPhysician,
        bmi: patient.bmi,
        notes: patient.notes,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        isArchived: false,
        createdByUserId: patient.createdByUserId,
        createdByEmail: patient.createdByEmail
      };
    } catch (err) {
      console.warn('Insforge patient insert fallback:', err);
      return null;
    }
  },

  // Fetch 15 Commercial Implant Systems from Insforge DB table
  async getImplants(): Promise<ImplantSpec[] | null> {
    try {
      const { data, error } = await insforge.database
        .from('implant_catalog')
        .select('*');

      if (error || !data || data.length === 0) return null;

      return (data as any[]).map((imp: any) => ({
        id: imp.id,
        manufacturer: imp.manufacturer,
        modelName: imp.model_name || imp.modelName,
        componentType: imp.component_type || imp.componentType || 'Both',
        sizeLabel: imp.size_label || imp.sizeLabel,
        femoralMLWidth: Number(imp.femoral_ml_width || imp.femoralMLWidth),
        femoralAPDimension: Number(imp.femoral_ap_dimension || imp.femoralAPDimension),
        tibialMLWidth: Number(imp.tibial_ml_width || imp.tibialMLWidth),
        tibialAPDimension: Number(imp.tibial_ap_dimension || imp.tibialAPDimension),
        material: imp.material || 'CoCr Alloy',
        notes: imp.notes || '',
        status: imp.status || 'Active'
      }));
    } catch (err) {
      console.warn('Insforge DB implant query fallback to local catalog:', err);
      return null;
    }
  },

  // Seed 15 Office Implant Systems into Insforge DB
  async seedImplants(implants: ImplantSpec[]): Promise<boolean> {
    try {
      const payload = implants.map(imp => ({
        id: imp.id,
        manufacturer: imp.manufacturer,
        model_name: imp.modelName,
        component_type: imp.componentType,
        size_label: imp.sizeLabel,
        femoral_ml_width: imp.femoralMLWidth,
        femoral_ap_dimension: imp.femoralAPDimension,
        tibial_ml_width: imp.tibialMLWidth,
        tibial_ap_dimension: imp.tibialAPDimension,
        material: imp.material,
        notes: imp.notes,
        status: imp.status
      }));

      const { error } = await insforge.database
        .from('implant_catalog')
        .insert(payload);

      return !error;
    } catch (err) {
      console.warn('Insforge implant seed notice:', err);
      return false;
    }
  },

  // Update Status Tracking & History
  async updateTrackingStatus(analysisId: string, status: 'Processing' | 'Completed' | 'Failed', currentStep?: string) {
    try {
      await insforge.database
        .from('analyses')
        .update({ status, tracking_step: currentStep })
        .eq('id', analysisId);
    } catch (err) {
      console.warn('Insforge tracking update notice:', err);
    }
  },

  // Save Audit Log Event
  async logAuditEvent(action: string, resource: string, userEmail: string, userName: string) {
    try {
      await insforge.database
        .from('audit_logs')
        .insert([{
          action,
          resource,
          user_email: userEmail,
          user_name: userName,
          ip_address: '192.168.1.100',
          status: 'Success'
        }]);
    } catch (err) {
      // Non-blocking log
    }
  }
};
