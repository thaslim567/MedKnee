import React, { useState, useEffect } from 'react';
import { Stethoscope, CheckCircle2, AlertCircle, Mail, RefreshCw, ArrowRight, ShieldCheck, KeyRound, Loader2 } from 'lucide-react';
import { insforgeAuth } from '../services/insforgeService';
import { useAppStore } from '../store/useAppStore';

interface VerifyEmailPageProps {
  navigate: (path: string) => void;
  userEmail?: string;
}

export const VerifyEmailPage: React.FC<VerifyEmailPageProps> = ({ navigate, userEmail }) => {
  const { currentUser, setCurrentUser } = useAppStore();
  const [email, setEmail] = useState(userEmail || currentUser?.email || '');
  const [otpCode, setOtpCode] = useState('');
  const [status, setStatus] = useState<'pending' | 'success' | 'error' | 'verifying'>('pending');
  const [message, setMessage] = useState<string>('Please check your inbox for the InsForge verification link.');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  // Check URL Query Parameters on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const insforgeStatus = params.get('insforge_status') || params.get('status');
    const insforgeType = params.get('insforge_type') || params.get('type');
    const paramEmail = params.get('email');
    const paramOtp = params.get('otp') || params.get('code') || params.get('token');

    if (paramEmail) setEmail(paramEmail);

    // If redirected back from InsForge verification link
    if (insforgeStatus === 'success' || insforgeStatus === 'verified' || insforgeStatus === 'true') {
      setStatus('success');
      setMessage('Your email address has been verified successfully in InsForge!');
      if (currentUser) {
        setCurrentUser({ ...currentUser });
      }
    } else if (insforgeStatus === 'error' || insforgeStatus === 'expired' || insforgeStatus === 'failed') {
      setStatus('error');
      setMessage('Verification link is expired or invalid. Please request a new verification link below.');
    } else if (paramEmail && paramOtp) {
      // Automatic OTP code verification attempt
      handleVerifyCode(paramEmail, paramOtp);
    }
  }, []);

  // Cooldown countdown timer for resend anti-spam protection
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleVerifyCode = async (targetEmail: string, code: string) => {
    if (!targetEmail || !code) return;
    setLoading(true);
    setStatus('verifying');

    const res = await insforgeAuth.verifyEmailCode(targetEmail, code);
    if (res.error) {
      setStatus('error');
      setMessage(res.error.message || 'Verification link or code is invalid or expired.');
    } else {
      setStatus('success');
      setMessage('Your email address has been verified successfully in InsForge!');
    }
    setLoading(false);
  };

  const handleResendVerification = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!email) {
      setMessage('Please enter your registered email address.');
      return;
    }
    if (cooldown > 0) return;

    setResending(true);
    setMessage('');

    const targetRedirect = `${window.location.origin}/verify-email`;
    const res = await insforgeAuth.resendVerificationEmail(email, targetRedirect);

    if (res.error) {
      setMessage(res.error.message || 'Failed to resend verification email. Please check the email address.');
    } else {
      setStatus('pending');
      setMessage(`Verification email sent to ${email}. Please check your inbox and click the verification link.`);
      setCooldown(30); // 30-second spam protection cooldown
    }
    setResending(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden my-8">
        
        {/* Header */}
        <div className="bg-gradient-to-br from-med-primary via-med-primary-light to-med-primary p-6 text-center text-white space-y-2">
          <div 
            onClick={() => navigate('/')}
            className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/10 text-white backdrop-blur-md mb-1 cursor-pointer hover:scale-105 transition-transform"
          >
            <Stethoscope className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">InsForge Email Verification</h1>
          <p className="text-xs text-slate-200">MedKnee Clinical Workstation Account Protection</p>
        </div>

        <div className="p-8 space-y-6">
          
          {/* STATUS DISPLAY BADGES */}

          {/* VERIFYING IN PROGRESS */}
          {status === 'verifying' && (
            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs font-semibold flex items-center gap-3">
              <Loader2 className="w-5 h-5 text-blue-600 animate-spin flex-shrink-0" />
              <span>Verifying email token with InsForge Auth...</span>
            </div>
          )}

          {/* SUCCESS STATUS */}
          {status === 'success' && (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-3">
              <div className="flex items-center gap-3 font-bold text-sm text-emerald-800">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
                <span>Email Verified Successfully!</span>
              </div>
              <p className="text-xs text-emerald-700 leading-relaxed">
                Your email verification status is now updated to <strong>True</strong> in InsForge. You can now access all features of the MedKnee Workstation.
              </p>
              <button 
                type="button"
                onClick={() => navigate('/login')}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ERROR STATUS */}
          {status === 'error' && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-med-error space-y-2">
              <div className="flex items-center gap-2 font-bold text-xs">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <span>Verification Link Expired or Invalid</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {message}
              </p>
            </div>
          )}

          {/* PENDING STATUS */}
          {status === 'pending' && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-2">
              <div className="flex items-center gap-2 font-bold text-xs">
                <Mail className="w-5 h-5 text-amber-700 flex-shrink-0" />
                <span>Verification Email Sent</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                Please check your inbox at <strong className="text-slate-900">{email || 'your registered email'}</strong> and click the link to confirm your account.
              </p>
            </div>
          )}

          {/* RESEND VERIFICATION FORM */}
          <form onSubmit={handleResendVerification} className="space-y-4 pt-2 border-t border-slate-100">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Registered Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input 
                  type="email" 
                  required
                  placeholder="name@hospital.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
                />
              </div>
            </div>

            {/* OTP Verification Code Entry (Optional) */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">Enter 6-Digit Code (If Received)</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input 
                    type="text" 
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-mono text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleVerifyCode(email, otpCode)}
                  disabled={!otpCode || loading}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold disabled:opacity-40 transition-colors"
                >
                  Verify Code
                </button>
              </div>
            </div>

            {/* Resend Action Button */}
            <button
              type="submit"
              disabled={resending || cooldown > 0}
              className="w-full py-3 bg-med-primary hover:bg-med-primary-light text-white font-bold rounded-xl text-xs transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {resending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending Verification Email...</span>
                </>
              ) : cooldown > 0 ? (
                <span>Resend Verification Email ({cooldown}s)</span>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>Resend Verification Email</span>
                </>
              )}
            </button>
          </form>

          {/* Footer Back Link */}
          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
            <button 
              type="button"
              onClick={() => navigate('/login')}
              className="text-med-primary hover:underline font-bold"
            >
              ← Back to Sign In
            </button>
            <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono">
              <ShieldCheck className="w-3.5 h-3.5 text-med-secondary" />
              <span>InsForge Auth Protected</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
