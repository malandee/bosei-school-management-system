import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Megaphone, PlusCircle, CheckCircle, ShieldAlert } from 'lucide-react';
import { Announcement } from '../types';

export const AnnouncementsView: React.FC = () => {
  const { announcements, createAnnouncement, role } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  
  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState<'General' | 'Emergency' | 'Event' | 'Academic' | 'Exam'>('General');
  const [newPrio, setNewPrio] = useState<'low' | 'medium' | 'high'>('medium');
  const [newContent, setNewContent] = useState('');

  const categories = ['All', 'General', 'Emergency', 'Event', 'Exam'];

  const filteredAnn = announcements.filter(a => categoryFilter === 'All' || a.category === categoryFilter);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    createAnnouncement({
      title: newTitle,
      category: newCat,
      priority: newPrio,
      content: newContent,
      targetAudience: ['parent', 'teacher', 'student', 'admin']
    });

    setShowModal(false);
    setNewTitle('');
    setNewContent('');
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs">
        <div>
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-2.5 py-1 rounded-md">Noticeboard</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-2">School Announcements & Circulars</h1>
          <p className="text-xs text-slate-500 mt-1">Official circulars, emergency updates, and institutional event broadcasts.</p>
        </div>

        {role === 'admin' && (
          <button
            onClick={() => setShowModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-5 py-3 rounded-2xl shadow-lg shadow-indigo-500/20 text-sm flex items-center gap-2 cursor-pointer transition-transform hover:scale-105 shrink-0"
          >
            <PlusCircle className="w-5 h-5" />
            <span>Broadcast New Circular</span>
          </button>
        )}
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto bg-slate-200/60 p-1.5 rounded-2xl max-w-fit">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold capitalize transition-all cursor-pointer shrink-0 ${
              categoryFilter === cat 
                ? 'bg-white text-indigo-900 shadow-sm' 
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Announcements List */}
      <div className="space-y-6">
        {filteredAnn.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-500 font-medium">
            No announcements found in this category.
          </div>
        ) : (
          filteredAnn.map(ann => {
            const isEmergency = ann.priority === 'high' || ann.category === 'Emergency';
            return (
              <div 
                key={ann.id}
                className={`bg-white rounded-3xl border p-6 sm:p-8 shadow-xs transition-all relative overflow-hidden ${
                  isEmergency 
                    ? 'border-rose-300 bg-rose-50/20 shadow-rose-500/10' 
                    : 'border-slate-200 hover:border-indigo-300'
                }`}
              >
                {isEmergency && (
                  <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-500 via-red-500 to-amber-500 animate-pulse" />
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    {isEmergency ? (
                      <span className="p-2 bg-rose-100 text-rose-700 rounded-xl">
                        <ShieldAlert className="w-5 h-5 animate-bounce" />
                      </span>
                    ) : (
                      <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                        <Megaphone className="w-5 h-5" />
                      </span>
                    )}
                    <div>
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider mb-1 ${
                        isEmergency ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-700'
                      }`}>
                        {ann.category} • {ann.priority} priority
                      </span>
                      <h3 className="text-xl font-extrabold text-slate-900">{ann.title}</h3>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-xs text-slate-400 block font-medium">{ann.date}</span>
                    <span className="text-xs font-bold text-indigo-600 mt-0.5 block">{ann.author}</span>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed bg-slate-50/80 p-4 rounded-2xl border border-slate-100">
                  {ann.content}
                </p>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400 font-semibold">
                  <span className="flex items-center gap-1 text-emerald-600">
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Broadcasted to Parents, Teachers, Students & Staff</span>
                  </span>
                  <span>ID: {ann.id}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Broadcast Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2 text-indigo-600 mb-2">
              <Megaphone className="w-5 h-5" />
              <h3 className="text-lg font-extrabold text-slate-900">Broadcast Official Circular</h3>
            </div>
            <p className="text-xs text-slate-500 mb-6">Create a notice to instantly alert all connected school users.</p>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Category</label>
                <select 
                  value={newCat}
                  onChange={e => setNewCat(e.target.value as Announcement['category'])}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 font-semibold"
                >
                  <option value="General">General Notice</option>
                  <option value="Emergency">🚨 Emergency Alert</option>
                  <option value="Event">Event & Assembly</option>
                  <option value="Exam">Examination & Schedule</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Priority Level</label>
                <select 
                  value={newPrio}
                  onChange={e => setNewPrio(e.target.value as Announcement['priority'])}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 font-semibold"
                >
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority (Immediate Push Alert)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Announcement Heading</label>
                <input 
                  type="text"
                  required
                  placeholder="e.g. Campus Spring Health Drive"
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Full Announcement Body</label>
                <textarea 
                  rows={4}
                  required
                  placeholder="Provide complete event details, dates, and instructions..."
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md"
                >
                  Confirm Broadcast
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
