import React from 'react';
import { Bell, Search, Shield, ChevronRight, User as UserIcon, LogOut } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface HeaderProps {
  breadcrumbs: { label: string; path?: string }[];
  navigate: (path: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ breadcrumbs, navigate }) => {
  const { currentUser, setCurrentUser, notifications } = useAppStore();
  const unreadCount = notifications.filter(n => !n.read).length;
  const [profileOpen, setProfileOpen] = React.useState(false);

  if (!currentUser) return null;

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20 shadow-xs">
      {/* Breadcrumb Trail */}
      <div className="flex items-center gap-2 text-sm text-med-text-muted overflow-x-auto">
        <span 
          onClick={() => navigate('/dashboard')}
          className="hover:text-med-primary cursor-pointer font-medium"
        >
          Dashboard
        </span>
        {breadcrumbs.map((b, idx) => (
          <React.Fragment key={idx}>
            <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
            {b.path ? (
              <span 
                onClick={() => navigate(b.path!)}
                className="hover:text-med-primary cursor-pointer font-medium"
              >
                {b.label}
              </span>
            ) : (
              <span className="font-semibold text-med-text truncate max-w-[200px]">
                {b.label}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Global Search Bar Quick Launch */}
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text"
            placeholder="Search patient, ID, image..."
            className="pl-9 pr-4 py-1.5 bg-slate-100/70 border border-slate-200 rounded-full text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-med-primary/20 focus:bg-white w-56 transition-all"
            onKeyDown={(e) => {
              if (e.key === 'Enter') navigate('/patients');
            }}
          />
        </div>

        {/* Notifications Bell Icon - Standardized Badge Count */}
        <button 
          onClick={() => navigate('/notifications')}
          className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          title="Notifications"
        >
          <Bell className="w-5 h-5 text-slate-700" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-med-accent text-slate-950 text-[10px] font-extrabold px-1.5 py-0.2 rounded-full ring-2 ring-white shadow-xs">
              {unreadCount}
            </span>
          )}
        </button>

        <div className="h-6 w-[1px] bg-slate-200" />

        {/* User Profile Menu */}
        <div className="relative">
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-3 p-1 rounded-lg hover:bg-slate-100 transition-colors"
          >
            {currentUser.avatarUrl ? (
              <img 
                src={currentUser.avatarUrl} 
                alt={currentUser.name}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-med-primary/10 flex-shrink-0"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-med-primary text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                {currentUser.name.charAt(0)}
              </div>
            )}
            <div className="text-left hidden sm:block">
              <div className="text-xs font-semibold text-med-text flex items-center gap-1.5">
                {currentUser.name}
                <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-medium ${
                  currentUser.role === 'Admin' ? 'bg-purple-100 text-purple-700' :
                  currentUser.role === 'Clinician' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                }`}>
                  {currentUser.role}
                </span>
              </div>
              <p 
                className="text-[11px] text-med-text-muted truncate max-w-[160px]" 
                title={currentUser.institution}
              >
                {currentUser.institution}
              </p>
            </div>
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <div 
              className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-100"
              onMouseLeave={() => setProfileOpen(false)}
            >
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-semibold text-med-text">{currentUser.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                <p className="text-[10px] text-med-primary font-medium mt-0.5">{currentUser.institution}</p>
              </div>

              <div 
                onClick={() => { setProfileOpen(false); navigate('/settings'); }}
                className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer font-medium"
              >
                <UserIcon className="w-4 h-4 text-slate-400" />
                Profile Settings
              </div>

              <div 
                onClick={() => { setProfileOpen(false); navigate('/settings'); }}
                className="flex items-center gap-2.5 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer font-medium"
              >
                <Shield className="w-4 h-4 text-slate-400" />
                Security & MFA
              </div>

              <div className="my-1 border-t border-slate-100" />

              <div 
                onClick={() => { setProfileOpen(false); setCurrentUser(null); navigate('/login'); }}
                className="flex items-center gap-2.5 px-4 py-2 text-xs text-med-error hover:bg-red-50 cursor-pointer font-medium"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
