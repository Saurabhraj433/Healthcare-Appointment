export type DepartmentId = 'general' | 'dental' | 'dermatology' | 'orthopaedics' | 'eyecare';

export type DoctorStatus = 'Available' | 'In Consultation' | 'On Break';

export type AppointmentStatus =
  | 'Upcoming'
  | 'In Queue'
  | 'In Consultation'
  | 'Completed'
  | 'Cancelled'
  | 'Skipped';

export type QueueEntryStatus = 'Waiting' | 'Serving' | 'Completed' | 'Skipped';

export type UserRole = 'guest' | 'student' | 'staff';

export type AppView = 'landing' | 'student' | 'staff' | 'public-queue';

export type StudentTab =
  | 'overview'
  | 'book'
  | 'appointments'
  | 'queue'
  | 'history'
  | 'notifications'
  | 'profile';

export type StaffTab = 'console' | 'appointments' | 'doctors' | 'walkin';

export interface Department {
  id: DepartmentId;
  name: string;
  shortCode: string;
  description: string;
  room: string;
  avgConsultationMins: number;
  floor: string;
  hours: string;
}

export interface Doctor {
  id: string;
  name: string;
  departmentId: DepartmentId;
  specialization: string;
  qualification: string;
  experienceYears: number;
  availableDays: string[];
  status: DoctorStatus;
  room: string;
  avatarBg: string;
  avatarAccent: string;
  initials: string;
  rating: number;
  patientsToday: number;
  nextSlot: string;
}

export interface Appointment {
  id: string;
  tokenNumber: string;
  departmentId: DepartmentId;
  doctorId: string;
  patientName: string;
  studentId: string;
  date: string;
  timeSlot: string;
  reason: string;
  status: AppointmentStatus;
  createdAt: string;
  followUpDate?: string;
  diagnosis?: string;
  prescription?: string;
  notes?: string;
}

export interface QueueEntry {
  id: string;
  tokenNumber: string;
  departmentId: DepartmentId;
  doctorId: string;
  patientName: string;
  studentId: string;
  status: QueueEntryStatus;
  joinedAt: string;
  servedAt?: string;
  completedAt?: string;
  room: string;
  isWalkIn?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'turn' | 'reminder' | 'booking' | 'system';
  timestamp: string;
  read: boolean;
  relatedToken?: string;
}

export interface StudentProfile {
  name: string;
  studentId: string;
  email: string;
  phone: string;
  program: string;
  year: string;
  hostel: string;
  bloodGroup: string;
  allergies: string;
  emergencyContact: string;
  notifySms: boolean;
  notifyEmail: boolean;
  notifyTurnAlert: boolean;
}
