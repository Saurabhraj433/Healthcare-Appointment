import React, { useState } from 'react';
import { AuthModal } from './components/auth/AuthModal';
import { LandingPage } from './components/landing/LandingPage';
import { LiveQueuePage } from './components/queue/LiveQueuePage';
import { StaffDashboard } from './components/staff/StaffDashboard';
import { StudentDashboard } from './components/student/StudentDashboard';
import { ClinicProvider, useClinic } from './context/ClinicContext';
import { StudentTab } from './types/clinic';

const AppRouter: React.FC = () => {
  const { view } = useClinic();
  const [authConfig, setAuthConfig] = useState<{
    open: boolean;
    mode: 'login' | 'register';
    portal: 'student' | 'staff';
    redirectStudentTab: StudentTab;
  }>({
    open: false,
    mode: 'login',
    portal: 'student',
    redirectStudentTab: 'overview',
  });

  const handleOpenAuth = (opts?: {
    mode?: 'login' | 'register';
    portal?: 'student' | 'staff';
    redirectStudentTab?: StudentTab;
  }) => {
    setAuthConfig({
      open: true,
      mode: opts?.mode ?? 'login',
      portal: opts?.portal ?? 'student',
      redirectStudentTab: opts?.redirectStudentTab ?? 'overview',
    });
  };

  return (
    <>
      {view === 'landing' && <LandingPage onOpenAuth={handleOpenAuth} />}
      {view === 'public-queue' && <LiveQueuePage isPublic />}
      {view === 'student' && <StudentDashboard />}
      {view === 'staff' && <StaffDashboard />}

      {authConfig.open && (
        <AuthModal
          isOpen={authConfig.open}
          initialMode={authConfig.mode}
          initialPortal={authConfig.portal}
          redirectStudentTab={authConfig.redirectStudentTab}
          onClose={() => setAuthConfig((prev) => ({ ...prev, open: false }))}
        />
      )}
    </>
  );
};

export function App() {
  return (
    <ClinicProvider>
      <AppRouter />
    </ClinicProvider>
  );
}

export default App;
