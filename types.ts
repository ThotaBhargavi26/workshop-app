
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface Subject {
  id: string;
  name: string;
}

export interface AttendanceRecord {
  date: string;
  status: AttendanceStatus;
  subjectId: string;
}

export interface MarkRecord {
  subjectId: string;
  score: number;
  maxScore: number;
  date: string;
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  email: string;
  attendance: AttendanceRecord[];
  marks: MarkRecord[];
}

export enum NavSection {
  Dashboard = 'dashboard',
  Students = 'students',
  Subjects = 'subjects',
  Gradebook = 'gradebook'
}
