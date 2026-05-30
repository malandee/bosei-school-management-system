import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BookOpen, CheckCircle, Clock, PlusCircle, UploadCloud, Award, FileText } from 'lucide-react';
import { Assignment } from '../types';

export const AssignmentsView: React.FC = () => {
  const { assignments, submitAssignment, gradeAssignment, createAssignment, role } = useApp();

  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');
  
  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Physics');
  const [newDue, setNewDue] = useState('2026-03-30');
  const [newDesc, setNewDesc] = useState('');
  const [newPoints, setNewPoints] = useState(50);

  // Submit Modal state
  const [submittingAsn, setSubmittingAsn] = useState<Assignment | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Grade Modal state
  const [gradingAsn, setGradingAsn] = useState<Assignment | null>(null);
  const [gradeScore, setGradeScore] = useState(45);
  const [gradeFeedback, setGradeFeedback] = useState('Excellent attention to detail. Well structured.');

  const filteredAsn = assignments.filter(a => filter === 'all' || a.status === filter);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;

    createAssignment({
      title: newTitle,
      subject: newSubject,
      classGroup: 'Grade 10A',
      dueDate: newDue,
      description: newDesc,
      totalPoints: Number(newPoints)
    });

    setShowCreateModal(false);
    setNewTitle('');
    setNewDesc('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submittingAsn || !selectedFile) return;
    submitAssignment(submittingAsn.id, selectedFile);
    setSubmittingAsn(null);
    setSelectedFile(null);
  };

  const handleGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingAsn) return;
    gradeAssignment(gradingAsn.id, Number(gradeScore), gradeFeedback);
    setGradingAsn(null);
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-md">Digital Tasks</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">Assignment & Homework Management</h1>
          <p className="text-xs text-slate-500 mt-1">Teachers publish tasks, students submit digitally, and parents monitor completion.</p>
        </div>

        {(role === 'teacher' || role === 'admin') && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-500/20 text-sm flex items-center gap-2 cursor-pointer transition-transform hover:scale-105 shrink-0"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Publish New Assignment</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-slate-200/60 p-1.5 rounded-2xl max-w-fit">
        {(['all', 'pending', 'submitted', 'graded'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold capitalize transition-all cursor-pointer ${
              filter === f 
                ? 'bg-white text-indigo-900 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {f === 'all' ? 'All Assignments' : f}
          </button>
        ))}
      </div>

      {/* Assignments List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredAsn.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-500 font-medium">
            No assignments found matching this status.
          </div>
        ) : (
          filteredAsn.map(asn => (
            <div key={asn.id} className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between hover:border-indigo-200 transition-all">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-block px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-indigo-100 text-indigo-700 uppercase tracking-wider">
                    {asn.subject} • {asn.classGroup}
                  </span>

                  {asn.status === 'pending' && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                      <Clock className="w-3.5 h-3.5" />
                      Pending
                    </span>
                  )}

                  {asn.status === 'submitted' && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                      <CheckCircle className="w-3.5 h-3.5" />
                      Submitted
                    </span>
                  )}

                  {asn.status === 'graded' && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      <Award className="w-3.5 h-3.5" />
                      Graded
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-1">{asn.title}</h3>
                <p className="text-xs text-slate-500 font-medium mb-3 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Due Date: <strong className="text-slate-700">{asn.dueDate}</strong></span>
                  <span className="mx-1">•</span>
                  <span>Total Points: <strong className="text-slate-700">{asn.totalPoints}</strong></span>
                </p>

                <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl leading-relaxed border border-slate-100 mb-4">
                  {asn.description}
                </p>

                {asn.status === 'submitted' && asn.studentSubmission && (
                  <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-xl mb-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs">
                        <FileText className="w-4 h-4 text-blue-600" />
                        <span className="font-bold text-blue-900">Submitted:</span>
                        <span className="text-blue-700 font-mono truncate">{asn.studentSubmission}</span>
                      </div>
                      {(role === 'teacher' || role === 'admin') && (
                        <a
                          href={`${import.meta.env?.VITE_API_URL || 'http://localhost:5000'}/api/assignments/${asn.id}/download`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-blue-600 hover:text-blue-800 underline whitespace-nowrap cursor-pointer"
                          onClick={e => {
                            const token = localStorage.getItem('bosei_token');
                            if (!token) {
                              e.preventDefault();
                              alert('Please log in first.');
                            }
                          }}
                        >
                          Download PDF
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {asn.status === 'graded' && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl mb-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-emerald-900">Graded Score:</span>
                      <span className="text-lg font-black text-emerald-700">{asn.studentScore} / {asn.totalPoints}</span>
                    </div>
                    {asn.teacherFeedback && (
                      <p className="text-xs text-emerald-800 italic mt-1 pt-1 border-t border-emerald-200/60">
                        "{asn.teacherFeedback}"
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase">
                  Role view: <span className="text-indigo-600 capitalize font-extrabold">{role}</span>
                </span>

                {role === 'student' && asn.status === 'pending' && (
                  <button
                    onClick={() => {
                      setSubmittingAsn(asn);
                      setSelectedFile(null);
                    }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-transform hover:scale-105 cursor-pointer shadow-sm"
                  >
                    <UploadCloud className="w-4 h-4" />
                    <span>Submit PDF</span>
                  </button>
                )}

                {(role === 'teacher' || role === 'admin') && asn.status === 'submitted' && (
                  <button
                    onClick={() => {
                      setGradingAsn(asn);
                      setGradeScore(asn.totalPoints - 5);
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 transition-transform hover:scale-105 cursor-pointer shadow-sm"
                  >
                    <Award className="w-4 h-4" />
                    <span>Grade Submission</span>
                  </button>
                )}

                {role === 'parent' && (
                  <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-lg">
                    {asn.status === 'pending' ? '⚠️ Action Required by Student' : '✅ Verified Completed'}
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <BookOpen className="w-5 h-5" />
              <h3 className="text-lg font-extrabold text-slate-900">Publish New Assignment</h3>
            </div>
            <p className="text-xs text-slate-500 mb-6">Instantly broadcast this homework task to Grade 10A students and their parents.</p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Subject</label>
                <select 
                  value={newSubject}
                  onChange={e => setNewSubject(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 font-semibold"
                >
                  <option value="Physics">Physics</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="History">History</option>
                  <option value="Biology">Biology</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Assignment Title</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Kinetic Energy Calculations"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Due Date</label>
                  <input 
                    type="date"
                    required
                    value={newDue}
                    onChange={e => setNewDue(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Total Points</label>
                  <input 
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={newPoints}
                    onChange={e => setNewPoints(Number(e.target.value))}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Description & Instructions</label>
                <textarea 
                  rows={3}
                  required
                  placeholder="Provide precise textbook page numbers or guidelines..."
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md"
                >
                  Publish Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submit Homework Modal */}
      {submittingAsn && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-extrabold text-slate-900 mb-1">Submit Assignment</h3>
            <p className="text-xs text-indigo-600 font-bold mb-6">{submittingAsn.title}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Upload PDF Assignment</label>
                <input 
                  type="file"
                  accept=".pdf,application/pdf"
                  required
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file && file.type === 'application/pdf') {
                      setSelectedFile(file);
                    } else {
                      alert('Please select a valid PDF file.');
                      setSelectedFile(null);
                    }
                  }}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white"
                />
                {selectedFile && (
                  <p className="text-xs text-emerald-600 font-medium mt-2 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                  </p>
                )}
                <span className="text-[11px] text-slate-400 mt-1 block">Maximum file size: 10MB. PDF only.</span>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => { setSubmittingAsn(null); setSelectedFile(null); }}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={!selectedFile}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Upload & Submit</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grade Submission Modal */}
      {gradingAsn && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <h3 className="text-lg font-extrabold text-slate-900 mb-1">Grade Student Submission</h3>
            <p className="text-xs text-emerald-600 font-bold mb-6">{gradingAsn.title} (Max: {gradingAsn.totalPoints} pts)</p>

            <form onSubmit={handleGrade} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Score Awarded</label>
                <input 
                  type="number"
                  min="0"
                  max={gradingAsn.totalPoints}
                  required
                  value={gradeScore}
                  onChange={e => setGradeScore(Number(e.target.value))}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white font-bold text-emerald-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Constructive Feedback Notes</label>
                <textarea 
                  rows={3}
                  required
                  value={gradeFeedback}
                  onChange={e => setGradeFeedback(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setGradingAsn(null)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  <span>Submit Grade & Notify</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
