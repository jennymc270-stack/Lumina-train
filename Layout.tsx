import React from 'react';
import { ViewState } from '../types';
import { 
  LayoutDashboard, 
  CheckSquare, 
  BookOpen, 
  Leaf,
  Menu,
  X,
  Clock,
  CalendarDays,
  PenTool,
  Feather
} from 'lucide-react';

interface LayoutProps {
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, onViewChange, children }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navItems = [
    { id: ViewState.DASHBOARD, label: 'Overview', icon: LayoutDashboard },
    { id: ViewState.TASKS, label: 'Tasks & Follow-ups', icon: CheckSquare },
    { id: ViewState.TIMER, label: 'Focus Session', icon: Clock },
    { id: ViewState.READING, label: 'The Library', icon: BookOpen },
    { id: ViewState.MUSINGS, label: 'Musings', icon: Feather },
    { id: ViewState.CALENDAR, label: 'Calendar', icon: CalendarDays },
    { id: ViewState.WISHES, label: 'Qiaoqiao\'s Space', icon: PenTool },
    { id: ViewState.REVIEW, label: 'Reflection', icon: Leaf },
  ];

  const handleNavClick = (id: ViewState) => {
    onViewChange(id);
    setIsMobileMenuOpen(false);
  };

  return (
    // Base background is a soft dark ivory. This connects everything seamlessly.
    <div className="flex h-screen overflow-hidden bg-ivory-dark/40">
      
      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-ink-900/20 backdrop-blur-sm z-40 md:hidden animate-fade-in-up transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Transparent and fully integrated into the base background */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-out flex flex-col
        md:relative md:translate-x-0 bg-ivory-dark/95 md:bg-transparent shadow-2xl md:shadow-none
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex items-center justify-between h-24 px-8">
          <div className="flex items-center gap-2 text-2xl font-bold font-serif text-ink-900 tracking-tight">
            <span className="text-gold-500 font-serif italic text-3xl pr-0.5">L</span>umina
          </div>
          <button 
            className="md:hidden p-2 text-ink-600 hover:text-ink-900 rounded-lg transition-colors"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="p-4 space-y-1 mt-2 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
               <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`
                  w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 text-left relative font-sans text-sm tracking-wide
                  ${isActive 
                    ? `bg-white text-ink-900 font-semibold shadow-[0_2px_10px_-4px_rgba(26,54,43,0.1)]` 
                    : `text-ink-600 hover:bg-white/50 hover:text-ink-900`
                  }
                `}
              >
                <Icon size={18} strokeWidth={isActive ? 2 : 1.5} className={isActive ? 'text-ink-800' : 'text-ink-400'} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Elegant Quote Area - Extremely minimalist */}
        <div className="p-8 pb-10">
          <div className="relative pl-4">
            <div className="absolute left-0 top-1 bottom-1 w-[2px] bg-ink-200 rounded-full"></div>
            <p className="text-[13px] text-ink-700 font-serif italic leading-relaxed tracking-wide">
              "Es muss sein?"<br/>"Es muss sein."
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Card - Floats like a clean white canvas */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative p-0 md:py-4 md:pr-4">
        
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between h-16 px-6 bg-white border-b border-ivory-dark z-30 shadow-sm">
          <div className="font-bold font-serif text-xl text-ink-900">
            <span className="text-gold-500 italic">L</span>umina
          </div>
          <button 
            className="p-2 text-ink-600 hover:bg-ivory rounded-lg transition-colors"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu size={24} />
          </button>
        </header>

        {/* The White Canvas wrapper */}
        <div className="flex-1 bg-white md:rounded-[2rem] shadow-[0_0_40px_-10px_rgba(0,0,0,0.05)] border border-ivory-dark overflow-hidden flex flex-col relative z-10">
          <div className="flex-1 overflow-auto p-6 md:p-12 lg:px-16 no-scrollbar relative">
            <div className="max-w-5xl mx-auto h-full">
              {children}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};