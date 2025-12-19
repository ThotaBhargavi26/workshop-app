
import React from 'react';
import { Student, AttendanceStatus, Subject } from '../types';

interface StudentTableProps {
  students: Student[];
  selectedSubjectId: string;
  onMarkAttendance: (studentId: string, status: AttendanceStatus) => void;
  onRemoveStudent: (id: string) => void;
}

const StudentTable: React.FC<StudentTableProps> = ({ students, selectedSubjectId, onMarkAttendance, onRemoveStudent }) => {
  const calculatePercentage = (student: Student, subjectId?: string) => {
    const records = subjectId 
      ? student.attendance.filter(r => r.subjectId === subjectId)
      : student.attendance;
    
    if (records.length === 0) return 0;
    const present = records.filter(r => r.status === 'present').length;
    return Math.round((present / records.length) * 100);
  };

  const getStatusColor = (percentage: number) => {
    if (percentage < 75) return 'text-red-600 bg-red-50';
    if (percentage < 85) return 'text-amber-600 bg-amber-50';
    return 'text-emerald-600 bg-emerald-50';
  };

  return (
    <div className="overflow-x-auto bg-white rounded-2xl border border-slate-100 shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-100">
            <th className="px-6 py-4 text-sm font-semibold text-slate-600">Student</th>
            <th className="px-6 py-4 text-sm font-semibold text-slate-600">Roll No</th>
            <th className="px-6 py-4 text-sm font-semibold text-slate-600">Overall %</th>
            <th className="px-6 py-4 text-sm font-semibold text-slate-600">Subject %</th>
            <th className="px-6 py-4 text-sm font-semibold text-slate-600">Actions Today</th>
            <th className="px-6 py-4 text-sm font-semibold text-slate-600"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {students.map((student) => {
            const overallPerc = calculatePercentage(student);
            const subjectPerc = calculatePercentage(student, selectedSubjectId);
            const today = new Date().toISOString().split('T')[0];
            const hasAttendedToday = student.attendance.some(r => r.date === today && r.subjectId === selectedSubjectId);

            return (
              <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{student.name}</p>
                      <p className="text-xs text-slate-500">{student.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">{student.rollNumber}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(overallPerc)}`}>
                    {overallPerc}%
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(subjectPerc)}`}>
                    {subjectPerc}%
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => onMarkAttendance(student.id, 'present')}
                      disabled={hasAttendedToday || !selectedSubjectId}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        hasAttendedToday || !selectedSubjectId
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      Present
                    </button>
                    <button
                      onClick={() => onMarkAttendance(student.id, 'absent')}
                      disabled={hasAttendedToday || !selectedSubjectId}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        hasAttendedToday || !selectedSubjectId
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                        : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                      }`}
                    >
                      Absent
                    </button>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => onRemoveStudent(student.id)}
                    className="text-slate-400 hover:text-rose-500 transition-colors p-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {students.length === 0 && (
        <div className="py-12 text-center">
          <p className="text-slate-400 italic">No students added yet.</p>
        </div>
      )}
    </div>
  );
};

export default StudentTable;
