import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEPARTMENTS,
  INITIAL_APPOINTMENTS,
  INITIAL_DOCTORS,
  INITIAL_NOTIFICATIONS,
  INITIAL_QUEUE,
  INITIAL_STUDENT_PROFILE,
  TODAY_ISO,
} from '../data/mockData';
import {
  Appointment,
  AppView,
  Department,
  DepartmentId,
  Doctor,
  DoctorStatus,
  NotificationItem,
  QueueEntry,
  StaffTab,
  StudentProfile,
  StudentTab,
  UserRole,
} from '../types/clinic';

export interface QueueStats {
  department: Department;
  currentlyServing: QueueEntry | null;
  waitingList: QueueEntry[];
  recentlyServed: QueueEntry[];
  trackedEntry: QueueEntry | null;
  patientsAhead: number;
  estimatedWaitMins: number;
  progressPercent: number;
  turnStatus: 'Waiting' | 'Almost Your Turn' | 'Your Turn' | 'Completed' | 'Not in Queue';
}

export interface BookAppointmentInput {
  departmentId: DepartmentId;
  doctorId: string;
  date: string;
  timeSlot: string;
  reason: string;
}

interface ClinicContextValue {
  role: UserRole;
  view: AppView;
  studentTab: StudentTab;
  staffTab: StaffTab;
  departments: Department[];
  doctors: Doctor[];
  appointments: Appointment[];
  queue: QueueEntry[];
  notifications: NotificationItem[];
  profile: StudentProfile;
  trackedToken: string;
  simulationEnabled: boolean;
  lastUpdatedAt: string;
  setView: (view: AppView) => void;
  setStudentTab: (tab: StudentTab) => void;
  setStaffTab: (tab: StaffTab) => void;
  setTrackedToken: (token: string) => void;
  setSimulationEnabled: (enabled: boolean) => void;
  loginAsStudent: (redirectTab?: StudentTab) => void;
  loginAsStaff: (redirectTab?: StaffTab) => void;
  logout: () => void;
  bookAppointment: (input: BookAppointmentInput) => Promise<Appointment>;
  cancelAppointment: (appointmentId: string) => void;
  callNextToken: (departmentId: DepartmentId) => QueueEntry | null;
  completeCurrentToken: (departmentId: DepartmentId) => void;
  skipCurrentToken: (departmentId: DepartmentId) => void;
  recallCurrentToken: (departmentId: DepartmentId) => void;
  issueWalkInToken: (
    departmentId: DepartmentId,
    doctorId: string,
    patientName: string,
    studentId: string
  ) => QueueEntry;
  toggleDoctorStatus: (doctorId: string, status: DoctorStatus) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateProfile: (updates: Partial<StudentProfile>) => void;
  getQueueStats: (departmentId: DepartmentId, targetToken?: string) => QueueStats;
  getTokenDetails: (tokenNumber: string) => {
    entry: QueueEntry | null;
    stats: QueueStats | null;
  };
  resetDemoData: () => void;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

const STORAGE_KEY = 'clinic_queue_demo_v1';

function formatCurrentTime(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getNextTokenNumber(
  departmentId: DepartmentId,
  queue: QueueEntry[],
  appointments: Appointment[]
): string {
  const dept = DEPARTMENTS.find((d) => d.id === departmentId)!;
  const prefix = dept.shortCode;
  const baseStart =
    departmentId === 'general'
      ? 100
      : departmentId === 'dental'
      ? 200
      : departmentId === 'dermatology'
      ? 300
      : departmentId === 'orthopaedics'
      ? 400
      : 500;

  const existingNumbers = [
    ...queue.filter((q) => q.departmentId === departmentId).map((q) => q.tokenNumber),
    ...appointments
      .filter((a) => a.departmentId === departmentId)
      .map((a) => a.tokenNumber),
  ]
    .map((t) => {
      const parts = t.split('-');
      return parts.length === 2 ? parseInt(parts[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));

  const maxNum = existingNumbers.length > 0 ? Math.max(...existingNumbers) : baseStart;
  return `${prefix}-${maxNum + 1}`;
}

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<UserRole>('guest');
  const [view, setView] = useState<AppView>('landing');
  const [studentTab, setStudentTab] = useState<StudentTab>('overview');
  const [staffTab, setStaffTab] = useState<StaffTab>('console');

  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.doctors)) return parsed.doctors;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_DOCTORS;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.appointments)) return parsed.appointments;
      }
    } catch {
      // ignore
    }
    return INITIAL_APPOINTMENTS;
  });

  const [queue, setQueue] = useState<QueueEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.queue)) return parsed.queue;
      }
    } catch {
      // ignore
    }
    return INITIAL_QUEUE;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.notifications)) return parsed.notifications;
      }
    } catch {
      // ignore
    }
    return INITIAL_NOTIFICATIONS;
  });

  const [profile, setProfile] = useState<StudentProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.profile) return parsed.profile;
      }
    } catch {
      // ignore
    }
    return INITIAL_STUDENT_PROFILE;
  });

  const [trackedToken, setTrackedToken] = useState<string>('GM-108');
  const [simulationEnabled, setSimulationEnabled] = useState<boolean>(false);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string>(formatCurrentTime());

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          doctors,
          appointments,
          queue,
          notifications,
          profile,
        })
      );
    } catch {
      // ignore
    }
  }, [doctors, appointments, queue, notifications, profile]);

  const pushNotification = useCallback(
    (item: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => {
      setNotifications((prev) => [
        {
          ...item,
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          timestamp: 'Just now',
          read: false,
        },
        ...prev,
      ]);
    },
    []
  );

  const loginAsStudent = useCallback((redirectTab: StudentTab = 'overview') => {
    setRole('student');
    setView('student');
    setStudentTab(redirectTab);
  }, []);

  const loginAsStaff = useCallback((redirectTab: StaffTab = 'console') => {
    setRole('staff');
    setView('staff');
    setStaffTab(redirectTab);
  }, []);

  const logout = useCallback(() => {
    setRole('guest');
    setView('landing');
  }, []);

  const bookAppointment = useCallback(
    async (input: BookAppointmentInput): Promise<Appointment> => {
      await new Promise((res) => setTimeout(res, 750));

      const tokenNumber = getNextTokenNumber(input.departmentId, queue, appointments);
      const id = `APT-2026-${Math.floor(5000 + Math.random() * 4900)}`;
      const isToday = input.date === TODAY_ISO;
      const doc = doctors.find((d) => d.id === input.doctorId);

      const newAppointment: Appointment = {
        id,
        tokenNumber,
        departmentId: input.departmentId,
        doctorId: input.doctorId,
        patientName: profile.name,
        studentId: profile.studentId,
        date: input.date,
        timeSlot: input.timeSlot,
        reason: input.reason.trim(),
        status: isToday ? 'In Queue' : 'Upcoming',
        createdAt: formatCurrentTime(),
      };

      setAppointments((prev) => [newAppointment, ...prev]);

      // Add to live queue immediately if for today (or if user wants to track it live)
      const newQueueEntry: QueueEntry = {
        id: `q-${Date.now()}`,
        tokenNumber,
        departmentId: input.departmentId,
        doctorId: input.doctorId,
        patientName: profile.name,
        studentId: profile.studentId,
        status: 'Waiting',
        joinedAt: formatCurrentTime(),
        room: doc?.room || 'Room 101',
      };

      if (isToday) {
        setQueue((prev) => [...prev, newQueueEntry]);
        setTrackedToken(tokenNumber);
      }

      const dept = DEPARTMENTS.find((d) => d.id === input.departmentId)!;
      pushNotification({
        title: `Appointment Confirmed · ${tokenNumber}`,
        message: `${dept.name} with ${doc?.name ?? 'Doctor'} on ${input.date} at ${input.timeSlot}.`,
        type: 'booking',
        relatedToken: tokenNumber,
      });

      setLastUpdatedAt(formatCurrentTime());
      return newAppointment;
    },
    [appointments, doctors, profile.name, profile.studentId, pushNotification, queue]
  );

  const cancelAppointment = useCallback(
    (appointmentId: string) => {
      const target = appointments.find((a) => a.id === appointmentId);
      if (!target) return;

      setAppointments((prev) =>
        prev.map((a) => (a.id === appointmentId ? { ...a, status: 'Cancelled' } : a))
      );

      setQueue((prev) => prev.filter((q) => q.tokenNumber !== target.tokenNumber));

      pushNotification({
        title: `Appointment Cancelled · ${target.tokenNumber}`,
        message: `Your appointment (${target.id}) for ${target.date} at ${target.timeSlot} has been cancelled.`,
        type: 'system',
        relatedToken: target.tokenNumber,
      });

      setLastUpdatedAt(formatCurrentTime());
    },
    [appointments, pushNotification]
  );

  const advanceQueueForDepartment = useCallback(
    (departmentId: DepartmentId, markCurrentAs: 'Completed' | 'Skipped') => {
      let calledEntry: QueueEntry | null = null;
      let nextUpEntry: QueueEntry | null = null;

      setQueue((prev) => {
        const currentServing = prev.find(
          (q) => q.departmentId === departmentId && q.status === 'Serving'
        );
        const waitingForDept = prev.filter(
          (q) => q.departmentId === departmentId && q.status === 'Waiting'
        );
        const nextWaiting = waitingForDept[0] || null;
        const secondWaiting = waitingForDept[1] || null;
        calledEntry = nextWaiting;
        nextUpEntry = secondWaiting;

        const now = formatCurrentTime();
        return prev.map((entry) => {
          if (currentServing && entry.id === currentServing.id) {
            return {
              ...entry,
              status: markCurrentAs,
              completedAt: now,
            };
          }
          if (nextWaiting && entry.id === nextWaiting.id) {
            return {
              ...entry,
              status: 'Serving',
              servedAt: now,
            };
          }
          return entry;
        });
      });

      // Sync appointment statuses outside/after calculating
      setAppointments((prev) =>
        prev.map((apt) => {
          if (apt.departmentId !== departmentId) return apt;
          if (apt.status === 'In Consultation') {
            return { ...apt, status: markCurrentAs };
          }
          if (calledEntry && apt.tokenNumber === calledEntry.tokenNumber) {
            return { ...apt, status: 'In Consultation' };
          }
          return apt;
        })
      );

      if (calledEntry) {
        const entry = calledEntry as QueueEntry;
        if (entry.studentId === profile.studentId) {
          pushNotification({
            title: `It's Your Turn! Token ${entry.tokenNumber}`,
            message: `Please proceed immediately to ${entry.room} for your consultation.`,
            type: 'turn',
            relatedToken: entry.tokenNumber,
          });
        }
      }

      if (nextUpEntry) {
        const upcoming = nextUpEntry as QueueEntry;
        if (upcoming.studentId === profile.studentId) {
          pushNotification({
            title: `Almost Your Turn · ${upcoming.tokenNumber}`,
            message: `You are next in line! Please wait near ${upcoming.room}.`,
            type: 'turn',
            relatedToken: upcoming.tokenNumber,
          });
        }
      }

      setLastUpdatedAt(formatCurrentTime());
      return calledEntry;
    },
    [profile.studentId, pushNotification]
  );

  const callNextToken = useCallback(
    (departmentId: DepartmentId) => advanceQueueForDepartment(departmentId, 'Completed'),
    [advanceQueueForDepartment]
  );

  const skipCurrentToken = useCallback(
    (departmentId: DepartmentId) => advanceQueueForDepartment(departmentId, 'Skipped'),
    [advanceQueueForDepartment]
  );

  const completeCurrentToken = useCallback((departmentId: DepartmentId) => {
    const now = formatCurrentTime();
    let completedToken: string | null = null;

    setQueue((prev) =>
      prev.map((entry) => {
        if (entry.departmentId === departmentId && entry.status === 'Serving') {
          completedToken = entry.tokenNumber;
          return { ...entry, status: 'Completed', completedAt: now };
        }
        return entry;
      })
    );

    if (completedToken) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.tokenNumber === completedToken ? { ...a, status: 'Completed' } : a
        )
      );
    }

    setLastUpdatedAt(now);
  }, []);

  const recallCurrentToken = useCallback(
    (departmentId: DepartmentId) => {
      const serving = queue.find(
        (q) => q.departmentId === departmentId && q.status === 'Serving'
      );
      if (!serving) return;
      pushNotification({
        title: `Recall Notice · Token ${serving.tokenNumber}`,
        message: `Staff recalled ${serving.tokenNumber} to ${serving.room}.`,
        type: 'turn',
        relatedToken: serving.tokenNumber,
      });
      setLastUpdatedAt(formatCurrentTime());
    },
    [pushNotification, queue]
  );

  const issueWalkInToken = useCallback(
    (
      departmentId: DepartmentId,
      doctorId: string,
      patientName: string,
      studentId: string
    ): QueueEntry => {
      const tokenNumber = getNextTokenNumber(departmentId, queue, appointments);
      const doc = doctors.find((d) => d.id === doctorId);
      const entry: QueueEntry = {
        id: `q-${Date.now()}`,
        tokenNumber,
        departmentId,
        doctorId,
        patientName: patientName.trim(),
        studentId: studentId.trim(),
        status: 'Waiting',
        joinedAt: formatCurrentTime(),
        room: doc?.room || 'Room 101',
        isWalkIn: true,
      };

      setQueue((prev) => [...prev, entry]);
      setAppointments((prev) => [
        {
          id: `APT-2026-${Math.floor(6000 + Math.random() * 3900)}`,
          tokenNumber,
          departmentId,
          doctorId,
          patientName: patientName.trim(),
          studentId: studentId.trim(),
          date: TODAY_ISO,
          timeSlot: 'Walk-in',
          reason: 'On-campus walk-in registration',
          status: 'In Queue',
          createdAt: formatCurrentTime(),
        },
        ...prev,
      ]);

      setLastUpdatedAt(formatCurrentTime());
      return entry;
    },
    [appointments, doctors, queue]
  );

  const toggleDoctorStatus = useCallback((doctorId: string, status: DoctorStatus) => {
    setDoctors((prev) =>
      prev.map((d) => (d.id === doctorId ? { ...d, status } : d))
    );
    setLastUpdatedAt(formatCurrentTime());
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updateProfile = useCallback(
    (updates: Partial<StudentProfile>) => {
      const prevStudentId = profile.studentId;
      const nextName = updates.name !== undefined ? updates.name.trim() : profile.name;
      const nextStudentId =
        updates.studentId !== undefined ? updates.studentId.trim() : profile.studentId;

      setProfile((prev) => ({
        ...prev,
        ...updates,
        name: nextName || prev.name,
        studentId: nextStudentId || prev.studentId,
      }));

      if (updates.name !== undefined || updates.studentId !== undefined) {
        setAppointments((prev) =>
          prev.map((a) =>
            a.studentId === prevStudentId
              ? {
                  ...a,
                  patientName: nextName || a.patientName,
                  studentId: nextStudentId || a.studentId,
                }
              : a
          )
        );
        setQueue((prev) =>
          prev.map((q) =>
            q.studentId === prevStudentId
              ? {
                  ...q,
                  patientName: nextName || q.patientName,
                  studentId: nextStudentId || q.studentId,
                }
              : q
          )
        );
      }
    },
    [profile.name, profile.studentId]
  );

  const getQueueStats = useCallback(
    (departmentId: DepartmentId, targetToken?: string): QueueStats => {
      const department = DEPARTMENTS.find((d) => d.id === departmentId)!;
      const deptQueue = queue.filter((q) => q.departmentId === departmentId);
      const currentlyServing = deptQueue.find((q) => q.status === 'Serving') || null;
      const waitingList = deptQueue.filter((q) => q.status === 'Waiting');
      const recentlyServed = deptQueue
        .filter((q) => q.status === 'Completed' || q.status === 'Skipped')
        .slice(-5)
        .reverse();

      const trackedEntry = targetToken
        ? deptQueue.find(
            (q) => q.tokenNumber.toLowerCase() === targetToken.trim().toLowerCase()
          ) || null
        : null;

      let patientsAhead = waitingList.length;
      let estimatedWaitMins = waitingList.length * department.avgConsultationMins;
      let progressPercent = 0;
      let turnStatus: QueueStats['turnStatus'] = 'Not in Queue';

      if (trackedEntry) {
        if (trackedEntry.status === 'Serving') {
          patientsAhead = 0;
          estimatedWaitMins = 0;
          progressPercent = 100;
          turnStatus = 'Your Turn';
        } else if (trackedEntry.status === 'Completed' || trackedEntry.status === 'Skipped') {
          patientsAhead = 0;
          estimatedWaitMins = 0;
          progressPercent = 100;
          turnStatus = 'Completed';
        } else if (trackedEntry.status === 'Waiting') {
          const idx = waitingList.findIndex((w) => w.id === trackedEntry.id);
          patientsAhead = idx >= 0 ? idx : 0;
          const activeOffset = currentlyServing ? Math.ceil(department.avgConsultationMins * 0.5) : 0;
          estimatedWaitMins =
            patientsAhead === 0
              ? Math.max(2, activeOffset)
              : patientsAhead * department.avgConsultationMins + activeOffset;
          const totalInFlow = Math.max(
            1,
            recentlyServed.length + (currentlyServing ? 1 : 0) + patientsAhead + 1
          );
          const completedSteps = recentlyServed.length + (currentlyServing ? 1 : 0);
          progressPercent = Math.min(92, Math.max(18, Math.round((completedSteps / totalInFlow) * 100)));
          turnStatus = patientsAhead <= 1 ? 'Almost Your Turn' : 'Waiting';
        }
      }

      return {
        department,
        currentlyServing,
        waitingList,
        recentlyServed,
        trackedEntry,
        patientsAhead,
        estimatedWaitMins,
        progressPercent,
        turnStatus,
      };
    },
    [queue]
  );

  const getTokenDetails = useCallback(
    (tokenNumber: string) => {
      const normalized = tokenNumber.trim().toLowerCase();
      const entry =
        queue.find((q) => q.tokenNumber.toLowerCase() === normalized) || null;
      if (!entry) return { entry: null, stats: null };
      return {
        entry,
        stats: getQueueStats(entry.departmentId, entry.tokenNumber),
      };
    },
    [getQueueStats, queue]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setDoctors(INITIAL_DOCTORS);
    setAppointments(INITIAL_APPOINTMENTS);
    setQueue(INITIAL_QUEUE);
    setNotifications(INITIAL_NOTIFICATIONS);
    setProfile(INITIAL_STUDENT_PROFILE);
    setTrackedToken('GM-108');
    setLastUpdatedAt(formatCurrentTime());
  }, []);

  // Optional auto-simulation timer when explicitly enabled
  useEffect(() => {
    if (!simulationEnabled) return;
    const timer = setInterval(() => {
      // Advance general medicine if waiting entries exist; otherwise cycle another dept
      const activeDepts = DEPARTMENTS.filter((dept) =>
        queue.some((q) => q.departmentId === dept.id && q.status === 'Waiting')
      );
      if (activeDepts.length > 0) {
        callNextToken(activeDepts[0].id);
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [callNextToken, queue, simulationEnabled]);

  const value = useMemo<ClinicContextValue>(
    () => ({
      role,
      view,
      studentTab,
      staffTab,
      departments: DEPARTMENTS,
      doctors,
      appointments,
      queue,
      notifications,
      profile,
      trackedToken,
      simulationEnabled,
      lastUpdatedAt,
      setView,
      setStudentTab,
      setStaffTab,
      setTrackedToken,
      setSimulationEnabled,
      loginAsStudent,
      loginAsStaff,
      logout,
      bookAppointment,
      cancelAppointment,
      callNextToken,
      completeCurrentToken,
      skipCurrentToken,
      recallCurrentToken,
      issueWalkInToken,
      toggleDoctorStatus,
      markNotificationRead,
      markAllNotificationsRead,
      updateProfile,
      getQueueStats,
      getTokenDetails,
      resetDemoData,
    }),
    [
      appointments,
      bookAppointment,
      callNextToken,
      cancelAppointment,
      completeCurrentToken,
      doctors,
      getQueueStats,
      getTokenDetails,
      issueWalkInToken,
      lastUpdatedAt,
      loginAsStaff,
      loginAsStudent,
      logout,
      markAllNotificationsRead,
      markNotificationRead,
      notifications,
      profile,
      queue,
      recallCurrentToken,
      resetDemoData,
      role,
      simulationEnabled,
      skipCurrentToken,
      staffTab,
      studentTab,
      toggleDoctorStatus,
      trackedToken,
      updateProfile,
      view,
    ]
  );

  return <ClinicContext.Provider value={value}>{children}</ClinicContext.Provider>;
};

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error('useClinic must be used within ClinicProvider');
  return ctx;
}
