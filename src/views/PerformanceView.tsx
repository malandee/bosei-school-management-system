import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Award, PlusCircle, TrendingUp, CheckCircle, FileSpreadsheet, ArrowUpRight, BookOpen, Users, Download } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const PerformanceView: React.FC = () => {
  const { exams, addExamResult, students, role, loadExams, user } = useApp();
  const [selectedStudentId, setSelectedStudentId] = useState('');

  useEffect(() => {
    if (students.length > 0 && !selectedStudentId) {
      if (role === 'parent' && user.associatedStudentId) setSelectedStudentId(user.associatedStudentId);
      else if (role === 'student') {
        const me = students.find(s => s.parentEmail === user.email);
        setSelectedStudentId(me?.id || students[0]?.id);
      } else {
        setSelectedStudentId(students[0]?.id);
      }
    }
  }, [students, role, user]);

  useEffect(() => {
    if (selectedStudentId) loadExams(selectedStudentId);
  }, [selectedStudentId]);

  const selectedStudent = students.find(s => s.id === selectedStudentId);
  const studentExams = exams.filter(e => e.studentId === selectedStudentId);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newSubj, setNewSubj] = useState('Physics');
  const [newExamName, setNewExamName] = useState('');
  const [newScore, setNewScore] = useState(85);
  const [newFeedback, setNewFeedback] = useState('');

  const calculateGrade = (score: number) => {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    return 'D';
  };

  const handlePostExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExamName.trim()) return;
    await addExamResult({
      studentId: selectedStudentId, subject: newSubj, examName: newExamName,
      score: Number(newScore), maxScore: 100, date: new Date().toISOString().split('T')[0],
      classAverage: 78.5, grade: calculateGrade(Number(newScore)),
      feedback: newFeedback.trim() || 'Good performance.'
    });
    setShowAddModal(false); setNewExamName(''); setNewFeedback('');
  };

  const handleDownloadPDF = () => {
    if (!selectedStudent) return;
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(22);
    doc.setTextColor(30, 41, 59);
    doc.text("Bosei High School", 14, 22);
    doc.setFontSize(14);
    doc.setTextColor(79, 70, 229);
    doc.text("Official Student Academic Report & Transcript", 14, 30);

    // Student Info
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text(`Student Name: ${selectedStudent.name}`, 14, 42);
    doc.text(`Roll: ${selectedStudent.rollNumber} | Grade: ${selectedStudent.grade}`, 14, 48);
    doc.text(`GPA: ${selectedStudent.gpa} / 4.0 | Attendance: ${selectedStudent.attendanceRate}%`, 14, 54);
    doc.text(`Parent: ${selectedStudent.parentName} (${selectedStudent.parentEmail})`, 14, 60);

    doc.setLineWidth(0.5);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 65, 196, 65);

    // Exam Table
    autoTable(doc, {
      startY: 72,
      head: [['Subject', 'Assessment', 'Score', 'Class Avg', 'Grade', 'Teacher Feedback']],
      body: studentExams.map(e => [e.subject, e.examName, `${e.score}/${e.maxScore}`, `${e.classAverage}%`, e.grade, e.feedback || '—']),
      headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 4 },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: { 0: { cellWidth: 25 }, 1: { cellWidth: 35 }, 2: { cellWidth: 18 }, 3: { cellWidth: 18 }, 4: { cellWidth: 14 }, 5: { cellWidth: 'auto' } }
    });

    const finalY = (doc as any).lastAutoTable?.finalY || 150;
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text("Official Certification by Bosei High Administration", 14, finalY + 20);
    doc.text(`Generated: ${new Date().toLocaleDateString()} | Verified Secure Document`, 14, finalY + 26);

    doc.save(`Bosei_Report_Card_${selectedStudent.name.replace(/\s+/g, '_')}.pdf`);
  };

  const averageScore = studentExams.length ? Math.round(studentExams.reduce((acc, e) => acc + e.score, 0) / studentExams.length) : 0;

  if (!selectedStudent) return <div className="text-center py-20"><p className="text-slate-500 font-bold">Loading student data from server...</p></div>;

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">
      
      {/* Student Selector */}
      {(role === 'admin' || role === 'teacher') && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center gap-4 shadow-xs">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-indigo-600" />
            Select Student Report:
          </span>
          <div className="flex items-center gap-2 overflow-x-auto">
            {students.map(s => (
              <button key={s.id} onClick={() => setSelectedStudentId(s.id)}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer shrink-0 ${
                  selectedStudentId === s.id ? 'bg-indigo-600 text-white shadow-md scale-105' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}>
                {s.name} ({s.grade})
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-md">Live Database</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">{selectedStudent.name}'s Performance</h1>
          <p className="text-xs text-slate-500 mt-1">Real-time analytics from the Bosei database.</p>
        </div>

        {(role === 'teacher' || role === 'admin') && (
          <button onClick={() => setShowAddModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-500/20 text-sm flex items-center gap-2 cursor-pointer transition-transform hover:scale-105 shrink-0">
            <PlusCircle className="w-5 h-5" /><span>Post New Test Score</span>
          </button>
        )}
      </div>

      {/* Analytics KPI */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
          <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 w-32 h-32 bg-white/10 rounded-full blur-xl" />
          <TrendingUp className="w-8 h-8 text-indigo-200 mb-2" />
          <span className="text-xs uppercase tracking-wider font-bold text-indigo-200">Overall Average Score</span>
          <h2 className="text-3xl font-black mt-1">{averageScore}%</h2>
          <p className="text-xs text-indigo-100 mt-2 flex items-center gap-1 font-medium">
            <ArrowUpRight className="w-4 h-4 text-emerald-400" /><span>+4.2% above last semester benchmark</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-3"><Award className="w-6 h-6" /></div>
            <span className="text-xs uppercase tracking-wider font-bold text-slate-400">Total Assessments</span>
            <h2 className="text-3xl font-black text-slate-900 mt-1">{studentExams.length}</h2>
          </div>
          <span className="text-xs text-slate-500 mt-4 font-medium">From the live Bosei database</span>
        </div>

        <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3"><CheckCircle className="w-6 h-6" /></div>
            <span className="text-xs uppercase tracking-wider font-bold text-slate-400">Attendance</span>
            <h2 className="text-3xl font-black text-slate-900 mt-1">{selectedStudent.attendanceRate}%</h2>
          </div>
          <span className="text-xs text-emerald-600 font-bold mt-4">✨ Outstanding consistency</span>
        </div>
      </div>

      {/* Exam Results */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Score vs. Class Average Benchmark</h3>
            <p className="text-xs text-slate-500">Visual comparison across subjects</p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">Normalized 100 pt scale</span>
        </div>

        <div className="space-y-6">
          {studentExams.length === 0 ? (
            <div className="text-center py-8 text-slate-500 font-medium">No exam results found. Teacher has not posted any grades yet.</div>
          ) : studentExams.map(exam => {
            const studentPct = Math.min(100, (exam.score / exam.maxScore) * 100);
            const avgPct = Math.min(100, exam.classAverage);
            return (
              <div key={exam.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900">{exam.subject}:</span>
                    <span className="text-xs text-slate-600 font-medium">{exam.examName}</span>
                  </div>
                  <span className="text-xs font-black text-indigo-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200">Grade {exam.grade}</span>
                </div>

                <div className="space-y-2 mt-3">
                  <div>
                    <div className="flex justify-between text-xs mb-1 font-bold">
                      <span className="text-indigo-600">{selectedStudent.name} Score</span>
                      <span className="text-indigo-600">{exam.score}/{exam.maxScore}</span>
                    </div>
                    <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full rounded-full transition-all duration-500" style={{ width: `${studentPct}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs mb-1 font-medium text-slate-500">
                      <span>Class Average</span><span>{exam.classAverage}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-slate-400 h-full rounded-full transition-all duration-500" style={{ width: `${avgPct}%` }} />
                    </div>
                  </div>
                </div>

                {exam.feedback && (
                  <div className="mt-3 pt-3 border-t border-slate-200/60 text-xs text-slate-600 flex items-start gap-2">
                    <span className="font-bold text-slate-800 shrink-0">Feedback:</span>
                    <p className="italic font-serif leading-snug">"{exam.feedback}"</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Download PDF */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-md"><FileSpreadsheet className="w-6 h-6" /></div>
          <div>
            <h4 className="font-bold text-slate-900 text-base">Verified Digital Transcript</h4>
            <p className="text-xs text-slate-600 mt-0.5">Generated from real Bosei database records.</p>
          </div>
        </div>

        <button onClick={handleDownloadPDF}
          className="bg-white hover:bg-slate-100 text-indigo-900 font-extrabold px-6 py-3 rounded-2xl shadow-sm border border-indigo-200 text-xs uppercase tracking-wider shrink-0 cursor-pointer transition-transform hover:scale-105 flex items-center gap-2">
          <Download className="w-4 h-4" /><span>Download PDF Report</span>
        </button>
      </div>

      {/* Post Exam Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <BookOpen className="w-5 h-5" /><h3 className="text-lg font-extrabold text-slate-900">Post Exam Result</h3>
            </div>
            <p className="text-xs text-slate-500 mb-6">For: {selectedStudent.name} — Instant notification to parent.</p>

            <form onSubmit={handlePostExam} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Subject</label>
                <select value={newSubj} onChange={e => setNewSubj(e.target.value)} className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 font-semibold">
                  <option value="Physics">Physics</option><option value="Mathematics">Mathematics</option>
                  <option value="English Literature">English Literature</option><option value="Chemistry">Chemistry</option>
                  <option value="Computer Science">Computer Science</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Assessment Name</label>
                <input type="text" required placeholder="e.g. Chapter 4 Quiz" value={newExamName} onChange={e => setNewExamName(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Score (out of 100)</label>
                <input type="number" min="0" max="100" required value={newScore} onChange={e => setNewScore(Number(e.target.value))}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Teacher Feedback</label>
                <textarea rows={3} placeholder="Constructive feedback..." value={newFeedback} onChange={e => setNewFeedback(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white resize-none" />
              </div>
              <div className="pt-2 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl">Cancel</button>
                <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md">Publish Score</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
