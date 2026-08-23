import React, { useState } from 'react';
import { Stethoscope, Mail, CheckCircle2, ArrowLeft } from 'lucide-react';

interface ForgotPasswordPageProps {
  navigate: (path: string) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ navigate }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-med-primary p-6 text-center text-white space-y-2">
          <div 
            onClick={() => navigate('/')}
            className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 text-white backdrop-blur-md cursor-pointer hover:scale-105 transition-transform"
          >
            <Stethoscope className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Reset Account Password</h1>
          <p className="text-xs text-slate-300">MedKnee Clinical Workstation</p>
        </div>

        <div className="p-8">
          {submitted ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-100 text-med-success flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-800">Check Your Email</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                We have dispatched a password reset authorization link to <strong className="text-slate-800">{email}</strong>. Please follow instructions in the email.
              </p>
              <button 
                onClick={() => navigate('/login')}
                className="w-full py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold rounded-lg text-sm transition-colors"
              >
                Return to Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <p className="text-xs text-slate-600">
                Enter your institutional email address to receive password recovery instructions.
              </p>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Institutional Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input 
                    type="email" 
                    required
                    placeholder="doctor@hospital.org"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-med-primary/30"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-med-primary hover:bg-med-primary-light text-white font-bold rounded-lg text-sm transition-all shadow-md"
              >
                Send Password Reset Link
              </button>

              <button 
                type="button" 
                onClick={() => navigate('/login')}
                className="w-full text-center text-xs text-slate-500 font-semibold hover:text-med-primary flex items-center justify-center gap-1.5 pt-2"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Sign In
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
