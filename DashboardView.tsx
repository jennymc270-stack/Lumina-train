import React from 'react';
import { Task, ReadingTask, ViewState, Wish, FollowUpTask } from '../../types';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { CheckCircle2, BookOpen, AlertCircle, ArrowRight, PenTool } from 'lucide-react';

interface DashboardViewProps {
  tasks: Task[];
  followUps: FollowUpTask[];
  readingTasks: ReadingTask[];
  wishes: Wish[];
  onNavigate: (view: ViewState) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ tasks, followUps, readingTasks, wishes, onNavigate }) => {
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;

  const completedReading = readingTasks.filter(t => t.completed).length;
  const totalReading = readingTasks.length;

  const pendingFollowUps = followUps.filter(f => !f.completed);

  // Deep, elegant chart colors against the white cards
  const pieDataTasks = [
    { name: 'Completed', value: completedTasks, color: '#1a362b' }, // ink-800
    { name: 'Remaining', value: totalTasks - completedTasks, color: '#edebe4' }, // ivory-dark
  ];

  const pieDataReading = [
    { name: 'Completed', value: completedReading, color: '#c2a35b' }, // gold-500
    { name: 'Remaining', value: totalReading - completedReading, color: '#edebe4' }, 
  ];

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className="animate-slide-up space-y-8 pb-12">
      <header className="mb-8 flex flex-col items-start border-b border-ivory-dark pb-6">
        <h1 className="text-3xl font-serif text-ink-900 mb-2 tracking-tight">
          Good morning.
        </h1>
        <p className="text-ink-500 font-sans text-xs uppercase tracking-widest">{today}</p>
      </header>

      {/* Overview Cards - Balanced and Crisp */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Task Progress Card */}
        <div className="crisp-card rounded-xl p-6 relative group hover:shadow-elegant-hover transition-all cursor-pointer" onClick={() => onNavigate(ViewState.TASKS)}>
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 text-ink-400 mb-3">
                <CheckCircle2 size={16} strokeWidth={2} />
                <h3 className="font-sans tracking-widest text-[11px] font-bold uppercase text-ink-600">Daily Agenda</h3>
              </div>
              <p className="text-3xl font-serif text-ink-900 mt-2">{completedTasks}<span className="text-lg text-ink-300 font-sans font-normal ml-1">/ {totalTasks}</span></p>
            </div>
            <div className="w-14 h-14 opacity-95">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieDataTasks} innerRadius={18} outerRadius={26} paddingAngle={2} dataKey="value" stroke="none">
                    {pieDataTasks.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Reading Progress Card */}
        <div className="crisp-card rounded-xl p-6 relative group hover:shadow-elegant-hover transition-all cursor-pointer" onClick={() => onNavigate(ViewState.READING)}>
           <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 text-gold-500 mb-3">
                <BookOpen size={16} strokeWidth={2} />
                <h3 className="font-sans tracking-widest text-[11px] font-bold uppercase text-ink-600">Literature</h3>
              </div>
              <p className="text-3xl font-serif text-ink-900 mt-2">{completedReading}<span className="text-lg text-ink-300 font-sans font-normal ml-1">/ {totalReading}</span></p>
            </div>
            <div className="w-14 h-14 opacity-95">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieDataReading} innerRadius={18} outerRadius={26} paddingAngle={2} dataKey="value" stroke="none">
                    {pieDataReading.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Pending Follow-ups Mini Summary */}
        <div className="crisp-card rounded-xl p-6 relative group hover:shadow-elegant-hover transition-all cursor-pointer flex flex-col justify-between" onClick={() => onNavigate(ViewState.TASKS)}>
          <div>
            <div className="flex items-center gap-2 text-red-800 mb-4">
              <AlertCircle size={16} strokeWidth={2} />
              <h3 className="font-sans tracking-widest text-[11px] font-bold uppercase text-ink-600">Action Required</h3>
            </div>
            <div className="space-y-3">
              {pendingFollowUps.slice(0, 2).map(f => (
                <div key={f.id} className="flex items-center gap-3">
                  <div className={`w-1.5 h-1.5 rounded-full ${f.priority === 'HIGH' ? 'bg-red-600' : f.priority === 'MEDIUM' ? 'bg-gold-500' : 'bg-ink-400'}`}></div>
                  <span className="text-xs font-sans text-ink-800 truncate">{f.title}</span>
                </div>
              ))}
              {pendingFollowUps.length === 0 && (
                <p className="text-ink-400 font-serif italic text-xs mt-2">All clear.</p>
              )}
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-ivory-dark pt-4">
            <span className="text-[10px] font-sans text-ink-400 uppercase tracking-wide">{pendingFollowUps.length} pending</span>
            <ArrowRight size={14} className="text-ink-300 group-hover:text-ink-800 transition-colors" />
          </div>
        </div>
      </div>

      {/* Quick Look Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="crisp-card rounded-xl p-8">
          <h3 className="text-xs font-sans font-bold uppercase tracking-widest text-ink-800 mb-6 flex items-center justify-between border-b border-ivory-dark pb-3">
            Today's Agenda
            <span className="text-ink-400 text-[10px]">{totalTasks - completedTasks} LEFT</span>
          </h3>
          <div className="space-y-4">
            {tasks.filter(t => !t.completed).slice(0, 4).map(task => (
               <div key={task.id} className="flex items-center gap-4 py-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-ink-300"></div>
                  <span className="text-ink-800 font-sans text-sm truncate">{task.title}</span>
               </div>
            ))}
            {tasks.filter(t => !t.completed).length === 0 && (
              <p className="text-ink-400 text-sm italic py-4 font-serif text-center">Your agenda is beautifully clear.</p>
            )}
          </div>
        </div>

        <div className="crisp-card rounded-xl p-8">
          <h3 className="text-xs font-sans font-bold uppercase tracking-widest text-ink-800 mb-6 flex items-center justify-between border-b border-ivory-dark pb-3">
            Current Readings
            <span className="text-ink-400 text-[10px]">{totalReading - completedReading} BOOKS</span>
          </h3>
          <div className="space-y-6">
            {readingTasks.filter(t => !t.completed).slice(0, 3).map(task => {
               const progressPercent = task.totalGoal > 0 ? Math.min(100, (task.currentProgress / task.totalGoal) * 100) : 0;
               return (
               <div key={task.id} className="flex flex-col gap-2">
                  <div className="flex justify-between items-end">
                    <span className="text-ink-800 font-sans text-sm font-medium truncate pr-4">{task.bookTitle}</span>
                    <span className="text-xs font-serif text-ink-500">{Math.round(progressPercent)}%</span>
                  </div>
                  <div className="w-full bg-ivory-dark rounded-full h-1 overflow-hidden">
                    <div className="bg-gold-500 h-full rounded-full transition-all duration-1000" style={{ width: `${progressPercent}%` }}></div>
                  </div>
               </div>
            )})}
             {readingTasks.filter(t => !t.completed).length === 0 && (
              <p className="text-ink-400 text-sm italic py-4 font-serif text-center">The library awaits your selection.</p>
            )}
          </div>
        </div>
      </div>

      {/* Wishes Section - Balanced & Elegant Light Card */}
      <div 
        onClick={() => onNavigate(ViewState.WISHES)}
        className="w-full relative overflow-hidden rounded-xl p-8 mt-8 bg-white border border-ivory-dark cursor-pointer group hover:shadow-elegant transition-all duration-500 flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div className="absolute top-0 left-0 w-1.5 h-full bg-gold-400"></div>
        
        <div className="flex items-center gap-6">
          <div className="w-12 h-12 rounded-full bg-ivory border border-ivory-dark flex items-center justify-center flex-shrink-0 text-gold-500 shadow-sm">
            <PenTool size={18} strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-2xl font-serif text-ink-900 mb-1">Qiaoqiao's Space</h2>
            <p className="text-ink-500 font-serif italic text-sm">
              {wishes.length > 0 
                ? `Archiving ${wishes.length} aspirations. ${wishes.filter(w=>w.isAchieved).length} realized.` 
                : "A sophisticated vault for your most cherished aspirations."}
            </p>
          </div>
        </div>
        <button className="flex-shrink-0 text-ink-500 font-sans text-xs uppercase tracking-widest font-bold group-hover:text-ink-900 transition-colors flex items-center gap-2">
          Open Vault <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};