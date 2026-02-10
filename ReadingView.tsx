import React, { useState } from 'react';
import { ReadingTask, BookReflection } from '../../types';
import { Plus, X, BookOpen, Upload, FileText, CheckCircle2, Edit2, Check } from 'lucide-react';

interface ReadingViewProps {
  readingTasks: ReadingTask[];
  setReadingTasks: React.Dispatch<React.SetStateAction<ReadingTask[]>>;
}

// Vintage High-End Cover Gradients (Burgundy, Navy, Forest, Plum, Charcoal)
const VINTAGE_COVERS = [
  'bg-gradient-to-tr from-[#2C1315] to-[#4A2529]', // Deep Burgundy
  'bg-gradient-to-t from-[#0A1A2A] to-[#1C3A5A]', // Midnight Navy
  'bg-gradient-to-br from-[#1A2E20] to-[#2E4A38]', // Deep Forest Green
  'bg-gradient-to-bl from-[#2A1525] to-[#4A2A42]', // Rich Plum
  'bg-gradient-to-b from-[#1A1A1A] to-[#333333]', // Charcoal Black
  'bg-gradient-to-br from-[#4A3B2C] to-[#6E5A44]', // Vintage Leather
];

export const ReadingView: React.FC<ReadingViewProps> = ({ readingTasks, setReadingTasks }) => {
  const [isAddingMode, setIsAddingMode] = useState(false);
  const [newBookTitle, setNewBookTitle] = useState('');
  const [newBookAuthor, setNewBookAuthor] = useState('');
  
  const [selectedBook, setSelectedBook] = useState<ReadingTask | null>(null);
  const [newReflectionText, setNewReflectionText] = useState('');
  const [draftDocuments, setDraftDocuments] = useState<{id: string; fileName: string; fileSize: string}[]>([]);
  
  // Progress Editing State
  const [isEditingProgress, setIsEditingProgress] = useState(false);
  const [tempProgress, setTempProgress] = useState(0);
  const [tempGoal, setTempGoal] = useState(100);

  const handleAddBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBookTitle.trim()) return;

    const randomColor = VINTAGE_COVERS[Math.floor(Math.random() * VINTAGE_COVERS.length)];
    
    const newBook: ReadingTask = {
      id: Date.now().toString(),
      title: newBookTitle.trim(),
      bookTitle: newBookTitle.trim(),
      author: newBookAuthor.trim() || 'Unknown Author',
      completed: false,
      createdAt: Date.now(),
      currentProgress: 0,
      totalGoal: 100, 
      coverColor: randomColor,
      reflections: []
    };
    
    setReadingTasks([...readingTasks, newBook]);
    setNewBookTitle('');
    setNewBookAuthor('');
    setIsAddingMode(false);
  };

  const handleUpdateProgress = () => {
    if (!selectedBook) return;
    const isCompleted = tempProgress >= tempGoal && tempGoal > 0;
    
    const updatedBook = {
      ...selectedBook,
      currentProgress: tempProgress,
      totalGoal: tempGoal,
      completed: isCompleted
    };

    setReadingTasks(readingTasks.map(b => b.id === selectedBook.id ? updatedBook : b));
    setSelectedBook(updatedBook);
    setIsEditingProgress(false);
  };

  const openBookModal = (book: ReadingTask) => {
    setSelectedBook(book);
    setTempProgress(book.currentProgress);
    setTempGoal(book.totalGoal);
    setIsEditingProgress(false);
  };

  const handleAddReflection = () => {
    if (!selectedBook || (!newReflectionText.trim() && draftDocuments.length === 0)) return;

    const newReflection: BookReflection = {
      id: Date.now().toString(),
      text: newReflectionText.trim(),
      createdAt: Date.now(),
      documents: [...draftDocuments]
    };

    const updatedBook = {
      ...selectedBook,
      reflections: [newReflection, ...(selectedBook.reflections || [])]
    };

    setReadingTasks(readingTasks.map(b => b.id === selectedBook.id ? updatedBook : b));
    setSelectedBook(updatedBook);
    setNewReflectionText('');
    setDraftDocuments([]);
  };

  const handleSimulateUpload = () => {
    const docNames = ['analysis_draft.pdf', 'chapter_notes.docx', 'references.txt'];
    const randomDoc = docNames[Math.floor(Math.random() * docNames.length)];
    const size = (Math.random() * 2 + 0.1).toFixed(1) + ' MB';
    
    setDraftDocuments([...draftDocuments, {
      id: Date.now().toString(),
      fileName: randomDoc,
      fileSize: size
    }]);
  };

  return (
    <div className="animate-slide-up space-y-8 h-full flex flex-col relative pb-8">
      <header className="flex flex-col sm:flex-row justify-between sm:items-end mb-4 gap-4 border-b border-ivory-dark pb-6">
        <div>
          <h1 className="text-3xl font-serif text-ink-900 mb-2">The Library</h1>
          <p className="text-ink-500 font-serif italic text-sm">A curated collection of thoughts and literature.</p>
        </div>
        <button 
          onClick={() => setIsAddingMode(!isAddingMode)}
          className="px-6 py-3 bg-ink-800 text-white rounded font-sans text-xs uppercase tracking-widest font-bold hover:bg-ink-900 transition-colors shadow-sm flex items-center gap-2 w-fit"
        >
          {isAddingMode ? <X size={16} /> : <Plus size={16} />}
          {isAddingMode ? 'Cancel' : 'Add Volume'}
        </button>
      </header>

      {isAddingMode && (
        <form onSubmit={handleAddBook} className="crisp-card p-8 rounded-xl animate-pop-in flex flex-col md:flex-row gap-6 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-sans font-bold text-ink-600 mb-2 tracking-widest uppercase">Title</label>
            <input
              type="text"
              required
              value={newBookTitle}
              onChange={(e) => setNewBookTitle(e.target.value)}
              placeholder="e.g. Crime and Punishment"
              className="w-full px-4 py-3 rounded border border-ivory-dark bg-ivory focus:bg-white focus:outline-none focus:border-ink-400 transition-colors font-serif text-sm"
            />
          </div>
          <div className="flex-1 w-full">
            <label className="block text-xs font-sans font-bold text-ink-600 mb-2 tracking-widest uppercase">Author</label>
            <input
              type="text"
              value={newBookAuthor}
              onChange={(e) => setNewBookAuthor(e.target.value)}
              placeholder="e.g. Fyodor Dostoevsky"
              className="w-full px-4 py-3 rounded border border-ivory-dark bg-ivory focus:bg-white focus:outline-none focus:border-ink-400 transition-colors font-serif text-sm"
            />
          </div>
          <button type="submit" className="w-full md:w-auto px-8 py-3 bg-ink-800 text-white rounded text-xs font-bold uppercase tracking-widest hover:bg-ink-900 transition-colors">
            Shelve
          </button>
        </form>
      )}

      {/* Bookshelf Layout */}
      <div className="flex-1 overflow-y-auto pr-4 no-scrollbar pb-12">
        {readingTasks.length === 0 && !isAddingMode && (
           <div className="text-center py-20 crisp-card rounded-xl border border-ivory-dark border-dashed">
              <BookOpen className="mx-auto h-12 w-12 text-ink-200 mb-4" strokeWidth={1} />
              <p className="font-serif text-lg text-ink-800">The shelves are empty.</p>
              <p className="text-ink-400 font-serif italic mt-2 text-sm">Begin your collection.</p>
           </div>
        )}

        {/* Shelf Rows */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-6 gap-y-16 mt-6">
          {readingTasks.map(book => {
             const progressPercent = book.totalGoal > 0 ? Math.round((book.currentProgress / book.totalGoal) * 100) : 0;
             const coverClass = book.coverColor && book.coverColor.includes('text-') 
                  ? book.coverColor 
                  : VINTAGE_COVERS[book.id.charCodeAt(book.id.length-1) % VINTAGE_COVERS.length]; // fallback
             return (
            <div key={book.id} className="relative group flex flex-col items-center justify-end h-56 border-b-[10px] border-stone-300 rounded-sm">
              <div 
                onClick={() => openBookModal(book)}
                className={`
                  w-14 h-48 shadow-[8px_5px_15px_rgba(0,0,0,0.3)] cursor-pointer transition-all duration-300 transform group-hover:-translate-y-4 group-hover:scale-105
                  rounded-r-md rounded-l-[2px] flex items-center justify-center relative overflow-hidden book-texture
                  ${coverClass} text-white border border-black/20
                `}
              >
                {/* Book spine lighting & bands */}
                <div className="absolute left-1.5 top-0 bottom-0 w-1 bg-white/10"></div>
                <div className="absolute left-3 top-0 bottom-0 w-[1px] bg-black/30"></div>
                <div className="absolute top-8 w-full h-[2px] bg-gold-600/40"></div>
                <div className="absolute bottom-8 w-full h-[2px] bg-gold-600/40"></div>
                
                {/* Title rotated */}
                <span className="origin-center -rotate-90 whitespace-nowrap font-serif text-[11px] tracking-[0.2em] uppercase truncate w-36 px-2 text-center text-gold-400 drop-shadow-md">
                  {book.bookTitle}
                </span>

                {/* Spine Progress indicator */}
                <div className="absolute bottom-3 w-full flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <span className="bg-black/60 text-[9px] font-sans font-bold px-1.5 py-0.5 rounded text-gold-400 border border-gold-600/30">
                     {progressPercent}%
                   </span>
                </div>

                {book.completed && (
                  <div className="absolute top-3 w-full flex justify-center">
                    <CheckCircle2 size={10} className="text-gold-500" />
                  </div>
                )}
              </div>
              {/* Tooltip for author */}
              <div className="absolute -bottom-8 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-sans uppercase tracking-wider text-ink-500 text-center w-full truncate bg-ivory px-2 py-1 border border-ivory-dark z-10">
                {book.author}
              </div>
            </div>
          )})}
        </div>
      </div>

      {/* Book Details Modal */}
      {selectedBook && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-ink-900/40 backdrop-blur-sm" onClick={() => setSelectedBook(null)}></div>
          <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl relative z-10 flex flex-col animate-pop-in">
            
            {/* Header Area */}
            <div className={`p-8 md:p-10 relative flex flex-col sm:flex-row gap-8 items-center sm:items-end ${selectedBook.coverColor || VINTAGE_COVERS[0]}`}>
               <button onClick={() => setSelectedBook(null)} className="absolute top-6 right-6 p-2 rounded-full transition-colors z-20 text-white/70 hover:text-white hover:bg-white/10">
                 <X size={20} />
               </button>
               
               <div className="w-28 h-40 bg-black/20 rounded-r-md rounded-l-sm border-l-2 border-white/20 shadow-2xl flex items-center justify-center flex-shrink-0 z-10 transform -rotate-2 text-gold-500/50">
                  <BookOpen size={40} strokeWidth={1} />
               </div>
               
               <div className="pb-2 z-10 text-center sm:text-left w-full text-white">
                 <h2 className="text-3xl font-serif mb-2 leading-tight tracking-wide text-gold-400">{selectedBook.bookTitle}</h2>
                 <p className="font-sans text-xs uppercase tracking-widest opacity-80 mb-6">{selectedBook.author}</p>
                 
                 {/* Progress Editor */}
                 <div className="bg-black/20 rounded-lg p-4 border border-white/10 max-w-sm mx-auto sm:mx-0">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-gold-500">Reading Progress</span>
                      <button onClick={() => setIsEditingProgress(!isEditingProgress)} className="p-1 hover:bg-white/10 rounded transition-colors text-white/70">
                        {isEditingProgress ? <X size={12}/> : <Edit2 size={12} />}
                      </button>
                    </div>
                    
                    {isEditingProgress ? (
                      <div className="flex items-center gap-2 animate-pop-in font-sans text-sm">
                        <input type="number" value={tempProgress} onChange={e => setTempProgress(Number(e.target.value))} className="w-16 px-2 py-1 bg-white/10 border border-white/20 rounded text-center focus:outline-none focus:border-gold-500 text-white" />
                        <span className="text-white/50">/</span>
                        <input type="number" value={tempGoal} onChange={e => setTempGoal(Number(e.target.value))} className="w-16 px-2 py-1 bg-white/10 border border-white/20 rounded text-center focus:outline-none focus:border-gold-500 text-white" />
                        <button onClick={handleUpdateProgress} className="ml-auto bg-gold-600 text-ink-900 p-1.5 rounded hover:bg-gold-500"><Check size={14}/></button>
                      </div>
                    ) : (
                      <div className="relative">
                        <div className="flex justify-between mb-2 items-end">
                          <span className="font-sans text-lg leading-none">{selectedBook.currentProgress} <span className="text-xs opacity-60">/ {selectedBook.totalGoal}</span></span>
                          <span className="font-sans text-xs text-gold-400">{selectedBook.totalGoal > 0 ? Math.round((selectedBook.currentProgress/selectedBook.totalGoal)*100) : 0}%</span>
                        </div>
                        <div className="w-full bg-black/40 rounded-full h-1">
                          <div className="bg-gold-500 h-1 rounded-full" style={{width: `${selectedBook.totalGoal > 0 ? (selectedBook.currentProgress/selectedBook.totalGoal)*100 : 0}%`}}></div>
                        </div>
                      </div>
                    )}
                 </div>
               </div>
            </div>

            {/* Reflection Body */}
            <div className="p-8 md:p-10 overflow-y-auto flex-1 bg-ivory">
               <h3 className="font-sans text-xs font-bold tracking-widest uppercase text-ink-800 mb-6 border-b border-ivory-dark pb-2">Annotations & Notes</h3>
               
               {/* Add New Reflection */}
               <div className="bg-white p-6 rounded-lg border border-ivory-dark shadow-sm mb-8">
                  <textarea
                    value={newReflectionText}
                    onChange={(e) => setNewReflectionText(e.target.value)}
                    placeholder="Transcribe a quote or record your thoughts..."
                    className="w-full bg-transparent p-0 border-none focus:ring-0 resize-none min-h-[80px] text-ink-900 font-serif text-sm leading-relaxed placeholder:text-ink-300 outline-none"
                  ></textarea>
                  
                  {draftDocuments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-4">
                      {draftDocuments.map(doc => (
                        <div key={doc.id} className="flex items-center gap-1.5 bg-ivory border border-ivory-dark text-ink-600 px-2.5 py-1 rounded text-[10px] uppercase tracking-wider font-sans">
                          <FileText size={12} />
                          <span className="truncate max-w-[120px]">{doc.fileName}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-ivory-dark">
                    <button 
                      onClick={handleSimulateUpload}
                      className="text-xs font-sans font-bold uppercase tracking-wider text-ink-400 hover:text-ink-800 transition-colors flex items-center gap-1.5"
                    >
                      <Upload size={14} /> Attach File
                    </button>
                    <button 
                      onClick={handleAddReflection}
                      disabled={!newReflectionText.trim() && draftDocuments.length === 0}
                      className="px-5 py-2 bg-ink-800 text-white rounded text-xs font-bold uppercase tracking-widest hover:bg-ink-900 disabled:opacity-50 transition-colors"
                    >
                      Save Entry
                    </button>
                  </div>
               </div>

               {/* Reflection History */}
               <div className="space-y-4">
                 {selectedBook.reflections && selectedBook.reflections.length > 0 ? (
                   selectedBook.reflections.map((ref) => (
                     <div key={ref.id} className="bg-white p-6 rounded-lg border border-ivory-dark">
                       <p className="text-[10px] font-sans font-bold tracking-widest uppercase text-ink-400 mb-3">
                         {new Date(ref.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                       </p>
                       {ref.text && <p className="text-ink-900 whitespace-pre-wrap text-sm font-serif leading-relaxed mb-4">{ref.text}</p>}
                       
                       {ref.documents && ref.documents.length > 0 && (
                         <div className="flex flex-wrap gap-2 pt-3 border-t border-ivory-dark">
                            {ref.documents.map(doc => (
                              <button key={doc.id} className="flex items-center gap-1.5 bg-ivory hover:bg-ivory-dark text-ink-600 px-3 py-1.5 rounded text-[10px] uppercase tracking-wider font-sans transition-colors">
                                <FileText size={12} className="text-ink-400" />
                                <span className="truncate max-w-[120px]">{doc.fileName}</span>
                              </button>
                            ))}
                         </div>
                       )}
                     </div>
                   ))
                 ) : (
                   <div className="text-center py-8">
                     <p className="font-serif italic text-sm text-ink-400">Pages remain unmarked.</p>
                   </div>
                 )}
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};