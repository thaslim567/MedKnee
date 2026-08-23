import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { useAppStore } from './store/useAppStore';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { DashboardPage } from './pages/DashboardPage';
import { PatientListPage } from './pages/PatientListPage';
import { NewPatientPage } from './pages/NewPatientPage';
import { PatientProfilePage } from './pages/PatientProfilePage';
import { NewAnalysisWizard } from './pages/NewAnalysisWizard';
import { AnalysisResultsPage } from './pages/AnalysisResultsPage';
import { ReportPreviewPage } from './pages/ReportPreviewPage';
import { AnalysesListPage } from './pages/AnalysesListPage';
import { ReportsListPage } from './pages/ReportsListPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { AdminImplantsPage } from './pages/AdminImplantsPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { AdminAuditLogPage } from './pages/AdminAuditLogPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const { currentUser, syncFromInsforgeDb } = useAppStore();
  // Require login first before accessing the website
  const [currentPath, setCurrentPath] = useState<string>('/login');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  useEffect(() => {
    syncFromInsforgeDb();

    // Check if browser loaded with InsForge verification callback parameters
    const params = new URLSearchParams(window.location.search);
    if (params.get('insforge_status') || params.get('insforge_type') || window.location.pathname.includes('/verify-email')) {
      setCurrentPath('/verify-email');
    }
  }, []);

  // Auth Guard Protection
  const isAuthenticated = Boolean(currentUser);

  // Simple location handler with auth guard
  const navigate = (path: string) => {
    // Extract base route without query parameters for auth check
    const baseRoute = path.split('?')[0];
    if (!isAuthenticated && !['/login', '/register', '/forgot-password', '/verify-email', '/'].includes(baseRoute)) {
      setCurrentPath('/login');
    } else {
      setCurrentPath(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Determine if full-screen page (Landing, Login, Register, Forgot Password, Verify Email)
  const isPublicPage = ['/', '/login', '/register', '/forgot-password', '/verify-email'].includes(currentPath.split('?')[0]);

  // Compute breadcrumbs
  const getBreadcrumbs = () => {
    if (currentPath === '/dashboard') return [{ label: 'Dashboard' }];
    if (currentPath === '/patients') return [{ label: 'Patients' }];
    if (currentPath === '/patients/new') return [{ label: 'Patients', path: '/patients' }, { label: 'New Patient' }];
    if (currentPath.startsWith('/patients/')) {
      const parts = currentPath.split('/');
      if (parts.length === 3) return [{ label: 'Patients', path: '/patients' }, { label: `Patient Case` }];
      if (parts[3] === 'analysis' && parts[4] === 'new') return [{ label: 'Patients', path: '/patients' }, { label: 'New Analysis Wizard' }];
      if (parts[3] === 'analysis' && parts[4]) return [{ label: 'Patients', path: '/patients' }, { label: 'AI Workstation' }];
      if (parts[3] === 'reports' && parts[4]) return [{ label: 'Patients', path: '/patients' }, { label: 'PDF Report' }];
    }
    if (currentPath === '/analyses') return [{ label: 'Analyses' }];
    if (currentPath === '/reports') return [{ label: 'Reports' }];
    if (currentPath === '/notifications') return [{ label: 'Notifications' }];
    if (currentPath === '/admin/implants') return [{ label: 'Implant Catalog Database' }];
    if (currentPath === '/admin/users') return [{ label: 'User Management' }];
    if (currentPath === '/admin/audit-log') return [{ label: 'Audit Log' }];
    if (currentPath === '/settings') return [{ label: 'Settings' }];
    return [{ label: 'Overview' }];
  };

  // Render Page Content based on route with Auth Guard enforcement
  const renderContent = () => {
    const baseRoute = currentPath.split('?')[0];

    // Public Unauthenticated Pages
    if (baseRoute === '/') return <LandingPage navigate={navigate} />;
    if (baseRoute === '/login') return <LoginPage navigate={navigate} />;
    if (baseRoute === '/register') return <RegisterPage navigate={navigate} />;
    if (baseRoute === '/forgot-password') return <ForgotPasswordPage navigate={navigate} />;
    if (baseRoute === '/verify-email') return <VerifyEmailPage navigate={navigate} />;

    // Force login if accessing protected application page without active user session
    if (!isAuthenticated) {
      return <LoginPage navigate={navigate} />;
    }

    // Protected Workstation Pages
    if (currentPath === '/dashboard') return <DashboardPage navigate={navigate} />;
    if (currentPath === '/patients') return <PatientListPage navigate={navigate} />;
    if (currentPath === '/patients/new') return <NewPatientPage navigate={navigate} />;

    if (currentPath.startsWith('/patients/')) {
      const parts = currentPath.split('/');
      const patientId = parts[2];
      
      if (parts.length === 3) {
        return <PatientProfilePage patientId={patientId} navigate={navigate} />;
      }
      if (parts[3] === 'analysis' && parts[4] === 'new') {
        return <NewAnalysisWizard patientId={patientId} navigate={navigate} />;
      }
      if (parts[3] === 'analysis' && parts[4]) {
        return <AnalysisResultsPage patientId={patientId} analysisId={parts[4]} navigate={navigate} />;
      }
      if (parts[3] === 'reports' && parts[4]) {
        return <ReportPreviewPage patientId={patientId} reportId={parts[4]} navigate={navigate} />;
      }
    }

    if (currentPath === '/analyses') return <AnalysesListPage navigate={navigate} />;
    if (currentPath === '/reports') return <ReportsListPage navigate={navigate} />;
    if (currentPath === '/notifications') return <NotificationsPage navigate={navigate} />;
    if (currentPath === '/admin/implants') return <AdminImplantsPage navigate={navigate} />;
    if (currentPath === '/admin/users') return <AdminUsersPage navigate={navigate} />;
    if (currentPath === '/admin/audit-log') return <AdminAuditLogPage navigate={navigate} />;
    if (currentPath === '/settings') return <SettingsPage navigate={navigate} />;

    return <DashboardPage navigate={navigate} />;
  };

  if (!isAuthenticated || isPublicPage) {
    return renderContent();
  }

  return (
    <div className="flex h-screen bg-med-bg overflow-hidden font-sans">
      <Sidebar 
        currentPath={currentPath} 
        navigate={navigate} 
        collapsed={sidebarCollapsed} 
        setCollapsed={setSidebarCollapsed} 
      />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header breadcrumbs={getBreadcrumbs()} navigate={navigate} />
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
