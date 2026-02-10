import React from 'react';
import { Layout } from './components/Layout';
import { DashboardView } from './components/views/DashboardView';
import { TasksView } from './components/views/TasksView';
import { TimerView } from './components/views/TimerView';
import { ReadingView } from './components/views/ReadingView';
import { CalendarView } from './components/views/CalendarView';
import { WishesView } from './components/views/WishesView';
import { MusingsView } from './components/views/MusingsView';
import { ViewState, Task, ReadingTask, Wish, CalendarNotes, FollowUpTask, MusingNode } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useLocalStorage<ViewState>('lumina_view', ViewState.DASHBOARD);
  const [tasks, setTasks] = useLocalStorage<Task[]>('lumina_tasks', []);
  const [followUps, setFollowUps] = useLocalStorage<FollowUpTask[]>('lumina_followups', []);
  const [readingTasks, setReadingTasks] = useLocalStorage<ReadingTask[]>('lumina_reading', []);
  const [wishes, setWishes] = useLocalStorage<Wish[]>('lumina_wishes', []);
  const [calendarNotes, setCalendarNotes] = useLocalStorage<CalendarNotes>('lumina_calendar_notes', {});
  const [musingsNodes, setMusingsNodes] = useLocalStorage<MusingNode[]>('lumina_musings', []);

  const renderView = () => {
    switch (currentView) {
      case ViewState.DASHBOARD:
        return <DashboardView tasks={tasks} followUps={followUps} readingTasks={readingTasks} wishes={wishes} onNavigate={setCurrentView} />;
      case ViewState.TASKS:
        return <TasksView tasks={tasks} setTasks={setTasks} followUps={followUps} setFollowUps={setFollowUps} />;
      case ViewState.TIMER:
        return <TimerView tasks={tasks} setTasks={setTasks} readingTasks={readingTasks} setReadingTasks={setReadingTasks} />;
      case ViewState.READING:
        return <ReadingView readingTasks={readingTasks} setReadingTasks={setReadingTasks} />;
      case ViewState.CALENDAR:
        return <CalendarView tasks={tasks} readingTasks={readingTasks} calendarNotes={calendarNotes} setCalendarNotes={setCalendarNotes} />;
      case ViewState.WISHES:
        return <WishesView wishes={wishes} setWishes={setWishes} />;
      case ViewState.MUSINGS:
        return <MusingsView nodes={musingsNodes} setNodes={setMusingsNodes} />;
      case ViewState.REVIEW:
        return (
          <div className="flex flex-col items-center justify-center h-full text-center p-8 animate-pop-in">
             <div className="text-4xl mb-4">🌿</div>
             <h2 className="text-3xl font-bold font-serif text-ink-800 mb-2">Coming Soon</h2>
             <p className="text-ink-500 font-serif italic">This space is currently being painted...</p>
             <button onClick={() => setCurrentView(ViewState.DASHBOARD)} className="mt-8 px-8 py-3 bg-ink-800 text-white rounded font-medium hover:bg-ink-900 transition-colors shadow-lg">
               Return to Gallery
             </button>
          </div>
        );
      default:
        return <DashboardView tasks={tasks} followUps={followUps} readingTasks={readingTasks} wishes={wishes} onNavigate={setCurrentView} />;
    }
  };

  return (
    <Layout currentView={currentView} onViewChange={setCurrentView}>
      {renderView()}
    </Layout>
  );
};

export default App;