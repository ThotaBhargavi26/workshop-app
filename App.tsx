
import React, { useState, useEffect } from 'react';
import { Student, AttendanceStatus, NavSection, Subject, MarkRecord } from './types';
import Dashboard from './components/Dashboard';
import StudentTable from './components/StudentTable';

const INITIAL_SUBJECTS: Subject[] = [
  { id: 'sub-1', name: 'Mathematics' },
  { id: 'sub-2', name: 'Computer Science' },
  { id: 'sub-3', name: 'Physics' },
];

const INITIAL_STUDENTS: Student[] = [
  { id: '1', name: 'Alice Johnson', rollNumber: 'CS101', email: 'alice@edu.com', attendance: [
    { date: '2023-10-01', status: 'present', subjectId: 'sub-1' },
    { date: '2023-10-01', status: 'present', subjectId: 'sub-2' },
  ], marks: [
    { subjectId: 'sub-1', score: 85, maxScore: 100, date: '2023-10-15' },
    { subjectId: 'sub-2', score: 92, maxScore: 100, date: '2023-10-15' },
  ]},
  { id: '2', name: 'Bob Smith', rollNumber: 'CS102', email: 'bob@edu.com', attendance: [
    { date: '2023-10-01', status: 'present', subjectId: 'sub-1' },
    { date: '2023-10-01', status: 'absent', subjectId: 'sub-2' },
  ], marks: [
    { subjectId: 'sub-1', score: 45, maxScore: 100, date: '2023-10-15' },
    { subjectId: 'sub-2', score: 38, maxScore: 100, date: '2023-10-15' },
  ]},
];

