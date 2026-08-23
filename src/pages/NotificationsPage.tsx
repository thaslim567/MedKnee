import React, { useState } from 'react';
import { Bell, AlertTriangle, FileText, Activity, Trash2, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';

interface NotificationsPageProps {
  navigate: (path: string) => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({ navigate }) => {
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead, clearAllNotifications } = useAppStore();
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleConfirmClear = () => {
    clearAllNotifications();
    setShowClearConfirm(false);
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto font-sans">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-med-primary tracking-tight">System Notifications</h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                {unreadCount} Unread
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">Real-time alerts for completed analyses, reports, and confidence warnings</p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <button 
            onClick={markAllNotificationsAsRead}
            disabled={unreadCount === 0}
            className="px-3.5 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 disabled:opacity-40 transition-colors"
          >
            Mark All Read
          </button>
          <button 
            onClick={() => setShowClearConfirm(true)}
            disabled={notifications.length === 0}
            className="px-3.5 py-2 rounded-lg bg-red-50 text-med-error font-semibold hover:bg-red-100 disabled:opacity-40 transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear All
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs divide-y divide-slate-100 overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Bell className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-xs font-semibold text-slate-600">No notifications available.</p>
            <p className="text-[11px] text-slate-400">All clinical alerts and background task status will be delivered here.</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div 
              key={n.id}
              onClick={() => {
                markNotificationAsRead(n.id);
                if (n.targetRoute) navigate(n.targetRoute);
              }}
              className={`p-4 flex items-start gap-4 cursor-pointer transition-all ${
                !n.read 
                  ? 'bg-blue-50/80 border-l-4 border-med-primary shadow-xs' 
                  : 'bg-white opacity-70 hover:opacity-100 border-l-4 border-transparent'
              }`}
            >
              <div className="mt-1">
                {n.type === 'Analysis Complete' ? <Activity className="w-5 h-5 text-med-secondary" /> :
                 n.type === 'Report Ready' ? <FileText className="w-5 h-5 text-med-primary" /> :
                 <AlertTriangle className="w-5 h-5 text-amber-500" />}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <p className={`font-bold ${!n.read ? 'text-med-primary' : 'text-slate-700'}`}>{n.title}</p>
                    {!n.read && (
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase bg-med-primary text-white">
                        UNREAD
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">{n.timestamp}</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{n.description}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Confirmation Modal before clearing all */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-med-primary">Clear All Notifications</h3>
              <button onClick={() => setShowClearConfirm(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">Are you sure you want to permanently clear all notifications from your feed?</p>
            <div className="flex justify-end gap-2 pt-2">
              <button 
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold text-xs rounded-lg hover:bg-slate-200"
              >
                Cancel
              </button>
              <button 
                onClick={handleConfirmClear}
                className="px-4 py-2 bg-med-error text-white font-bold text-xs rounded-lg hover:bg-red-700"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
