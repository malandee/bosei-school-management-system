import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Send, UserPlus, Sparkles, MessageSquare, CheckCircle, Clock, X } from 'lucide-react';
import * as api from '../api/client';

const DEFAULT_AVATAR = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150';

export const MessagesView: React.FC = () => {
  const {
    threads,
    activeThreadId,
    setActiveThreadId,
    messages,
    sendMessage,
    startNewThread,
    user,
    schoolUsers,
    loadThreadMessages,
  } = useApp() as any;

  const [inputMsg, setInputMsg] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [newSubj, setNewSubj] = useState('');
  const [newInitialMsg, setNewInitialMsg] = useState('');
  const [selectedContact, setSelectedContact] = useState('');
  const [loadingMessages, setLoadingMessages] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeThread = threads.find((t: any) => t.id === activeThreadId) || threads[0];
  const activeMessages = activeThread ? (messages[activeThread.id] || []) : [];

  // Auto-scroll when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages]);

  // Load messages from server when the active thread changes
  const loadMessages = useCallback(async (threadId: string) => {
    if (!threadId) return;
    setLoadingMessages(true);
    try {
      if (typeof loadThreadMessages === 'function') {
        await loadThreadMessages(threadId);
      } else {
        // Direct API fallback
        const data = await api.apiMessages.getThreadMessages(threadId);
        // Messages will be set via context if available
        console.log('Messages loaded:', data.length);
      }
    } catch (err) {
      console.error('Failed to load thread messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  }, [loadThreadMessages]);

  useEffect(() => {
    if (activeThread?.id) {
      loadMessages(activeThread.id);
      inputRef.current?.focus();
    }
  }, [activeThread?.id]);

  // Set a default active thread if none
  useEffect(() => {
    if (!activeThreadId && threads.length > 0) {
      setActiveThreadId(threads[0].id);
    }
  }, [threads, activeThreadId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim() || !activeThread) return;
    const msgContent = inputMsg;
    setInputMsg('');
    await sendMessage(activeThread.id, msgContent);
    inputRef.current?.focus();
  };

  const handleStartThread = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContact) return;
    await startNewThread(selectedContact, newSubj || 'New Conversation', newInitialMsg || '');
    setShowNewModal(false);
    setNewSubj('');
    setNewInitialMsg('');
    setSelectedContact('');
  };

  // All users who can be messaged (teachers and parents, not self)
  const contacts = (schoolUsers || []).filter((u: any) => u.id !== user.id);

  return (
    <div className="h-[calc(100vh-14rem)] min-h-[580px] bg-white rounded-3xl border border-slate-200 shadow-sm flex overflow-hidden animate-in fade-in duration-300">

      {/* Thread list */}
      <div className="w-full md:w-72 lg:w-80 border-r border-slate-200 flex flex-col bg-slate-50 shrink-0">
        <div className="p-4 border-b border-slate-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-indigo-600" />
            <h2 className="font-extrabold text-slate-900 text-lg">Messages</h2>
          </div>
          <button
            onClick={() => setShowNewModal(true)}
            className="p-2 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Start New Chat"
          >
            <UserPlus className="w-4 h-4" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {threads.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-xs font-medium px-4">
              No conversations yet.<br />Click <strong>New Chat</strong> to start one.
            </div>
          ) : threads.map((thread: any) => {
            const isCurrent = thread.id === activeThreadId;
            return (
              <div
                key={thread.id}
                onClick={() => setActiveThreadId(thread.id)}
                className={`p-3 rounded-2xl transition-all cursor-pointer flex items-start gap-3 border ${
                  isCurrent
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-500/20'
                    : 'bg-white text-slate-800 border-slate-200/80 hover:bg-slate-100'
                }`}
              >
                <img
                  src={thread.participantAvatar || DEFAULT_AVATAR}
                  alt={thread.participantName}
                  className="w-10 h-10 rounded-full object-cover border border-white/20 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <h4 className={`text-sm font-bold truncate ${isCurrent ? 'text-white' : 'text-slate-900'}`}>
                      {thread.participantName || 'Unknown User'}
                    </h4>
                    <span className={`text-[10px] shrink-0 ${isCurrent ? 'text-indigo-200' : 'text-slate-400'}`}>
                      {thread.lastTimestamp || ''}
                    </span>
                  </div>
                  <p className={`text-xs font-medium mt-0.5 truncate ${isCurrent ? 'text-indigo-200' : 'text-indigo-600'}`}>
                    {thread.subject || ''}
                  </p>
                  <p className={`text-xs truncate mt-1 ${isCurrent ? 'text-indigo-200' : 'text-slate-500'}`}>
                    {thread.lastMessage || 'No messages yet'}
                  </p>
                </div>
                {(thread.unreadCount || 0) > 0 && !isCurrent && (
                  <span className="w-5 h-5 rounded-full bg-rose-500 text-white font-bold text-[10px] flex items-center justify-center self-center shrink-0">
                    {thread.unreadCount}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Real-time info badge */}
        <div className="p-3 bg-indigo-900 text-white text-xs m-3 rounded-2xl">
          <div className="flex items-center gap-1.5 font-bold text-indigo-300 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Real-Time Messaging</span>
          </div>
          <p className="text-[11px] text-indigo-200 leading-snug font-medium">
            Messages are delivered instantly via Socket.IO and stored in MySQL.
          </p>
        </div>
      </div>

      {/* Chat area */}
      {activeThread ? (
        <div className="flex-1 flex flex-col bg-slate-50 min-w-0">

          {/* Chat header */}
          <div className="h-16 px-5 border-b border-slate-200 bg-white flex items-center justify-between shadow-2xs shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={activeThread.participantAvatar || DEFAULT_AVATAR}
                alt={activeThread.participantName}
                className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
              />
              <div className="min-w-0">
                <h3 className="font-extrabold text-slate-900 text-base truncate">{activeThread.participantName || 'User'}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                  <span className="capitalize">{activeThread.participantRole} • Active Now</span>
                </p>
              </div>
            </div>

            {activeThread.subject && (
              <div className="hidden sm:block text-right">
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100 truncate max-w-[200px] block">
                  {activeThread.subject}
                </span>
              </div>
            )}
          </div>

          {/* Messages feed */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {loadingMessages ? (
              <div className="flex justify-center items-center py-16">
                <div className="w-7 h-7 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : activeMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                <MessageSquare className="w-12 h-12 mb-3 opacity-30" />
                <p className="font-bold text-sm">No messages yet</p>
                <p className="text-xs mt-1">Send the first message below.</p>
              </div>
            ) : activeMessages.map((msg: any) => {
              const isMe = msg.senderId === user.id;
              return (
                <div key={msg.id} className={`flex items-end gap-2.5 ${isMe ? 'flex-row-reverse' : ''}`}>
                  <img
                    src={msg.senderAvatar || DEFAULT_AVATAR}
                    alt={msg.senderName}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200 mb-1 shrink-0"
                  />
                  <div className={`max-w-xs sm:max-w-md lg:max-w-xl rounded-2xl p-4 shadow-2xs ${
                    isMe
                      ? 'bg-indigo-600 text-white rounded-br-none'
                      : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                  }`}>
                    <div className="flex items-center justify-between gap-4 mb-1">
                      <span className={`text-xs font-bold ${isMe ? 'text-indigo-200' : 'text-indigo-900'}`}>
                        {isMe ? 'You' : msg.senderName}
                      </span>
                      <span className={`text-[10px] flex items-center gap-1 ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                        <Clock className="w-3 h-3" />
                        {msg.timestamp}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{msg.content}</p>
                    {isMe && (
                      <div className="flex justify-end mt-1">
                        <CheckCircle className={`w-3.5 h-3.5 ${msg.unread ? 'text-indigo-300' : 'text-indigo-200'}`} />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Message input */}
          <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-200 flex items-center gap-3 shrink-0">
            <input
              ref={inputRef}
              type="text"
              value={inputMsg}
              onChange={e => setInputMsg(e.target.value)}
              placeholder={`Message ${activeThread.participantName || 'User'}...`}
              className="flex-1 bg-slate-100 hover:bg-slate-50 focus:bg-white focus:outline-indigo-600 border border-slate-200 rounded-2xl px-5 py-3.5 text-sm text-slate-900 transition-colors"
            />
            <button
              type="submit"
              disabled={!inputMsg.trim()}
              className="px-5 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-extrabold rounded-2xl text-sm transition-all shadow-md shadow-indigo-500/20 flex items-center gap-2 cursor-pointer"
            >
              <span className="hidden sm:inline">Send</span>
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50 text-slate-500">
          <MessageSquare className="w-16 h-16 text-slate-300 mb-4" />
          <p className="text-lg font-bold text-slate-700">Select a conversation</p>
          <p className="text-xs mt-1 text-slate-400">Or start a new one with the button above.</p>
        </div>
      )}

      {/* New Thread Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">Start New Conversation</h3>
                <p className="text-xs text-slate-500 mt-0.5">Select a contact and send your first message.</p>
              </div>
              <button onClick={() => setShowNewModal(false)} className="text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStartThread} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Recipient</label>
                <select
                  required
                  value={selectedContact}
                  onChange={e => setSelectedContact(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 font-semibold"
                >
                  <option value="">Select a contact...</option>
                  {contacts.map((c: any) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Subject (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Student Progress Update"
                  value={newSubj}
                  onChange={e => setNewSubj(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Message (optional)</label>
                <textarea
                  rows={3}
                  placeholder="Type your opening message..."
                  value={newInitialMsg}
                  onChange={e => setNewInitialMsg(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm bg-slate-50 focus:bg-white resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button type="button" onClick={() => setShowNewModal(false)} className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={!selectedContact} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer">
                  Start Conversation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
