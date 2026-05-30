import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, 
  GraduationCap, 
  CheckCircle2, 
  Calendar, 
  Award, 
  BookOpen, 
  ArrowRight,
  Sparkles,
  Send,
  MessageSquare
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const { 
    user, 
    role, 
    students, 
    assignments, 
    exams, 
    timetable,
    setCurrentTab,
    setRole,
    recordAttendance,
    addExamResult,
    sendMessage
  } = useApp();

  const leo = students[0]; // Leo Chen is our primary demonstration student

  if (!leo) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center shadow-xs">
        <p className="text-slate-500 font-bold">Loading dashboard data from the server...</p>
      </div>
    );
  }

  // Scenario Simulation Triggers
  const simulateTeacherAttendance = () => {
    setRole('teacher');
    recordAttendance(leo.id, 'absent', 'Missed 1st Period Physics class');
  };

  const simulateTeacherGrade = () => {
    setRole('teacher');
    addExamResult({
      studentId: leo.id,
      subject: 'Physics',
      examName: 'Thermodynamics Pop Quiz',
      score: 95,
      maxScore: 100,
      date: new Date().toISOString().split('T')[0],
      classAverage: 82.0,
      grade: 'A',
      feedback: 'Flawless calculation on Carnot heat engine cycles. Outstanding effort!'
    });
  };

  const simulateParentMessage = () => {
    setRole('parent');
    setCurrentTab('messages');
    sendMessage('thread_teacher_parent_1', 'Hello Mr. Miller, I just saw the instant notification regarding Leo. Thank you for keeping me updated!');
  };

  return (
    <div className="space-y-8 pb-12 animate-in fade-in duration-300">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-violet-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-20 -bottom-20 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-bold mb-4 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300 animate-spin" style={{ animationDuration: '4s' }} />
            <span>Welcome to the Bosei Real-Time Portal</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Hello, {user.name} 👋
          </h1>
          <p className="text-indigo-200 mt-2 text-sm sm:text-base font-medium max-w-2xl leading-relaxed">
            {role === 'parent' && `Monitoring Leo Chen's academic progress, attendance records, and teacher communications in real time.`}
            {role === 'teacher' && `Managing Grade 10 Homeroom attendance, homework distributions, and instant parent discussions.`}
            {role === 'student' && `Accessing your daily timetable, homework deadlines, and continuous assessment scores.`}
            {role === 'admin' && `Overseeing institutional operations, broadcasting emergency alerts, and managing administrative services.`}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button 
              onClick={() => setCurrentTab('messages')}
              className="bg-white text-indigo-900 hover:bg-indigo-50 px-4 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg transition-transform hover:scale-105 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4 text-indigo-600" />
              <span>Open Parent-Teacher Chat</span>
            </button>
            <button 
              onClick={() => setCurrentTab('performance')}
              className="bg-indigo-600/60 hover:bg-indigo-600 border border-indigo-400/40 text-white px-4 py-2.5 rounded-xl font-semibold text-sm flex items-center gap-2 backdrop-blur-xs transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>View Report Card & Analytics</span>
            </button>
          </div>
        </div>
      </div>

      {/* Scenario Simulation Interactive Box */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-indigo-100 shadow-sm">
        <div className="flex items-start justify-between flex-col md:flex-row gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 font-extrabold text-xs uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>Interactive Demonstration</span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mt-1">Experience the Core Scenario in Real Time</h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
              In a typical school day, a teacher logs attendance and test scores. The parent immediately receives an alert through Bosei and can message the teacher. Click the buttons below to test this live loop!
            </p>
          </div>
          <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold border border-indigo-200/60 self-start">
            1-Click Scenario Test
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 transition-all group flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider bg-slate-200 px-2.5 py-1 rounded-md">Step 1: Teacher</span>
                <GraduationCap className="w-5 h-5 text-indigo-600 group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Mark Student Absent</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Simulates Mr. David Miller marking Leo absent in 1st Period Physics. Instantly triggers a push alert to Sarah Chen.
              </p>
            </div>
            <button 
              onClick={simulateTeacherAttendance}
              className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Trigger Absence Alert</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 transition-all group flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider bg-slate-200 px-2.5 py-1 rounded-md">Step 2: Teacher</span>
                <Award className="w-5 h-5 text-emerald-600 group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Upload Exam Score</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Simulates posting a 95/100 Physics quiz score with teacher feedback. Instantly updates parent analytics.
              </p>
            </div>
            <button 
              onClick={simulateTeacherGrade}
              className="mt-4 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Post Test Score</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 hover:border-indigo-300 transition-all group flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider bg-slate-200 px-2.5 py-1 rounded-md">Step 3: Parent</span>
                <Users className="w-5 h-5 text-purple-600 group-hover:scale-110 transition-transform" />
              </div>
              <h3 className="font-bold text-slate-900 text-sm">Instant Reply to Teacher</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Switches to Sarah Chen and instantly dispatches a message thanking the teacher. Simulated teacher reply follows!
              </p>
            </div>
            <button 
              onClick={simulateParentMessage}
              className="mt-4 w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition-colors shadow-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Reply as Parent</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>
      </div>

      {/* Dynamic Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Student Profile</p>
            <h4 className="text-lg font-extrabold text-slate-900 mt-0.5">{leo.name}</h4>
            <span className="text-xs text-slate-500 font-medium">Grade {leo.grade} | Roll {leo.rollNumber}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Attendance Rate</p>
            <h4 className="text-2xl font-extrabold text-slate-900 mt-0.5">{leo.attendanceRate}%</h4>
            <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
              <span>Excellent Standing</span>
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Overall GPA</p>
            <h4 className="text-2xl font-extrabold text-slate-900 mt-0.5">{leo.gpa} <span className="text-sm font-semibold text-slate-400">/ 4.0</span></h4>
            <span className="text-xs text-indigo-600 font-semibold">Top 5% of Class</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Pending Homework</p>
            <h4 className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {assignments.filter(a => a.status === 'pending').length}
            </h4>
            <button 
              onClick={() => setCurrentTab('assignments')} 
              className="text-xs font-bold text-amber-600 hover:text-amber-800 underline mt-0.5 inline-block cursor-pointer"
            >
              View Assignments
            </button>
          </div>
        </div>

      </div>

      {/* Two Column Layout: Recent Exams & Today's Timetable */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Recent Performance Snapshot */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Recent Exam Results</h3>
                <p className="text-xs text-slate-500">Continuous assessment scores for {leo.name}</p>
              </div>
              <button 
                onClick={() => setCurrentTab('performance')} 
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                <span>Full Analytics</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {exams.slice(0, 3).map((exam) => (
                <div key={exam.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-100 text-indigo-700 mb-1">
                      {exam.subject}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">{exam.examName}</h4>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">{exam.date} | Class Average: {exam.classAverage}%</p>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <span className="text-xl font-black text-indigo-600">{exam.score}</span>
                    <span className="text-xs text-slate-400 font-bold">/{exam.maxScore}</span>
                    <div className="text-xs font-extrabold text-emerald-600 mt-0.5">Grade {exam.grade}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500">
              💡 Parents are instantly notified whenever teachers publish a new score.
            </p>
          </div>
        </div>

        {/* Timetable Snapshot */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-600" />
                  <span>Today's Class Schedule</span>
                </h3>
                <p className="text-xs text-slate-500">Monday Timetable for Grade 10A</p>
              </div>
              <button 
                onClick={() => setCurrentTab('timetable')} 
                className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                <span>Full Timetable</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {timetable.filter(t => t.day === 'Monday').slice(0, 4).map((slot) => (
                <div key={slot.id} className="p-3.5 rounded-2xl bg-indigo-50/50 border border-indigo-100/60 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-xs font-extrabold text-indigo-700 bg-white px-2 py-1.5 rounded-lg border border-indigo-100 shadow-2xs shrink-0 w-24 text-center">
                      {slot.startTime}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{slot.subject}</h4>
                      <p className="text-xs text-slate-500">{slot.teacher} • {slot.room}</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-indigo-600 px-2.5 py-1 rounded-full bg-white border border-indigo-200">
                    {slot.classGroup}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>Next Class: World History at 10:40 AM</span>
            <span className="text-indigo-600 font-bold">Room 114</span>
          </div>
        </div>

      </div>

    </div>
  );
};