const App: React.FC = () => {
  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('edutrack_students_v2');
    return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
  });
  
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('edutrack_subjects_v2');
    return saved ? JSON.parse(saved) : INITIAL_SUBJECTS;
  });

  const [activeTab, setActiveTab] = useState<NavSection>(NavSection.Dashboard);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || '');
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  
  const [newStudent, setNewStudent] = useState({ name: '', roll: '', email: '' });
  const [newSubjectName, setNewSubjectName] = useState('');

  useEffect(() => {
    localStorage.setItem('edutrack_students_v2', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('edutrack_subjects_v2', JSON.stringify(subjects));
    if (!selectedSubjectId && subjects.length > 0) setSelectedSubjectId(subjects[0].id);
  }, [subjects]);

  const handleMarkAttendance = (studentId: string, status: AttendanceStatus) => {
    if (!selectedSubjectId) return;
    const today = new Date().toISOString().split('T')[0];
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        if (s.attendance.some(r => r.date === today && r.subjectId === selectedSubjectId)) return s;
        return {
          ...s,
          attendance: [...s.attendance, { date: today, status, subjectId: selectedSubjectId }]
        };
      }
      return s;
    }));
  };

  const updateMarks = (studentId: string, subjectId: string, score: number, maxScore: number) => {
    setStudents(prev => prev.map(s => {
      if (s.id === studentId) {
        const existingMarkIndex = s.marks.findIndex(m => m.subjectId === subjectId);
        const newMarks = [...s.marks];
        const newRecord: MarkRecord = { 
          subjectId, 
          score, 
          maxScore, 
          date: new Date().toISOString().split('T')[0] 
        };

        if (existingMarkIndex >= 0) {
          newMarks[existingMarkIndex] = newRecord;
        } else {
          newMarks.push(newRecord);
        }
        return { ...s, marks: newMarks };
      }
      return s;
    }));
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.name || !newStudent.roll) return;
    const student: Student = {
      id: Date.now().toString(),
      name: newStudent.name,
      rollNumber: newStudent.roll,
      email: newStudent.email || `${newStudent.name.toLowerCase().replace(' ', '.')}@edu.com`,
      attendance: [],
      marks: []
    };
    setStudents([...students, student]);
    setNewStudent({ name: '', roll: '', email: '' });
    setShowAddStudentModal(false);
  };

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim()) return;
    const sub: Subject = {
      id: `sub-${Date.now()}`,
      name: newSubjectName.trim()
    };
    setSubjects([...subjects, sub]);
    setNewSubjectName('');
    setShowAddSubjectModal(false);
  };

  const removeSubject = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id));
    if (selectedSubjectId === id) setSelectedSubjectId(subjects[0]?.id || '');
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden lg:flex">
        <div className="p-8 border-b border-slate-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">EduTrack AI</h1>
          </div>
        </div>

        <nav className="flex-grow p-4 space-y-1">
          <button onClick={() => setActiveTab(NavSection.Dashboard)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === NavSection.Dashboard ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            Dashboard
          </button>
          <button onClick={() => setActiveTab(NavSection.Students)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === NavSection.Students ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            Attendance
          </button>
          <button onClick={() => setActiveTab(NavSection.Gradebook)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === NavSection.Gradebook ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            Gradebook
          </button>
          <button onClick={() => setActiveTab(NavSection.Subjects)} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeTab === NavSection.Subjects ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm' : 'text-slate-500 hover:bg-slate-50'}`}>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
            Subjects
          </button>
        </nav>
      </aside>

      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-slate-800 capitalize">{activeTab.replace('-', ' ')}</h2>
            <p className="text-xs text-slate-400">EduTrack Academic Manager</p>
          </div>
          <div className="flex items-center gap-3">
            {(activeTab === NavSection.Students || activeTab === NavSection.Gradebook) && (
              <select 
                value={selectedSubjectId} 
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {subjects.map(sub => <option key={sub.id} value={sub.id}>{sub.name}</option>)}
                {subjects.length === 0 && <option value="">No Subjects</option>}
              </select>
            )}
            <button 
              onClick={() => activeTab === NavSection.Subjects ? setShowAddSubjectModal(true) : setShowAddStudentModal(true)}
              className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-all flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
              {activeTab === NavSection.Subjects ? 'Add Subject' : 'Add Student'}
            </button>
          </div>
        </header>

        <div className="flex-grow overflow-y-auto p-8">
          {activeTab === NavSection.Dashboard && <Dashboard students={students} subjects={subjects} />}
          
          {activeTab === NavSection.Students && (
            <div className="space-y-6">
              {!selectedSubjectId ? (
                <div className="bg-amber-50 border border-amber-100 p-8 rounded-3xl text-center">
                  <p className="text-amber-700 font-medium">Please add a subject first to track attendance.</p>
                </div>
              ) : (
                <StudentTable 
                  students={students} 
                  selectedSubjectId={selectedSubjectId}
                  onMarkAttendance={handleMarkAttendance}
                  onRemoveStudent={(id) => setStudents(students.filter(s => s.id !== id))}
                />
              )}
            </div>
          )}

          {activeTab === NavSection.Gradebook && (
            <div className="space-y-6">
              {!selectedSubjectId ? (
                <div className="bg-amber-50 border border-amber-100 p-8 rounded-3xl text-center">
                  <p className="text-amber-700 font-medium">Select a subject to manage marks.</p>
                </div>
              ) : (
                <div className="overflow-x-auto bg-white rounded-2xl border border-slate-100 shadow-sm">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">Student</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">Current Marks</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">Percentage</th>
                        <th className="px-6 py-4 text-sm font-semibold text-slate-600">Update Scores</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {students.map(student => {
                        const mark = student.marks.find(m => m.subjectId === selectedSubjectId);
                        const perc = mark ? Math.round((mark.score / mark.maxScore) * 100) : 0;
                        return (
                          <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <p className="font-semibold text-slate-800">{student.name}</p>
                              <p className="text-xs text-slate-500">{student.rollNumber}</p>
                            </td>
                            <td className="px-6 py-4 font-mono text-sm text-slate-600">
                              {mark ? `${mark.score} / ${mark.maxScore}` : 'Not Graded'}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-bold ${perc < 40 ? 'bg-red-50 text-red-600' : perc < 75 ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                {perc}%
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex gap-2 items-center">
                                <input 
                                  type="number" 
                                  placeholder="Score" 
                                  className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                                  defaultValue={mark?.score}
                                  onBlur={(e) => updateMarks(student.id, selectedSubjectId, Number(e.target.value), mark?.maxScore || 100)}
                                />
                                <span className="text-slate-400">/</span>
                                <input 
                                  type="number" 
                                  placeholder="Max" 
                                  className="w-20 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                                  defaultValue={mark?.maxScore || 100}
                                  onBlur={(e) => updateMarks(student.id, selectedSubjectId, mark?.score || 0, Number(e.target.value))}
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === NavSection.Subjects && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {subjects.map(sub => (
                <div key={sub.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center font-bold">
                      {sub.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{sub.name}</p>
                      <p className="text-xs text-slate-400">ID: {sub.id}</p>
                    </div>
                  </div>
                  <button onClick={() => removeSubject(sub.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              ))}
              <button 
                onClick={() => setShowAddSubjectModal(true)}
                className="border-2 border-dashed border-slate-200 p-6 rounded-2xl text-slate-400 hover:border-indigo-400 hover:text-indigo-500 transition-all flex flex-col items-center justify-center gap-2"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                <span className="font-medium">Add New Subject</span>
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      {(showAddStudentModal || showAddSubjectModal) && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold text-slate-800 mb-6">
              {showAddSubjectModal ? 'Create New Subject' : 'Add New Student'}
            </h3>
            
            {showAddSubjectModal ? (
              <form onSubmit={handleAddSubject} className="space-y-4">
                <input 
                  autoFocus 
                  type="text" 
                  placeholder="Subject Name (e.g. Biology)"
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowAddSubjectModal(false)} className="flex-1 py-3 font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                  <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-100">Add Subject</button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleAddStudent} className="space-y-4">
                <input autoFocus type="text" placeholder="Full Name" value={newStudent.name} onChange={(e) => setNewStudent({...newStudent, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20" />
                <input type="text" placeholder="Roll Number" value={newStudent.roll} onChange={(e) => setNewStudent({...newStudent, roll: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20" />
                <input type="email" placeholder="Email Address" value={newStudent.email} onChange={(e) => setNewStudent({...newStudent, email: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/20" />
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowAddStudentModal(false)} className="flex-1 py-3 font-semibold text-slate-500 hover:bg-slate-50 rounded-xl">Cancel</button>
                  <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-100">Add Student</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
