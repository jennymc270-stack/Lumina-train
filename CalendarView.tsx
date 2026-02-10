import React, { useState } from 'react';
import { Task, ReadingTask, CalendarNotes } from '../../types';
import { ChevronLeft, ChevronRight, CheckCircle2, Clock, X, Edit3 } from 'lucide-react';

interface CalendarViewProps {
  tasks: Task[];
  readingTasks: ReadingTask[];
  calendarNotes: CalendarNotes;
  setCalendarNotes: React.Dispatch<React.SetStateAction<CalendarNotes>>;
}

export const CalendarView: React.FC<CalendarViewProps> = ({ tasks, readingTasks, calendarNotes, setCalendarNotes }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Note Editing Modal State
  const [selectedDayObj, setSelectedDayObj] = useState<{year: number, month: number, day: number} | null>(null);
  const [tempNote, setTempNote] = useState('');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const getDateKey = (y: number, m: number, d: number) => `${y}-${m}-${d}`;

  const getActivityForDay = (day: number) => {
    const startOfDay = new Date(year, month, day, 0, 0, 0).getTime();
    const endOfDay = new Date(year, month, day, 23, 59, 59).getTime();

    const dayTasks = tasks.filter(t => t.createdAt >= startOfDay && t.createdAt <= endOfDay);
    const dayReads = readingTasks.filter(t => t.createdAt >= startOfDay && t.createdAt <= endOfDay);
    
    const completedTasks = dayTasks.filter(t => t.completed).length;
    const pomodoros = [...dayTasks, ...dayReads].reduce((sum, t) => sum + (t.pomodoros || 0), 0);

    return { completedTasks, pomodoros };
  };

  const isToday = (day: number) => {
    const today = new Date();
    return today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
  };

  const handleDayClick = (day: number) => {
    setSelectedDayObj({ year, month, day });
    setTempNote(calendarNotes[getDateKey(year, month, day)] || '');
  };

  const saveNote = () => {
    if (!selectedDayObj) return;
    const key = getDateKey(selectedDayObj.year, selectedDayObj.month, selectedDayObj.day);
    const newNotes = { ...calendarNotes };
    
    if (tempNote.trim() === '') {
      delete newNotes[key];
    } else {
      newNotes[key] = tempNote.trim();
    }
    
    setCalendarNotes(newNotes);
    setSelectedDayObj(null);
  };

  const blanks = Array(firstDayOfMonth).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const totalCells = [...blanks, ...days];
  const remainingBlanks = (7 - (totalCells.length % 7)) % 7;
  const calendarGrid = [...totalCells, ...Array(remainingBlanks).fill(null)];

  return (
    <div className="animate-slide-up h-full flex flex-col relative pb-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8 border-b border-ivory-dark pb-6">
        <div>
          <h1 className="text-3xl font-serif text-ink-900 mb-2">Calendar</h1>
          <p className="text-ink-500 font-serif italic text-sm">Mark the days of significance.</p>
        </div>
        
        <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded border border-ivory-dark shadow-sm">
          <button onClick={prevMonth} className="p-1.5 hover:bg-ivory rounded transition-colors text-ink-800">
            <ChevronLeft size={18} strokeWidth={2} />
          </button>
          <span className="w-32 text-center font-sans font-bold text-xs tracking-widest uppercase text-ink-800">
            {monthNames[month]} {year}
          </span>
          <button onClick={nextMonth} className="p-1.5 hover:bg-ivory rounded transition-colors text-ink-800">
            <ChevronRight size={18} strokeWidth={2} />
          </button>
        </div>
      </header>

      {/* Calendar Grid Container */}
      <div className="crisp-card rounded-xl overflow-hidden flex-1 flex flex-col">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-ivory-dark bg-ivory">
          {dayNames.map((name, i) => (
            <div key={name} className={`py-3 text-center text-[10px] font-sans font-bold uppercase tracking-widest ${i === 0 || i === 6 ? 'text-gold-600' : 'text-ink-600'}`}>
              {name}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 flex-1 auto-rows-[minmax(100px,1fr)] bg-ivory-dark gap-[1px]">
          {calendarGrid.map((day, index) => {
            if (day === null) {
              return <div key={`blank-${index}`} className="bg-ivory/50"></div>;
            }

            const activity = getActivityForDay(day);
            const today = isToday(day);
            const isWeekend = index % 7 === 0 || index % 7 === 6;
            const noteKey = getDateKey(year, month, day);
            const noteText = calendarNotes[noteKey];

            return (
              <div 
                key={`day-${day}`} 
                onClick={() => handleDayClick(day)}
                className={`
                  relative p-2 sm:p-3 transition-colors cursor-pointer flex flex-col group overflow-hidden
                  ${isWeekend ? 'bg-ivory' : 'bg-white'}
                  hover:bg-ink-50
                `}
              >
                <div className="flex justify-between items-start z-10">
                  <span className={`
                    inline-flex items-center justify-center w-6 h-6 rounded text-xs font-sans font-bold transition-colors
                    ${today ? 'bg-ink-800 text-white' : 'text-ink-800'}
                  `}>
                    {day}
                  </span>
                  
                  <Edit3 size={12} className="text-ink-300 opacity-0 group-hover:opacity-100 transition-opacity mt-1" />
                </div>

                {/* Direct Note Rendering */}
                {noteText && (
                  <div className="mt-2 text-[11px] leading-tight text-ink-900 font-serif line-clamp-3">
                    {noteText}
                  </div>
                )}

                {/* Activity Indicators at bottom */}
                <div className="mt-auto pt-2 flex gap-1 flex-wrap">
                  {activity.completedTasks > 0 && (
                    <div className="w-1.5 h-1.5 rounded-full bg-ink-400" title={`${activity.completedTasks} tasks done`}></div>
                  )}
                  {activity.pomodoros > 0 && (
                    <div className="w-1.5 h-1.5 rounded-full bg-gold-500" title={`${activity.pomodoros} focus sessions`}></div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Note Edit Modal */}
      {selectedDayObj && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-ink-900/60 backdrop-blur-sm" onClick={() => setSelectedDayObj(null)}></div>
           <div className="bg-white w-full max-w-md rounded-xl shadow-2xl relative z-10 animate-pop-in overflow-hidden border border-ivory-dark">
             
             <div className="p-6 pb-4 flex justify-between items-start border-b border-ivory-dark bg-ivory">
               <div>
                 <p className="text-ink-500 font-sans text-xs uppercase tracking-widest font-bold mb-1">
                   {monthNames[selectedDayObj.month]} {selectedDayObj.day}, {selectedDayObj.year}
                 </p>
                 <h3 className="font-serif text-2xl text-ink-900">Journal Entry</h3>
               </div>
               <button onClick={() => setSelectedDayObj(null)} className="p-2 hover:bg-ivory-dark rounded transition-colors text-ink-600">
                 <X size={18} />
               </button>
             </div>

             <div className="p-6">
               <textarea
                 value={tempNote}
                 onChange={(e) => setTempNote(e.target.value)}
                 placeholder="Record an observation or significant event..."
                 className="w-full h-40 bg-transparent p-0 border-none focus:ring-0 resize-none font-serif text-sm text-ink-900 leading-relaxed placeholder:text-ink-300 outline-none"
               ></textarea>
               
               <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-ivory-dark">
                 <button 
                   onClick={() => setSelectedDayObj(null)}
                   className="px-5 py-2 rounded text-xs font-bold uppercase tracking-widest text-ink-500 hover:bg-ivory transition-colors"
                 >
                   Discard
                 </button>
                 <button 
                   onClick={saveNote}
                   className="px-6 py-2 bg-ink-800 text-white rounded text-xs font-bold uppercase tracking-widest hover:bg-ink-900 transition-colors"
                 >
                   Preserve
                 </button>
               </div>
             </div>
           </div>
         </div>
      )}
    </div>
  );
};