import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { PlusCircle, Trash2, UserPlus, Users, BookOpen, RefreshCw, Link, Shield, Key } from 'lucide-react';

const BLANK_USER = { name: '', email: '', password: '', phone: '', badgeText: '' };
const BLANK_STUDENT = {
  name: '', classId: '', rollNumber: '', dateOfBirth: '', gender: '',
  address: '', nationality: '', bloodGroup: '', religion: '',
  admissionDate: new Date().toISOString().split('T')[0],
  emergencyContactName: '', emergencyContactPhone: '', medicalNotes: '',
  parentName: '', parentEmail: '', parentPhone: '',
  loginEmail: '', loginPassword: ''
};

export const AdminView: React.FC = () => {
  const {
    schoolUsers, schoolClasses, parentTeacherMatches, students,
    addSchoolUser, deleteSchoolUser, setUserPassword, resetUserPassword,
    createSchoolClass, deleteSchoolClass, matchParentToTeacher, admitStudent,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'students' | 'teachers' | 'parents' | 'classes' | 'matches'>('students');
  const [newTeacher, setNewTeacher] = useState({ ...BLANK_USER });
  const [newParent, setNewParent] = useState({ ...BLANK_USER });
  const [newStudent, setNewStudent] = useState({ ...BLANK_STUDENT });
  const [newClassName, setNewClassName] = useState('');
  const [selectedParentId, setSelectedParentId] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [pwModal, setPwModal] = useState<{ id: string; name: string } | null>(null);
  const [newPw, setNewPw] = useState('');
  const [admittedStudentResult, setAdmittedStudentResult] = useState<any>(null);

  const teachers = schoolUsers.filter(u => u.role === 'teacher');
  const parents = schoolUsers.filter(u => u.role === 'parent');

  const handleAdmitStudent = async () => {
    if (!newStudent.name) return;
    const res = await admitStudent({ ...newStudent });
    if (res) setAdmittedStudentResult(res);
    setNewStudent({ ...BLANK_STUDENT, admissionDate: new Date().toISOString().split('T')[0] });
  };

  const handleSetPw = async () => {
    if (!pwModal || newPw.length < 6) return;
    await setUserPassword(pwModal.id, newPw);
    setPwModal(null); setNewPw('');
  };

  const F = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <div>
      <label className="text-xs font-bold text-slate-700 block mb-1">{label}</label>
      {children}
    </div>
  );

  const inputCls = "w-full p-3 bg-white border border-slate-200 rounded-2xl text-sm focus:outline-none focus:border-violet-500";

  return (
    <div className="space-y-6 pb-16 animate-in fade-in duration-300">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center gap-3">
        <Shield className="w-8 h-8 text-violet-600 shrink-0" />
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">School Administration</h1>
          <p className="text-slate-500 text-sm">Manage students, teachers, parents, classes, and timetable</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-slate-200 bg-white rounded-t-3xl px-4 pt-4 gap-1 shadow-xs">
        {[
          { id: 'students', label: 'Students', icon: <Users className="w-4 h-4" /> },
          { id: 'teachers', label: 'Teachers', icon: <UserPlus className="w-4 h-4" /> },
          { id: 'parents', label: 'Parents', icon: <Users className="w-4 h-4" /> },
          { id: 'classes', label: 'Classes', icon: <BookOpen className="w-4 h-4" /> },
          { id: 'matches', label: 'Parent-Teacher Match', icon: <Link className="w-4 h-4" /> },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id as any)}
            className={`px-5 py-3.5 font-extrabold text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer rounded-t-2xl ${
              activeTab === tab.id ? 'border-violet-600 text-violet-700 bg-violet-50/60' : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}>
            {tab.icon}{tab.label}
          </button>
        ))}
      </div>

      {/* ─── STUDENTS ──────────────────────────────────────── */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-b-3xl border border-slate-200 shadow-xs overflow-hidden">
          {/* Admit Form */}
          <div className="p-6 border-b border-slate-100 bg-violet-50/40">
            <h2 className="text-base font-extrabold text-violet-950 mb-4 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-violet-600" />Admit New Student
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
              <F label="Full Name *"><input value={newStudent.name} onChange={e => setNewStudent({ ...newStudent, name: e.target.value })} placeholder="Full name" className={inputCls} /></F>
              <F label="Assign Class"><select value={newStudent.classId} onChange={e => setNewStudent({ ...newStudent, classId: e.target.value })} className={inputCls}>
                <option value="">Select class...</option>
                {schoolClasses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select></F>
              <F label="Roll Number"><input value={newStudent.rollNumber} onChange={e => setNewStudent({ ...newStudent, rollNumber: e.target.value })} placeholder="e.g. 10A-21" className={inputCls} /></F>
              <F label="Date of Birth"><input type="date" value={newStudent.dateOfBirth} onChange={e => setNewStudent({ ...newStudent, dateOfBirth: e.target.value })} className={inputCls} /></F>
              <F label="Gender"><select value={newStudent.gender} onChange={e => setNewStudent({ ...newStudent, gender: e.target.value })} className={inputCls}>
                <option value="">Select...</option><option>Male</option><option>Female</option><option>Other</option>
              </select></F>
              <F label="Nationality"><input value={newStudent.nationality} onChange={e => setNewStudent({ ...newStudent, nationality: e.target.value })} placeholder="Nationality" className={inputCls} /></F>
              <F label="Blood Group"><input value={newStudent.bloodGroup} onChange={e => setNewStudent({ ...newStudent, bloodGroup: e.target.value })} placeholder="e.g. O+" className={inputCls} /></F>
              <F label="Religion"><input value={newStudent.religion} onChange={e => setNewStudent({ ...newStudent, religion: e.target.value })} placeholder="Religion" className={inputCls} /></F>
              <F label="Admission Date"><input type="date" value={newStudent.admissionDate} onChange={e => setNewStudent({ ...newStudent, admissionDate: e.target.value })} className={inputCls} /></F>
              <F label="Parent / Guardian Name"><input value={newStudent.parentName} onChange={e => setNewStudent({ ...newStudent, parentName: e.target.value })} placeholder="Guardian name" className={inputCls} /></F>
              <F label="Parent Email"><input type="email" value={newStudent.parentEmail} onChange={e => setNewStudent({ ...newStudent, parentEmail: e.target.value })} placeholder="Parent email" className={inputCls} /></F>
              <F label="Parent Phone"><input value={newStudent.parentPhone} onChange={e => setNewStudent({ ...newStudent, parentPhone: e.target.value })} placeholder="Phone number" className={inputCls} /></F>
              <F label="Emergency Contact"><input value={newStudent.emergencyContactName} onChange={e => setNewStudent({ ...newStudent, emergencyContactName: e.target.value })} placeholder="Emergency contact" className={inputCls} /></F>
              <F label="Emergency Phone"><input value={newStudent.emergencyContactPhone} onChange={e => setNewStudent({ ...newStudent, emergencyContactPhone: e.target.value })} placeholder="Emergency phone" className={inputCls} /></F>
              <F label="Login Email (auto if blank)"><input type="email" value={newStudent.loginEmail} onChange={e => setNewStudent({ ...newStudent, loginEmail: e.target.value })} placeholder="Auto-generated" className={inputCls} /></F>
              <F label="Login Password (auto if blank)"><input value={newStudent.loginPassword} onChange={e => setNewStudent({ ...newStudent, loginPassword: e.target.value })} placeholder="Auto-generated" className={inputCls} /></F>
              <div className="sm:col-span-2"><F label="Address"><input value={newStudent.address} onChange={e => setNewStudent({ ...newStudent, address: e.target.value })} placeholder="Residential address" className={inputCls} /></F></div>
              <div className="sm:col-span-2"><F label="Medical Notes"><input value={newStudent.medicalNotes} onChange={e => setNewStudent({ ...newStudent, medicalNotes: e.target.value })} placeholder="Allergies, conditions, medications" className={inputCls} /></F></div>
            </div>
            <button onClick={handleAdmitStudent} className="bg-violet-600 hover:bg-violet-700 text-white font-extrabold px-6 py-3 rounded-2xl flex items-center gap-2 shadow-md cursor-pointer">
              <PlusCircle className="w-4 h-4" />ADMIT STUDENT
            </button>
          </div>

          {/* Admitted result banner */}
          {admittedStudentResult && (
            <div className="mx-6 mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-sm">
              <p className="font-bold text-emerald-800 mb-1">✅ Student admitted successfully!</p>
              <p className="text-emerald-700">Login Email: <strong className="font-mono">{admittedStudentResult.login_email}</strong></p>
              <p className="text-emerald-700">Login Password: <strong className="font-mono">{admittedStudentResult.login_password_plain}</strong></p>
              <button onClick={() => setAdmittedStudentResult(null)} className="mt-2 text-xs text-emerald-600 underline cursor-pointer">Dismiss</button>
            </div>
          )}

          {/* Student list */}
          <div className="p-6">
            <h2 className="text-lg font-extrabold mb-5 text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-violet-600" />All Students ({students.length})
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {students.map(student => (
                <div key={student.id} className="bg-slate-50 border border-slate-200 rounded-3xl p-5 hover:border-violet-300 transition-all">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">{student.name}</h3>
                      <div className="flex flex-wrap gap-2 mt-1">
                        <span className="text-[11px] font-extrabold bg-violet-100 text-violet-800 px-2.5 py-0.5 rounded-full">{(student as any).class_name || student.classId || 'No class'}</span>
                        {student.rollNumber && <span className="text-[11px] font-bold bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full">Roll: {student.rollNumber}</span>}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-lg font-black text-slate-900">{student.gpa} <span className="text-[10px] text-slate-400">GPA</span></div>
                      <div className="text-[11px] font-bold text-emerald-600">{student.attendanceRate}%</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 text-xs mb-3">
                    <div className="bg-white p-2 rounded-xl border border-slate-100"><span className="font-bold text-slate-500">DOB:</span> {student.dateOfBirth || '—'}</div>
                    <div className="bg-white p-2 rounded-xl border border-slate-100"><span className="font-bold text-slate-500">Gender:</span> {student.gender || '—'}</div>
                    <div className="bg-white p-2 rounded-xl border border-slate-100"><span className="font-bold text-slate-500">Blood:</span> {student.bloodGroup || '—'}</div>
                    <div className="bg-white p-2 rounded-xl border border-slate-100"><span className="font-bold text-slate-500">Religion:</span> {student.religion || '—'}</div>
                    <div className="bg-white p-2 rounded-xl border border-slate-100 col-span-2"><span className="font-bold text-slate-500">Parent:</span> {student.parentName || '—'} | {student.parentPhone || '—'}</div>
                    <div className="bg-white p-2 rounded-xl border border-slate-100 col-span-2 break-all"><span className="font-bold text-slate-500">Address:</span> {student.address || '—'}</div>
                    <div className="bg-white p-2 rounded-xl border border-slate-100 col-span-2 break-all"><span className="font-bold text-slate-500">Medical:</span> {student.medicalNotes || 'None'}</div>
                  </div>

                  <div className="text-[11px] text-slate-500 font-mono pt-2 border-t border-slate-100">ID: {student.id}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── TEACHERS ──────────────────────────────────────── */}
      {activeTab === 'teachers' && (
        <div className="bg-white rounded-b-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-violet-50/40">
            <h2 className="text-base font-extrabold text-violet-950 mb-4 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-violet-600" />Add New Teacher
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
              <F label="Full Name *"><input value={newTeacher.name} onChange={e => setNewTeacher({ ...newTeacher, name: e.target.value })} placeholder="Teacher full name" className={inputCls} /></F>
              <F label="Email Address *"><input type="email" value={newTeacher.email} onChange={e => setNewTeacher({ ...newTeacher, email: e.target.value })} placeholder="teacher@school.edu" className={inputCls} /></F>
              <F label="Password *"><input value={newTeacher.password} onChange={e => setNewTeacher({ ...newTeacher, password: e.target.value })} placeholder="Set login password" className={inputCls} /></F>
              <F label="Phone"><input value={newTeacher.phone} onChange={e => setNewTeacher({ ...newTeacher, phone: e.target.value })} placeholder="Phone number" className={inputCls} /></F>
              <div className="sm:col-span-2">
                <F label="Title / Department"><input value={newTeacher.badgeText} onChange={e => setNewTeacher({ ...newTeacher, badgeText: e.target.value })} placeholder="e.g. Senior Physics Teacher" className={inputCls} /></F>
              </div>
            </div>
            <button onClick={() => {
              if (!newTeacher.name || !newTeacher.email || !newTeacher.password) return;
              addSchoolUser({ name: newTeacher.name, role: 'teacher', email: newTeacher.email, password: newTeacher.password, phone: newTeacher.phone, badgeText: newTeacher.badgeText });
              setNewTeacher({ ...BLANK_USER });
            }} className="bg-violet-600 hover:bg-violet-700 text-white font-extrabold px-6 py-3 rounded-2xl flex items-center gap-2 shadow-md cursor-pointer">
              <PlusCircle className="w-4 h-4" />ADD TEACHER
            </button>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            {teachers.length === 0 && <p className="text-slate-500 font-medium col-span-full text-center py-8">No teachers added yet.</p>}
            {teachers.map(t => (
              <div key={t.id} className="bg-slate-50 border border-slate-200 rounded-3xl p-5 hover:border-violet-300 transition-all">
                <div className="flex items-start gap-4 mb-3">
                  <img src={t.avatar} alt={t.name} className="w-14 h-14 rounded-full object-cover border-2 border-violet-600 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 truncate">{t.name}</h3>
                    <p className="text-xs text-violet-700 font-semibold truncate">{t.email}</p>
                    <span className="text-[11px] font-extrabold bg-violet-100 text-violet-800 px-2.5 py-0.5 rounded-full inline-block mt-1">{t.badgeText || 'Faculty Member'}</span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200">
                  <button onClick={() => { setPwModal({ id: t.id, name: t.name }); setNewPw(''); }}
                    className="text-xs px-3 py-2 bg-blue-100 text-blue-800 rounded-xl font-extrabold flex items-center gap-1.5 hover:bg-blue-200 cursor-pointer">
                    <Key className="w-3.5 h-3.5" />SET PASSWORD
                  </button>
                  <button onClick={() => resetUserPassword(t.id)}
                    className="text-xs px-3 py-2 bg-amber-100 text-amber-800 rounded-xl font-extrabold flex items-center gap-1.5 hover:bg-amber-200 cursor-pointer">
                    <RefreshCw className="w-3.5 h-3.5" />RESET
                  </button>
                  <button onClick={() => deleteSchoolUser(t.id)}
                    className="text-xs px-3 py-2 bg-rose-100 text-rose-700 rounded-xl font-extrabold flex items-center gap-1.5 hover:bg-rose-200 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />REMOVE
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── PARENTS ──────────────────────────────────────── */}
      {activeTab === 'parents' && (
        <div className="bg-white rounded-b-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-violet-50/40">
            <h2 className="text-base font-extrabold text-violet-950 mb-4 flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-violet-600" />Add New Parent / Guardian
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
              <F label="Full Name *"><input value={newParent.name} onChange={e => setNewParent({ ...newParent, name: e.target.value })} placeholder="Guardian full name" className={inputCls} /></F>
              <F label="Email Address *"><input type="email" value={newParent.email} onChange={e => setNewParent({ ...newParent, email: e.target.value })} placeholder="parent@email.com" className={inputCls} /></F>
              <F label="Password *"><input value={newParent.password} onChange={e => setNewParent({ ...newParent, password: e.target.value })} placeholder="Set login password" className={inputCls} /></F>
              <F label="Phone"><input value={newParent.phone} onChange={e => setNewParent({ ...newParent, phone: e.target.value })} placeholder="Phone number" className={inputCls} /></F>
            </div>
            <button onClick={() => {
              if (!newParent.name || !newParent.email || !newParent.password) return;
              addSchoolUser({ name: newParent.name, role: 'parent', email: newParent.email, password: newParent.password, phone: newParent.phone });
              setNewParent({ ...BLANK_USER });
            }} className="bg-violet-600 hover:bg-violet-700 text-white font-extrabold px-6 py-3 rounded-2xl flex items-center gap-2 shadow-md cursor-pointer">
              <PlusCircle className="w-4 h-4" />ADD PARENT
            </button>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            {parents.length === 0 && <p className="text-slate-500 font-medium col-span-full text-center py-8">No parents added yet.</p>}
            {parents.map(p => {
              const child = students.find(s => s.id === p.associatedStudentId);
              return (
                <div key={p.id} className="bg-slate-50 border border-slate-200 rounded-3xl p-5 hover:border-violet-300 transition-all">
                  <div className="flex items-start gap-4 mb-3">
                    <img src={p.avatar} alt={p.name} className="w-14 h-14 rounded-full object-cover border-2 border-violet-600 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-900 truncate">{p.name}</h3>
                      <p className="text-xs text-violet-700 font-semibold truncate">{p.email}</p>
                      {child && <span className="text-[11px] font-extrabold bg-violet-100 text-violet-800 px-2.5 py-0.5 rounded-full inline-block mt-1">Child: {child.name}</span>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200">
                    <button onClick={() => { setPwModal({ id: p.id, name: p.name }); setNewPw(''); }}
                      className="text-xs px-3 py-2 bg-blue-100 text-blue-800 rounded-xl font-extrabold flex items-center gap-1.5 hover:bg-blue-200 cursor-pointer">
                      <Key className="w-3.5 h-3.5" />SET PASSWORD
                    </button>
                    <button onClick={() => resetUserPassword(p.id)}
                      className="text-xs px-3 py-2 bg-amber-100 text-amber-800 rounded-xl font-extrabold flex items-center gap-1.5 hover:bg-amber-200 cursor-pointer">
                      <RefreshCw className="w-3.5 h-3.5" />RESET
                    </button>
                    <button onClick={() => deleteSchoolUser(p.id)}
                      className="text-xs px-3 py-2 bg-rose-100 text-rose-700 rounded-xl font-extrabold flex items-center gap-1.5 hover:bg-rose-200 cursor-pointer">
                      <Trash2 className="w-3.5 h-3.5" />REMOVE
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── CLASSES ──────────────────────────────────────── */}
      {activeTab === 'classes' && (
        <div className="bg-white rounded-b-3xl border border-slate-200 shadow-xs p-6">
          <div className="flex flex-wrap gap-3 mb-6 bg-slate-50 p-5 rounded-3xl border border-slate-200">
            <div className="flex-1 min-w-[200px]">
              <label className="text-xs font-bold text-slate-700 block mb-1">Class Name *</label>
              <input value={newClassName} onChange={e => setNewClassName(e.target.value)} placeholder="e.g. Grade 10A" className={inputCls} />
            </div>
            <div className="flex items-end">
              <button onClick={() => { if (!newClassName) return; createSchoolClass(newClassName, ''); setNewClassName(''); }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-7 py-3 rounded-2xl cursor-pointer shadow-md flex items-center gap-2">
                <PlusCircle className="w-4 h-4" />Create Class
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {schoolClasses.length === 0 && <p className="text-slate-500 font-medium col-span-full text-center py-8">No classes yet. Create the first one above.</p>}
            {schoolClasses.map(cls => (
              <div key={cls.id} className="bg-slate-50 border border-slate-200 rounded-3xl p-5 flex items-center justify-between hover:border-violet-300 transition-all">
                <div>
                  <div className="font-extrabold text-slate-900 text-lg">{cls.name}</div>
                  <div className="text-xs font-semibold text-violet-700 bg-violet-100 px-3 py-0.5 rounded-full inline-block mt-1">
                    {cls.studentCount || 0} students
                  </div>
                </div>
                <button onClick={() => deleteSchoolClass(cls.id)}
                  className="p-2.5 bg-rose-100 text-rose-700 rounded-2xl hover:bg-rose-200 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── MATCHES ──────────────────────────────────────── */}
      {activeTab === 'matches' && (
        <div className="bg-white rounded-b-3xl border border-slate-200 shadow-xs p-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 bg-violet-50/50 p-5 rounded-3xl border border-violet-100 mb-8">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Select Parent</label>
              <select value={selectedParentId} onChange={e => setSelectedParentId(e.target.value)} className={inputCls}>
                <option value="">Select a parent...</option>
                {parents.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Assign to Teacher</label>
              <select value={selectedTeacherId} onChange={e => setSelectedTeacherId(e.target.value)} className={inputCls}>
                <option value="">Select a teacher...</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Student Context</label>
              <select value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)} className={inputCls}>
                <option value="">Select a student...</option>
                {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div className="flex items-end">
              <button onClick={() => {
                if (!selectedParentId || !selectedTeacherId) return;
                matchParentToTeacher(selectedParentId, selectedTeacherId, selectedStudentId || students[0]?.id || '');
                setSelectedParentId(''); setSelectedTeacherId(''); setSelectedStudentId('');
              }} className="w-full bg-violet-600 hover:bg-violet-700 text-white font-extrabold py-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-md">
                <Link className="w-4 h-4" />CREATE MATCH
              </button>
            </div>
          </div>

          <h3 className="font-bold text-xs uppercase tracking-widest text-slate-400 mb-4">Active Matches</h3>
          {parentTeacherMatches.length === 0 && <p className="text-slate-500 font-medium text-center py-8">No matches yet.</p>}
          <div className="space-y-3">
            {parentTeacherMatches.map((m, idx) => {
              const parent = schoolUsers.find(u => u.id === m.parentId);
              const teacher = schoolUsers.find(u => u.id === m.teacherId);
              const student = students.find(s => s.id === m.studentId);
              return (
                <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 rounded-3xl border border-slate-200 gap-3 hover:border-violet-300 transition-all">
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <div><div className="text-[10px] font-bold text-slate-400 uppercase">PARENT</div><div className="font-extrabold text-slate-900">{parent?.name || m.parentId}</div></div>
                    <div className="text-violet-400 font-bold hidden sm:block">→</div>
                    <div><div className="text-[10px] font-bold text-slate-400 uppercase">TEACHER</div><div className="font-extrabold text-violet-900">{teacher?.name || m.teacherId}</div></div>
                    {student && <><div className="text-violet-400 font-bold hidden sm:block">→</div>
                    <div><div className="text-[10px] font-bold text-slate-400 uppercase">STUDENT</div><div className="font-extrabold text-slate-800">{student.name}</div></div></>}
                  </div>
                  <span className="text-xs bg-emerald-100 text-emerald-800 px-4 py-1.5 rounded-full font-extrabold shrink-0">{m.relationship}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Set Password Modal */}
      {pwModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-extrabold text-slate-900 mb-1">Set Password</h3>
            <p className="text-xs text-slate-500 mb-5">Set a new login password for <strong>{pwModal.name}</strong>.</p>
            <input type="text" value={newPw} onChange={e => setNewPw(e.target.value)}
              placeholder="New password (min 6 characters)"
              className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50 text-sm font-mono mb-4" />
            <div className="flex gap-3 justify-end">
              <button onClick={() => { setPwModal(null); setNewPw(''); }} className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer">Cancel</button>
              <button onClick={handleSetPw} disabled={newPw.length < 6}
                className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white font-bold text-xs rounded-xl cursor-pointer shadow-md">
                Set Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
