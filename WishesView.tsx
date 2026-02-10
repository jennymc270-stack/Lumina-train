import React, { useState } from 'react';
import { Wish } from '../../types';
import { PenTool, Plus, X, CheckCircle2 } from 'lucide-react';

interface WishesViewProps {
  wishes: Wish[];
  setWishes: React.Dispatch<React.SetStateAction<Wish[]>>;
}

export const WishesView: React.FC<WishesViewProps> = ({ wishes, setWishes }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newWish: Wish = {
      id: Date.now().toString(),
      title: newTitle.trim(),
      description: newDesc.trim(),
      isAchieved: false,
      createdAt: Date.now()
    };

    setWishes([newWish, ...wishes]);
    setNewTitle('');
    setNewDesc('');
    setIsAdding(false);
  };

  const toggleAchieve = (id: string) => {
    setWishes(wishes.map(w => {
      if (w.id === id) {
        return { ...w, isAchieved: !w.isAchieved, achievedAt: !w.isAchieved ? Date.now() : undefined };
      }
      return w;
    }));
  };

  const deleteWish = (id: string) => {
    setWishes(wishes.filter(w => w.id !== id));
  };

  return (
    <div className="animate-slide-up h-full flex flex-col relative pb-8">
      <header className="flex flex-col sm:flex-row justify-between sm:items-end mb-8 gap-6 border-b border-ivory-dark pb-6">
        <div>
          <h1 className="text-3xl font-serif text-ink-900 mb-2">Qiaoqiao's Space</h1>
          <p className="text-ink-500 font-serif italic text-sm">A sanctuary for aspirations.</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="px-6 py-3 bg-ink-800 text-white rounded font-sans text-xs font-bold uppercase tracking-widest hover:bg-ink-900 transition-colors shadow-sm flex items-center gap-2 w-fit"
        >
          {isAdding ? <X size={16} /> : <Plus size={16} />}
          {isAdding ? 'Close Entry' : 'New Aspiration'}
        </button>
      </header>

      {isAdding && (
        <form onSubmit={handleAddWish} className="crisp-card p-8 md:p-10 rounded-xl mb-10 animate-pop-in">
          <div className="flex flex-col gap-6">
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-widest text-ink-600 mb-2">The Vision</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="State your wish..."
                className="w-full px-0 py-2 border-b border-ivory-dark bg-transparent focus:border-ink-800 focus:outline-none transition-colors font-serif text-lg text-ink-900 placeholder:text-ink-300"
              />
            </div>
            <div>
              <label className="block text-xs font-sans font-bold uppercase tracking-widest text-ink-600 mb-2">Details</label>
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Elaborate if desired..."
                className="w-full px-0 py-2 border-b border-ivory-dark bg-transparent focus:border-ink-800 focus:outline-none transition-colors resize-none min-h-[60px] font-serif text-sm text-ink-900 placeholder:text-ink-300"
              />
            </div>
            <div className="flex justify-end mt-4">
               <button type="submit" className="px-8 py-3 bg-ink-800 text-white rounded text-xs font-bold uppercase tracking-widest hover:bg-ink-900 transition-colors">
                 Commit to Gallery
               </button>
            </div>
          </div>
        </form>
      )}

      {/* Grid for Wishes */}
      <div className="flex-1 overflow-y-auto pr-4 no-scrollbar pb-12">
        {wishes.length === 0 && !isAdding && (
           <div className="text-center py-20 crisp-card rounded-xl border border-ivory-dark border-dashed">
              <PenTool className="mx-auto h-10 w-10 text-ink-200 mb-4" strokeWidth={1.5} />
              <p className="font-serif text-lg text-ink-800">The gallery is empty.</p>
           </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishes.map((wish) => (
            <div 
              key={wish.id} 
              className={`
                relative p-8 rounded-xl border transition-all duration-300 flex flex-col group
                ${wish.isAchieved 
                  ? 'bg-ivory border-ivory-dark opacity-60' 
                  : 'bg-white border-stone-200 hover:shadow-elegant hover:-translate-y-1'}
              `}
            >
              <div className="flex justify-between items-start mb-6">
                <div className={`w-8 h-8 rounded flex items-center justify-center border ${wish.isAchieved ? 'border-ink-300 bg-ink-50' : 'border-gold-300 bg-ivory'}`}>
                  {wish.isAchieved ? <CheckCircle2 size={16} className="text-ink-400" /> : <PenTool size={14} className="text-gold-600" />}
                </div>
                <button 
                  onClick={() => deleteWish(wish.id)} 
                  className="p-1.5 text-ink-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                >
                  <X size={16} />
                </button>
              </div>
              
              <h3 className={`text-xl font-serif mb-3 leading-tight ${wish.isAchieved ? 'text-ink-500 line-through' : 'text-ink-900'}`}>
                {wish.title}
              </h3>
              
              {wish.description && (
                <p className={`font-serif text-sm leading-relaxed mb-6 flex-1 ${wish.isAchieved ? 'text-ink-400' : 'text-ink-600'}`}>
                  {wish.description}
                </p>
              )}

              <div className="mt-auto pt-6 border-t border-ivory-dark flex items-center justify-between">
                <span className="text-[10px] font-sans font-bold tracking-widest uppercase text-ink-400">
                  {new Date(wish.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric'})}
                </span>
                
                <button 
                  onClick={() => toggleAchieve(wish.id)}
                  className={`px-4 py-1.5 rounded text-[10px] font-bold uppercase tracking-widest transition-colors ${
                    wish.isAchieved 
                    ? 'bg-transparent text-ink-400 border border-ink-300' 
                    : 'bg-ink-50 text-ink-800 border border-ink-200 hover:bg-ink-100'
                  }`}
                >
                  {wish.isAchieved ? 'Realized' : 'Fulfill'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};