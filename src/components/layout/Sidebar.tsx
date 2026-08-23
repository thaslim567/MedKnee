import React from 'react';
import { 
  LayoutDashboard, Users, Activity, FileText, Bell, Database, 
  UserCog, ShieldAlert, Settings, LogOut, ChevronLeft, ChevronRight,
  PlusCircle, Stethoscope
} from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

interface SidebarProps {
  currentPath: string;
  navigate: (path: string) => void;
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPath, navigate, collapsed, setCollapsed }) => {
  const { currentUser, setCurrentUser, notifications } = useAppStore();
  const unreadCount = notifications.filter(n => !n.read).length;

  if (!currentUser) return null;

  const isActive = (path: string) => {
    if (path === '/dashboard' && currentPath === '/dashboard') return true;
    if (path !== '/dashboard' && currentPath.startsWith(path)) return true;
    return false;
  };

  const navItemClass = (path: string) => `
    flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer
    ${isActive(path) 
      ? 'bg-med-primary text-white shadow-sm font-semibold' 
      : 'text-med-text-muted hover:bg-slate-200/60 hover:text-med-primary'}
  `;

  return (
    <aside className={`bg-white border-r border-slate-200 flex flex-col justify-between transition-all duration-300 z-30 select-none ${collapsed ? 'w-20' : 'w-64'}`}>
      <div>
        {/* Brand Header */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100">
          <div 
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2.5 cursor-pointer overflow-hidden"
          >
            <div className="w-9 h-9 rounded-lg bg-med-primary flex items-center justify-center text-white shadow-md flex-shrink-0">
              <Stethoscope className="w-5 h-5 stroke-[2.5]" />
            </div>
            {!collapsed && (
              <div className="flex flex-col">
                <span className="font-bold text-lg leading-tight text-med-primary tracking-tight">MedKnee</span>
                <span className="text-[10px] font-mono tracking-widest text-med-secondary uppercase font-semibold">Clinical AI</span>
              </div>
            )}
          </div>
          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-md text-med-text-muted hover:bg-slate-100 transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Action Button */}
        <div className="p-3">
          <button
            onClick={() => navigate('/patients/new')}
            className={`w-full py-2.5 px-3 rounded-lg bg-med-secondary text-white font-medium text-sm flex items-center justify-center gap-2 hover:bg-med-secondary/90 transition-all shadow-sm ${collapsed ? 'px-2' : ''}`}
            title="Register New Patient"
          >
            <PlusCircle className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span>New Patient</span>}
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="px-3 py-2 space-y-1 overflow-y-auto max-h-[calc(100vh-220px)]">
          <div 
            onClick={() => navigate('/dashboard')}
            className={navItemClass('/dashboard')}
            title="Dashboard"
          >
            <LayoutDashboard className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>Dashboard</span>}
          </div>

          <div 
            onClick={() => navigate('/patients')}
            className={navItemClass('/patients')}
            title="Patients"
          >
            <Users className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>Patients</span>}
          </div>

          <div 
            onClick={() => navigate('/analyses')}
            className={navItemClass('/analyses')}
            title="Analyses"
          >
            <Activity className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>Analyses</span>}
          </div>

          <div 
            onClick={() => navigate('/reports')}
            className={navItemClass('/reports')}
            title="Reports"
          >
            <FileText className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>Reports</span>}
          </div>

          <div 
            onClick={() => navigate('/notifications')}
            className={navItemClass('/notifications')}
            title="Notifications"
          >
            <div className="relative">
              <Bell className="w-5 h-5 flex-shrink-0" />
              {unreadCount > 0 && collapsed && (
                <span className="absolute -top-1 -right-1 bg-med-accent text-slate-950 text-[9px] font-extrabold px-1 rounded-full ring-2 ring-white">
                  {unreadCount}
                </span>
              )}
            </div>
            {!collapsed && (
              <div className="flex items-center justify-between w-full">
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-extrabold bg-med-accent text-slate-950 rounded-full shadow-xs">
                    {unreadCount}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* ADMIN SECTION */}
          {currentUser.role === 'Admin' && (
            <div className="pt-4 mt-4 border-t border-slate-100">
              {!collapsed && (
                <p className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  System Administration
                </p>
              )}
              <div 
                onClick={() => navigate('/admin/implants')}
                className={navItemClass('/admin/implants')}
                title="Implant Database"
              >
                <Database className="w-5 h-5 flex-shrink-0 text-med-secondary" />
                {!collapsed && <span>Implant Database</span>}
              </div>

              <div 
                onClick={() => navigate('/admin/users')}
                className={navItemClass('/admin/users')}
                title="User Management"
              >
                <UserCog className="w-5 h-5 flex-shrink-0 text-med-secondary" />
                {!collapsed && <span>User Management</span>}
              </div>

              <div 
                onClick={() => navigate('/admin/audit-log')}
                className={navItemClass('/admin/audit-log')}
                title="Audit Log"
              >
                <ShieldAlert className="w-5 h-5 flex-shrink-0 text-med-secondary" />
                {!collapsed && <span>Audit Log</span>}
              </div>
            </div>
          )}
        </nav>
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50">
        <div 
          onClick={() => navigate('/settings')}
          className={navItemClass('/settings')}
          title="Settings"
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Settings</span>}
        </div>

        <div 
          onClick={() => { setCurrentUser(null); navigate('/login'); }}
          className="flex items-center gap-3 px-3.5 py-2 rounded-lg text-sm text-med-error hover:bg-red-50 transition-colors cursor-pointer mt-1"
          title="Logout"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="font-medium">Sign Out</span>}
        </div>
      </div>
    </aside>
  );
};
