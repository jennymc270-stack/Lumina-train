import React, { useState, useEffect, useRef } from 'react';
import { Task, ReadingTask } from '../../types';
import { Play, Pause, RotateCcw, SkipForward, Target } from 'lucide-react';

interface TimerViewProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  readingTasks: ReadingTask[];
  setReadingTasks: React.Dispatch<React.SetStateAction<ReadingTask[]>>;
}

const WORK_TIME = 25 * 60; // 25 minutes
const BREAK_TIME = 5 * 60; // 5 minutes

export const TimerView: React.FC<TimerViewProps> = ({ tasks, setTasks, readingTasks, setReadingTasks }) => {
  const [timeLeft, setTimeLeft] = useState(WORK_TIME);
  const [isActive, setIsActive] = useState(false);
  const [isWork, setIsWork] = useState(true);
  const [selectedTaskId, setSelectedTaskId] = useState<string>('');
  const [selectedTaskType, setSelectedTaskType] = useState<'task' | 'reading' | 'none'>('none');

  // Play a soft chime using Web Audio API to avoid external assets
  const playChime = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContext();
      
      const playTone = (freq: number, startTime: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(0.5, startTime + 0.1);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.start(startTime);
        osc.stop(startTime + duration);
      };

      const now = ctx.currentTime;
      playTone(523.25, now, 1.5); // C5
      playTone(659.25, now + 0.15, 1.5); // E5
      playTone(783.99, now + 0.3, 2.0); // G5
    } catch (e) {
      console.warn("Audio Context not supported or interaction needed.", e);
    }
  };

  const handleSessionComplete = () => {
    playChime();
    
    // Add pomodoro count to linked task if it was a work session
    if (isWork && selectedTaskId && selectedTaskType !== 'none') {
      if (selectedTaskType === 'task') {
        setTasks(prev => prev.map(t => t.id === selectedTaskId ? { ...t, pomodoros: (t.pomodoros || 0) + 1 } : t));
      } else if (selectedTaskType === 'reading') {
        setReadingTasks(prev => prev.map(t => t.id === selectedTaskId ? { ...t, pomodoros: (t.pomodoros || 0) + 1 } : t));
      }
    }

    setIsWork(!isWork);
    setTimeLeft(!isWork ? WORK_TIME : BREAK_TIME);
    setIsActive(false); // require manual start for next session
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      handleSessionComplete();
    }
    
    return () => clearInterval(interval);
  }, [isActive, timeLeft, isWork, selectedTaskId, selectedTaskType]);

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(isWork ? WORK_TIME : BREAK_TIME);
  };
  
  const skipSession = () => {
    setIsActive(false);
    handleSessionComplete();
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  // SVG Animation Variables
  const radius = 120;
  const circumference = radius * 2 * Math.PI;
  const totalTime = isWork ? WORK_TIME : BREAK_TIME;
  const strokeDashoffset = circumference - (timeLeft / totalTime) * circumference;

  const colorClass = isWork ? 'text-rose-500' : 'text-teal-500';
  const strokeClass = isWork ? 'stroke-rose-500' : 'stroke-teal-500';
  const bgClass = isWork ? 'bg-rose-50' : 'bg-teal-50';

  return (
    <div className="animate-slide-up flex flex-col items-center h-full pt-8 pb-4">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Pomodoro</h1>
        <p className="text-slate-500">Stay focused and track your progress</p>
      </header>

      {/* Mode Switcher */}
      <div className="flex bg-slate-100 p-1 rounded-2xl mb-12 shadow-inner">
        <button 
          onClick={() => { setIsWork(true); setIsActive(false); setTimeLeft(WORK_TIME); }}
          className={`px-6 py-2 rounded-xl font-medium transition-all ${isWork ? 'bg-white text-rose-500 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Work
        </button>
        <button 
          onClick={() => { setIsWork(false); setIsActive(false); setTimeLeft(BREAK_TIME); }}
          className={`px-6 py-2 rounded-xl font-medium transition-all ${!isWork ? 'bg-white text-teal-500 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Break
        </button>
      </div>

      {/* Timer Circle */}
      <div className={`relative flex items-center justify-center mb-12 rounded-full ${isActive ? 'scale-105' : 'scale-100'} transition-transform duration-500`}>
        <svg className="w-80 h-80 transform -rotate-90">
          <circle
            cx="160"
            cy="160"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-slate-100"
          />
          <circle
            cx="160"
            cy="160"
            r={radius}
            stroke="currentColor"
            strokeWidth="12"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className={`${strokeClass} transition-all duration-1000 ease-linear`}
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className={`text-6xl font-bold tracking-tight ${colorClass}`}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
          <span className="text-slate-400 font-medium mt-2 tracking-widest uppercase text-sm">
            {isWork ? 'Focus' : 'Relax'}
          </span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-6 mb-12">
        <button onClick={resetTimer} className="p-4 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors" title="Reset">
          <RotateCcw size={24} />
        </button>
        <button 
          onClick={toggleTimer} 
          className={`flex items-center justify-center w-20 h-20 rounded-full shadow-lg text-white transition-all transform hover:scale-105 active:scale-95 ${isWork ? 'bg-rose-500 shadow-rose-200 hover:bg-rose-600' : 'bg-teal-500 shadow-teal-200 hover:bg-teal-600'}`}
        >
          {isActive ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="ml-2" />}
        </button>
        <button onClick={skipSession} className="p-4 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors" title="Skip">
          <SkipForward size={24} />
        </button>
      </div>

      {/* Task Linker */}
      <div className={`w-full max-w-md p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col gap-3 ${bgClass} bg-opacity-30`}>
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Target size={16} className={colorClass} />
          Link session to a task
        </label>
        <select
          value={`${selectedTaskType}|${selectedTaskId}`}
          onChange={(e) => {
            const [type, id] = e.target.value.split('|');
            setSelectedTaskType(type as any);
            setSelectedTaskId(id);
          }}
          disabled={isActive}
          className="w-full p-3 rounded-xl border border-slate-200 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-opacity-50 focus:ring-rose-500 disabled:opacity-50 transition-shadow appearance-none cursor-pointer"
        >
          <option value="none|">-- Independent Session --</option>
          {tasks.filter(t => !t.completed).length > 0 && (
            <optgroup label="Daily Tasks">
              {tasks.filter(t => !t.completed).map(t => (
                <option key={t.id} value={`task|${t.id}`}>[Task] {t.title}</option>
              ))}
            </optgroup>
          )}
          {readingTasks.filter(t => !t.completed).length > 0 && (
            <optgroup label="Reading List">
              {readingTasks.filter(t => !t.completed).map(t => (
                <option key={t.id} value={`reading|${t.id}`}>[Book] {t.bookTitle}</option>
              ))}
            </optgroup>
          )}
        </select>
        <p className="text-xs text-slate-500 mt-1">
          {isWork ? "Complete this session to add +1 pomodoro to the selected task." : "Take a well-deserved break."}
        </p>
      </div>
    </div>
  );
};