import React, { useState } from 'react';
import { Task, FollowUpTask, Priority } from '../../types';
import { Plus, Trash2, Check, Clock, Flag, CheckSquare } from 'lucide-react';

interface TasksViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  followUps: FollowUpTask[];
  setFollowUps: React.Dispatch<React.SetStateAction<FollowUpTask[]>>;
}

export const TasksView: React.FC<TasksViewProps> = ({ tasks, setTasks, followUps, setFollowUps }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  
  // Follow up state
  const [newFollowUpTitle, setNewFollowUpTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('MEDIUM');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      completed: false,
      createdAt: Date.now(),
      pomodoros: 0,
    };
    
    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
  };

  const handleAddFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFollowUpTitle.trim()) return;

    const newFollowUp: FollowUpTask = {
      id: Date.now().toString(),
      title: newFollowUpTitle.trim(),
      priority: newPriority,
      completed: false,
      createdAt: Date.now(),
    };

    setFollowUps([newFollowUp, ...followUps]);
    setNewFollowUpTitle('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const toggleFollowUp = (id: string) => {
    setFollowUps(followUps.map(f => f.id === id ? { ...f, completed: !f.completed } : f));
  };

  const deleteFollowUp = (id: string) => {
    setFollowUps(followUps.filter(f => f.id !== id));
  };

  const getPriorityColor = (p: Priority) => {
    if (p === 'HIGH') return 'text-red-700 bg-red-50 border-red-200';
    if (p === 'MEDIUM') return 'text-gold-600 bg-amber-50 border-gold-200';
    return 'text-ink-600 bg-ink-50 border-ink-200';
  };

  return (
    <div className="animate-slide-up space-y-12 pb-12">
      <header className="mb-8 border-b border-ivory-dark pb-6">
        <h1 className="text-3xl font-serif text-ink-900 mb-2">Tasks & Priorities</h1>
        <p className="text-ink-500 font-serif italic text-sm">Structure your day with elegance.</p>
      </header>

      {/* Follow-ups Section */}
      <section>
        <div className="flex items-center gap-3 mb-6">
          <Flag size={18} className="text-red-800" strokeWidth={2} />
          <h2 className="text-sm font-sans font-bold tracking-widest uppercase text-ink-800">Action Required</h2>
        </div>
        
        <form onSubmit={handleAddFollowUp} className="flex flex-col sm:flex-row gap-3 mb-6 bg-white p-2 rounded-xl border border-ivory-dark shadow-sm">
          <input
            type="text"
            value={newFollowUpTitle}
            onChange={(e) => setNewFollowUpTitle(e.target.value)}
            placeholder="Document an important follow-up..."
            className="flex-1 px-4 py-2 bg-transparent focus:outline-none font-sans text-sm text-ink-900 placeholder:text-ink-300"
          />
          <div className="flex gap-2 px-2 sm:px-0">
            <select 
              value={newPriority} 
              onChange={(e) => setNewPriority(e.target.value as Priority)}
              className="px-4 py-2 rounded bg-ivory border border-ivory-dark text-xs font-bold uppercase tracking-wider focus:outline-none text-ink-700 cursor-pointer"
            >
              <option value="HIGH">High Priority</option>
              <option value="MEDIUM">Medium Priority</option>
              <option value="LOW">Low Priority</option>
            </select>
            <button
              type="submit"
              disabled={!newFollowUpTitle.trim()}
              className="px-5 py-2 bg-ink-800 text-white rounded font-medium hover:bg-ink-900 disabled:opacity-50 transition-colors"
            >
              <Plus size={18} />
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {followUps.map(item => (
            <div key={item.id} className={`flex items-start gap-4 p-5 rounded-xl border transition-all ${item.completed ? 'bg-ivory border-ivory-dark opacity-60' : 'bg-white border-stone-200 hover:shadow-md'}`}>
               <button onClick={() => toggleFollowUp(item.id)} className={`mt-0.5 flex-shrink-0 flex items-center justify-center w-5 h-5 rounded border transition-colors ${item.completed ? 'bg-ink-800 border-ink-800 text-white' : 'border-ink-300 text-transparent hover:border-ink-500'}`}>
                <Check size={14} className={item.completed ? 'animate-checkmark' : 'opacity-0'} />
              </button>
              <div className="flex-1 flex flex-col gap-2.5">
                <span className={`font-sans text-sm font-medium leading-snug ${item.completed ? 'text-ink-400 line-through' : 'text-ink-900'}`}>
                  {item.title}
                </span>
                <span className={`text-[9px] uppercase tracking-widest font-bold px-2 py-0.5 rounded border w-fit ${getPriorityColor(item.priority)}`}>
                  {item.priority}
                </span>
              </div>
              <button onClick={() => deleteFollowUp(item.id)} className="text-ink-200 hover:text-red-500 transition-colors">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          {followUps.length === 0 && (
            <div className="col-span-full text-center py-8 border border-dashed border-ink-200 rounded-xl bg-white/50">
              <p className="font-serif italic text-ink-400 text-sm">No pressing matters.</p>
            </div>
          )}
        </div>
      </section>

      {/* Daily Tasks Section */}
      <section className="pt-6">
        <div className="flex items-center gap-3 mb-6">
          <CheckSquare size={18} className="text-ink-800" strokeWidth={2} />
          <h2 className="text-sm font-sans font-bold tracking-widest uppercase text-ink-800">Daily Agenda</h2>
        </div>

        <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="Add a new daily task..."
            className="flex-1 px-5 py-3.5 rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-ink-400 transition-colors font-sans text-sm placeholder:text-ink-300 shadow-sm"
          />
          <button
            type="submit"
            disabled={!newTaskTitle.trim()}
            className="px-8 py-3.5 bg-ink-800 text-white rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-ink-900 disabled:opacity-50 transition-colors shadow-sm"
          >
            Add Task
          </button>
        </form>

        <div className="space-y-3">
          {tasks.map(task => (
            <div key={task.id} className={`flex items-center justify-between p-4 px-5 rounded-xl border transition-all duration-200 ${task.completed ? 'bg-ivory border-transparent opacity-60' : 'bg-white border-stone-200 shadow-sm hover:shadow-md'}`}>
              <div className="flex items-center gap-4">
                <button onClick={() => toggleTask(task.id)} className={`flex-shrink-0 flex items-center justify-center w-5 h-5 rounded border transition-colors ${task.completed ? 'bg-ink-800 border-ink-800 text-white' : 'border-ink-300 text-transparent hover:border-ink-500'}`}>
                  <Check size={14} className={task.completed ? 'animate-checkmark' : 'opacity-0'} />
                </button>
                <div className="flex flex-col">
                    <span className={`font-sans text-sm font-medium transition-all ${task.completed ? 'text-ink-400 line-through' : 'text-ink-900'}`}>
                      {task.title}
                    </span>
                    {task.pomodoros !== undefined && task.pomodoros > 0 && (
                        <span className="flex items-center gap-1 text-[11px] text-ink-400 font-sans mt-1">
                            <Clock size={10} /> {task.pomodoros} focus session{task.pomodoros > 1 ? 's' : ''}
                        </span>
                    )}
                </div>
              </div>
              <button onClick={() => deleteTask(task.id)} className="text-ink-200 hover:text-red-500 transition-colors p-2">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          
          {tasks.length === 0 && (
              <div className="text-center py-12 text-ink-400 bg-white rounded-xl border border-stone-200 border-dashed">
                  <p className="font-serif italic text-sm">Your agenda is clear.</p>
              </div>
          )}
        </div>
      </section>
    </div>
  );
};