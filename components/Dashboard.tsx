
import React, { useState, useEffect } from 'react';
import { Student, Subject } from '../types';
import StatCard from './StatCard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend, LineChart, Line } from 'recharts';
import { getStudentInsights } from '../services/geminiService';

interface DashboardProps {
  students: Student[];
  subjects: Subject[];
}

const Dashboard: React.FC<DashboardProps> = ({ students, subjects }) => {
  const [aiInsights, setAiInsights] = useState<string | null>(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const totalStudents = students.length;
  
  // Calculate average marks across all students/subjects
  const allMarks = students.flatMap(s => s.marks.map(m => (m.score / m.maxScore) * 100));
  const avgMarks = allMarks.length > 0 
    ? Math.round(allMarks.reduce((a, b) => a + b, 0) / allMarks.length)
    : 0;

  const avgAttendance = students.length > 0 
    ? Math.round(students.reduce((acc, s) => {
        const present = s.attendance.filter(r => r.status === 'present').length;
        return acc + (s.attendance.length > 0 ? (present / s.attendance.length) * 100 : 0);
      }, 0) / totalStudents)
    : 0;

  const subjectChartData = subjects.map(sub => {
    // Avg Attendance for subject
    const attRecords = students.flatMap(s => s.attendance.filter(r => r.subjectId === sub.id));
    const attPresent = attRecords.filter(r => r.status === 'present').length;
    const attPerc = attRecords.length > 0 ? Math.round((attPresent / attRecords.length) * 100) : 0;

    // Avg Marks for subject
    const markRecords = students.flatMap(s => s.marks.filter(m => m.subjectId === sub.id));
    const markPerc = markRecords.length > 0 
      ? Math.round(markRecords.reduce((acc, m) => acc + (m.score / m.maxScore * 100), 0) / markRecords.length)
      : 0;

    return {
      name: sub.name,
      attendance: attPerc,
      marks: markPerc
    };
  });

  const fetchInsights = async () => {
    if (students.length === 0 || subjects.length === 0) return;
    setLoadingInsights(true);
    const insights = await getStudentInsights(students, subjects);
    setAiInsights(insights);
    setLoadingInsights(false);
  };

  useEffect(() => {
    if (students.length > 0) fetchInsights();
  }, [students.length, subjects.length]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Students" 
          value={totalStudents} 
          color="bg-indigo-100 text-indigo-600" 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>} 
        />
        <StatCard 
          title="Avg. Grade" 
          value={`${avgMarks}%`} 
          color="bg-amber-100 text-amber-600" 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg>} 
        />
        <StatCard 
          title="Avg. Attendance" 
          value={`${avgAttendance}%`} 
          color="bg-emerald-100 text-emerald-600" 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>} 
        />
        <StatCard 
          title="Low Performance" 
          value={students.filter(s => {
            const m = s.marks.map(x => (x.score/x.maxScore)*100);
            return m.length > 0 && Math.min(...m) < 40;
          }).length} 
          color="bg-rose-100 text-rose-600" 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 17c-.77 1.333.192 3 1.732 3z" /></svg>} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
            Subject Performance Overview
          </h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} unit="%" />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
                <Bar dataKey="attendance" name="Avg Attendance" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="marks" name="Avg Marks" fill="#fbbf24" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col h-full">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-500" fill="currentColor" viewBox="0 0 20 20"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" /></svg>
              Academic AI Insights
            </h3>
            <button 
              onClick={fetchInsights}
              disabled={loadingInsights}
              className="text-indigo-600 hover:text-indigo-700 text-sm font-medium transition-colors"
            >
              {loadingInsights ? 'Analyzing Academic Data...' : 'Refresh AI'}
            </button>
          </div>
          
          <div className="bg-slate-50 rounded-xl p-5 flex-grow overflow-y-auto max-h-[300px] border border-slate-100">
            {loadingInsights ? (
              <div className="flex flex-col items-center justify-center h-full space-y-3">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-500 text-sm italic">Gemini is checking correlations...</p>
              </div>
            ) : (
              <div className="text-slate-600 text-sm whitespace-pre-wrap leading-relaxed">
                {aiInsights || "Track attendance and enter subject marks to see AI-driven class performance analysis."}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
