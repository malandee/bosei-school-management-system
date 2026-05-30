import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  CheckCircle2, AlertTriangle, Clock, UserCheck, UserX,
  UserMinus, Calendar, Edit2, X, Save
} from 'lucide-react';

export const AttendanceView: React.FC = () => {
  const { attendance, recordAttendance, updateAttendance, students, role } = useApp();

  const [selectedStudent, setSelectedStudent] = useState(students[0]?.id || '');
  const [remarks, setRemarks] = useState('');
  const [editingRecord, setEditingRecord] = useState<{ id: string; status: string; remarks: string } | null>(null);
  const [editStatus, setEditStatus] = useState('');
  const [editRemarks, setEditRemarks] = useState('');

  React.useEffect(() => {
    if (!selectedStudent && students.length > 0) setSelectedStudent(students[0].id);
  }, [students, selectedStudent]);

  const today = new Date().toISOString().split('T')[0];
  const canManage = role === 'teacher' || role === 'admin';

  // Check if selected student already has attendance marked today
  const todayRecord = useMemo(() =>
    attendance.find(a => a.studentId === selectedStudent && a.date === today),
    [attendance, selectedStudent, today]
  );

  const statusBadge = (status: string) => {
    switch (status) {
      case 'present':
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"><UserCheck className="w-3.5 h-3.5" />Present</span>;
      case 'absent':
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200"><UserX className="w-3.5 h-3.5" />Absent</span>;
      case 'late':
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200"><Clock className="w-3.5 h-3.5" />Late Entry</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-slate-50 text-slate-700 border border-slate-200"><UserMinus className="w-3.5 h-3.5" />Excused</span>;
    }
  };

  const handleMark = async (status: 'present' | 'absent' | 'late' | 'excused') => {
    if (!selectedStudent) return;
    await recordAttendance(selectedStudent, status, remarks || undefined);
    setRemarks('');
  };

  const handleEdit = (record: any) => {
    setEditingRecord({ id: record.id, status: record.status, remarks: record.remarks || '' });
    setEditStatus(record.status);
    setEditRemarks(record.remarks || '');
  };

  const handleSaveEdit = async () => {
    if (!editingRecord) return;
    await updateAttendance(editingRecord.id, editStatus as any, editRemarks || undefined);
    setEditingRecord(null);
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">

      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-md">Daily Registry</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-2">Attendance Management</h1>
        <p className="text-xs text-slate-500 mt-1">Each student can only be marked once per day. Parent alerts are sent instantly for absences and late entries.</p>
      </div>

      {/* Teacher / Admin Register Interface */}
      {canManage && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-indigo-200 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] font-extrabold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
            {role === 'admin' ? 'Admin Register' : 'Faculty Register'}
          </div>

          <h2 className="text-lg font-bold text-slate-900 mb-1">Daily Attendance Register</h2>
          <p className="text-xs text-slate-500 mb-6">Select a student and record their status. Each student can only be marked once per day.</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Student</label>
              <select
                value={selectedStudent}
                onChange={e => setSelectedStudent(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-800"
              >
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.name} {s.rollNumber ? `(${s.rollNumber})` : ''}</option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Remarks / Reason (required for absent or late)
              </label>
              <input
                type="text"
                value={remarks}
                onChange={e => setRemarks(e.target.value)}
                placeholder="e.g. Bus delay, doctor appointment, sick leave..."
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* Already marked today banner */}
          {todayRecord && (
            <div className="mb-5 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-amber-900">
                  Already marked today — {students.find(s => s.id === selectedStudent)?.name} is{' '}
                  <span className="capitalize">{todayRecord.status}</span>
                </p>
                <p className="text-xs text-amber-700 mt-0.5">
                  You can update the record using the edit icon in the attendance history table below.
                </p>
              </div>
            </div>
          )}

          {/* Mark buttons — disabled if already marked today */}
          <div className={`flex flex-wrap gap-3 pt-2 border-t border-slate-100 ${todayRecord ? 'opacity-50 pointer-events-none select-none' : ''}`}>
            <button
              onClick={() => handleMark('present')}
              disabled={!!todayRecord}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:cursor-not-allowed text-white font-extrabold px-5 py-3 rounded-2xl text-xs flex items-center gap-2 cursor-pointer shadow-sm transition-transform hover:scale-105"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mark PRESENT</span>
            </button>

            <button
              onClick={() => handleMark('absent')}
              disabled={!!todayRecord}
              className="bg-rose-600 hover:bg-rose-700 disabled:cursor-not-allowed text-white font-extrabold px-5 py-3 rounded-2xl text-xs flex items-center gap-2 cursor-pointer shadow-sm transition-transform hover:scale-105"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Mark ABSENT — Alert Parent</span>
            </button>

            <button
              onClick={() => handleMark('late')}
              disabled={!!todayRecord}
              className="bg-amber-500 hover:bg-amber-600 disabled:cursor-not-allowed text-white font-extrabold px-5 py-3 rounded-2xl text-xs flex items-center gap-2 cursor-pointer shadow-sm transition-transform hover:scale-105"
            >
              <Clock className="w-4 h-4" />
              <span>Mark LATE — Alert Parent</span>
            </button>

            <button
              onClick={() => handleMark('excused')}
              disabled={!!todayRecord}
              className="bg-slate-600 hover:bg-slate-700 disabled:cursor-not-allowed text-white font-extrabold px-5 py-3 rounded-2xl text-xs flex items-center gap-2 cursor-pointer shadow-sm transition-transform hover:scale-105"
            >
              <UserMinus className="w-4 h-4" />
              <span>Mark EXCUSED</span>
            </button>
          </div>
        </div>
      )}

      {/* Attendance History Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" />
            <span>Attendance History</span>
          </h3>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            {attendance.length} Records
          </span>
        </div>

        {attendance.length === 0 ? (
          <div className="p-10 text-center text-slate-500 font-medium text-sm">
            No attendance records yet. Mark attendance above to get started.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-400 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Remarks</th>
                  <th className="px-5 py-3.5 text-center">Parent Alert</th>
                  {canManage && <th className="px-5 py-3.5 text-center">Edit</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {attendance.map(att => (
                  <tr key={att.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4 font-bold text-slate-900 whitespace-nowrap">{att.date}</td>
                    <td className="px-5 py-4 font-bold text-indigo-900 whitespace-nowrap">{att.studentName}</td>
                    <td className="px-5 py-4 whitespace-nowrap">{statusBadge(att.status)}</td>
                    <td className="px-5 py-4 text-xs text-slate-500 max-w-xs truncate italic">
                      {att.remarks || '—'}
                    </td>
                    <td className="px-5 py-4 text-center whitespace-nowrap">
                      {att.notifiedParent ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200">
                          <CheckCircle2 className="w-3.5 h-3.5" />Dispatched
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium">Standard Log</span>
                      )}
                    </td>
                    {canManage && (
                      <td className="px-5 py-4 text-center">
                        <button
                          onClick={() => handleEdit(att)}
                          className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer"
                          title="Edit attendance record"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Attendance Modal */}
      {editingRecord && canManage && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2">
                <Edit2 className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-extrabold text-slate-900">Edit Attendance Record</h3>
              </div>
              <button onClick={() => setEditingRecord(null)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Update Status</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['present', 'absent', 'late', 'excused'] as const).map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setEditStatus(s)}
                      className={`p-3 rounded-xl text-sm font-extrabold capitalize border-2 transition-all cursor-pointer ${
                        editStatus === s
                          ? s === 'present' ? 'bg-emerald-600 text-white border-emerald-600'
                            : s === 'absent' ? 'bg-rose-600 text-white border-rose-600'
                            : s === 'late' ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-slate-600 text-white border-slate-600'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Updated Remarks</label>
                <input
                  type="text"
                  value={editRemarks}
                  onChange={e => setEditRemarks(e.target.value)}
                  placeholder="Reason or explanation..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white"
                />
              </div>
            </div>

            <div className="pt-5 flex items-center justify-end gap-3 border-t border-slate-100 mt-5">
              <button onClick={() => setEditingRecord(null)} className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer">
                Cancel
              </button>
              <button onClick={handleSaveEdit} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 cursor-pointer">
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
