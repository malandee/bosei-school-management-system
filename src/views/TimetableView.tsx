import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Calendar, Clock, MapPin, User, BookOpen, PlusCircle, Trash2, X } from 'lucide-react';

type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
const DAYS: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const BLANK_SLOT = {
  day: 'Monday' as Day,
  startTime: '08:00',
  endTime: '09:00',
  subject: '',
  teacherId: '',
  room: '',
  classId: '',
  classGroup: '',
};

export const TimetableView: React.FC = () => {
  const { timetable, role, user, schoolClasses, schoolUsers, createTimetableSlot, deleteTimetableSlot } = useApp();
  const [activeDay, setActiveDay] = useState<Day>('Monday');
  const [showForm, setShowForm] = useState(false);
  const [slot, setSlot] = useState({ ...BLANK_SLOT });

  const teachers = schoolUsers?.filter(u => u.role === 'teacher') || [];
  const filteredSlots = timetable.filter(t => t.day === activeDay);

  const canManage = role === 'admin' || role === 'teacher';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slot.subject || !slot.classGroup) return;
    await createTimetableSlot({
      day: slot.day,
      startTime: slot.startTime,
      endTime: slot.endTime,
      subject: slot.subject,
      teacherId: slot.teacherId || (role === 'teacher' ? user.id : undefined),
      teacher: '',
      room: slot.room,
      classId: slot.classId || undefined,
      classGroup: slot.classGroup,
    });
    setShowForm(false);
    setSlot({ ...BLANK_SLOT });
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">

      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-md">Academic Schedule</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">Timetable & Scheduling</h1>
          <p className="text-xs text-slate-500 mt-1">Interactive weekly class schedule.</p>
        </div>
        {canManage && (
          <button onClick={() => setShowForm(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-500/20 text-sm flex items-center gap-2 cursor-pointer transition-transform hover:scale-105 shrink-0">
            <PlusCircle className="w-5 h-5" /><span>Add Slot</span>
          </button>
        )}
      </div>

      {/* Day Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto bg-slate-200/60 p-1.5 rounded-2xl max-w-fit">
        {DAYS.map(day => (
          <button key={day} onClick={() => setActiveDay(day)}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer shrink-0 ${
              activeDay === day ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20 scale-105' : 'text-slate-600 hover:text-slate-900'
            }`}>
            {day}
          </button>
        ))}
      </div>

      {/* Slots */}
      <div className="space-y-4">
        {filteredSlots.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-500 font-medium">
            No classes scheduled for {activeDay}.
            {canManage && <span className="block text-xs mt-1 text-indigo-600 font-bold cursor-pointer" onClick={() => { setSlot(s => ({ ...s, day: activeDay })); setShowForm(true); }}>+ Add a slot</span>}
          </div>
        ) : (
          filteredSlots.map((s, index) => (
            <div key={s.id}
              className={`bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all hover:border-indigo-300 relative overflow-hidden ${index === 0 ? 'border-l-4 border-l-indigo-600' : ''}`}>
              <div className="flex items-center gap-4">
                <div className="bg-indigo-50 border border-indigo-100 text-indigo-700 p-4 rounded-2xl text-center w-32 shrink-0">
                  <div className="flex items-center justify-center gap-1 text-[10px] uppercase font-bold text-indigo-400 mb-0.5">
                    <Clock className="w-3 h-3" /><span>Period</span>
                  </div>
                  <span className="font-black text-sm block">{s.startTime}</span>
                  <span className="text-[10px] text-slate-500 font-bold mt-0.5 block">to {s.endTime}</span>
                </div>

                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-slate-100 text-slate-700 mb-1.5">
                    {s.classGroup}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-indigo-600" />
                    <span>{s.subject}</span>
                  </h3>
                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 mt-2">
                    {s.teacher && <span className="flex items-center gap-1"><User className="w-4 h-4 text-slate-400" /><span>{s.teacher}</span></span>}
                    {s.room && <span className="flex items-center gap-1 text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-lg border border-indigo-100"><MapPin className="w-4 h-4" /><span>{s.room}</span></span>}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end md:self-center">
                <span className={`px-3 py-1.5 rounded-full font-bold text-xs flex items-center gap-1.5 ${index === 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 animate-pulse' : 'bg-slate-50 text-slate-500 border border-slate-200'}`}>
                  <span className={`w-2 h-2 rounded-full ${index === 0 ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                  {index === 0 ? 'First Period' : 'Scheduled'}
                </span>
                {canManage && (
                  <button onClick={() => deleteTimetableSlot(s.id)}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer" title="Remove slot">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Slot Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-indigo-600">
                <Calendar className="w-5 h-5" />
                <h3 className="text-lg font-extrabold text-slate-900">Add Timetable Slot</h3>
              </div>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Day *</label>
                  <select value={slot.day} onChange={e => setSlot({ ...slot, day: e.target.value as Day })}
                    className="w-full p-3 rounded-2xl border border-slate-200 text-sm bg-slate-50 font-semibold">
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Subject *</label>
                  <input required value={slot.subject} onChange={e => setSlot({ ...slot, subject: e.target.value })}
                    placeholder="e.g. Mathematics" className="w-full p-3 rounded-2xl border border-slate-200 text-sm bg-slate-50 focus:bg-white" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Start Time *</label>
                  <input type="time" required value={slot.startTime} onChange={e => setSlot({ ...slot, startTime: e.target.value })}
                    className="w-full p-3 rounded-2xl border border-slate-200 text-sm bg-slate-50 focus:bg-white" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">End Time *</label>
                  <input type="time" required value={slot.endTime} onChange={e => setSlot({ ...slot, endTime: e.target.value })}
                    className="w-full p-3 rounded-2xl border border-slate-200 text-sm bg-slate-50 focus:bg-white" />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Class *</label>
                  <select value={slot.classId} onChange={e => {
                    const cls = schoolClasses.find(c => c.id === e.target.value);
                    setSlot({ ...slot, classId: e.target.value, classGroup: cls?.name || '' });
                  }} className="w-full p-3 rounded-2xl border border-slate-200 text-sm bg-slate-50 font-semibold">
                    <option value="">Select class...</option>
                    {schoolClasses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Room</label>
                  <input value={slot.room} onChange={e => setSlot({ ...slot, room: e.target.value })}
                    placeholder="e.g. Room 204" className="w-full p-3 rounded-2xl border border-slate-200 text-sm bg-slate-50 focus:bg-white" />
                </div>
                {role === 'admin' && (
                  <div className="col-span-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block mb-1">Assign Teacher</label>
                    <select value={slot.teacherId} onChange={e => setSlot({ ...slot, teacherId: e.target.value })}
                      className="w-full p-3 rounded-2xl border border-slate-200 text-sm bg-slate-50 font-semibold">
                      <option value="">Select teacher...</option>
                      {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer">Cancel</button>
                <button type="submit" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer">Add Slot</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
