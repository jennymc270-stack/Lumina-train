import React, { useState } from 'react';
import { MusingNode } from '../../types';
import { Folder, FileText, ChevronRight, Plus, X, ArrowLeft, Trash2, Edit3, Save, Feather } from 'lucide-react';

interface MusingsViewProps {
  nodes: MusingNode[];
  setNodes: React.Dispatch<React.SetStateAction<MusingNode[]>>;
}

export const MusingsView: React.FC<MusingsViewProps> = ({ nodes, setNodes }) => {
  const [currentParentId, setCurrentParentId] = useState<string | null>(null);
  const [viewingFileId, setViewingFileId] = useState<string | null>(null);
  
  // Modals
  const [isCreating, setIsCreating] = useState<'FOLDER' | 'FILE' | null>(null);
  const [newItemName, setNewItemName] = useState('');

  // Get current level nodes
  const currentNodes = nodes.filter(n => n.parentId === currentParentId).sort((a, b) => {
    if (a.type !== b.type) return a.type === 'FOLDER' ? -1 : 1;
    return b.updatedAt - a.updatedAt;
  });

  // Calculate breadcrumbs
  const getBreadcrumbs = () => {
    const crumbs: MusingNode[] = [];
    let curr = currentParentId;
    while (curr) {
      const node = nodes.find(n => n.id === curr);
      if (node) {
        crumbs.unshift(node);
        curr = node.parentId;
      } else {
        break;
      }
    }
    return crumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !isCreating) return;

    const newNode: MusingNode = {
      id: Date.now().toString(),
      parentId: currentParentId,
      name: newItemName.trim(),
      type: isCreating,
      content: '',
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    setNodes([...nodes, newNode]);
    setNewItemName('');
    setIsCreating(null);
    
    // Automatically open file if created
    if (newNode.type === 'FILE') {
      setViewingFileId(newNode.id);
    }
  };

  const deleteNode = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // Recursively delete children if folder
    const idsToDelete = new Set([id]);
    let currentSize = 0;
    while (idsToDelete.size > currentSize) {
      currentSize = idsToDelete.size;
      nodes.forEach(n => {
        if (n.parentId && idsToDelete.has(n.parentId)) {
          idsToDelete.add(n.id);
        }
      });
    }
    setNodes(nodes.filter(n => !idsToDelete.has(n.id)));
  };

  // ---------------- File Editor View ----------------
  const viewingFile = nodes.find(n => n.id === viewingFileId);
  const [editContent, setEditContent] = useState('');
  const [editTitle, setEditTitle] = useState('');

  // Load content when opening
  React.useEffect(() => {
    if (viewingFile) {
      setEditContent(viewingFile.content || '');
      setEditTitle(viewingFile.name);
    }
  }, [viewingFileId]);

  const handleSaveFile = () => {
    if (!viewingFile) return;
    setNodes(nodes.map(n => 
      n.id === viewingFile.id 
        ? { ...n, content: editContent, name: editTitle.trim() || 'Untitled', updatedAt: Date.now() } 
        : n
    ));
    setViewingFileId(null);
  };

  if (viewingFileId && viewingFile) {
    return (
      <div className="animate-pop-in h-full flex flex-col absolute inset-0 bg-white z-50 p-6 md:p-12">
        <header className="flex items-center justify-between mb-8 border-b border-ivory-dark pb-6">
          <button 
            onClick={handleSaveFile}
            className="flex items-center gap-2 text-ink-400 hover:text-ink-800 transition-colors font-sans text-xs uppercase tracking-widest font-bold"
          >
            <ArrowLeft size={16} /> Save & Return
          </button>
          <div className="flex items-center gap-2">
             <button onClick={handleSaveFile} className="px-6 py-2 bg-ink-800 text-white rounded text-xs font-bold uppercase tracking-widest hover:bg-ink-900 transition-colors flex items-center gap-2">
               <Save size={14}/> Save
             </button>
          </div>
        </header>

        <div className="flex-1 max-w-3xl mx-auto w-full flex flex-col">
          <input 
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            className="text-4xl font-serif text-ink-900 mb-6 bg-transparent outline-none placeholder:text-ink-200"
            placeholder="Document Title..."
          />
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            placeholder="Begin your thoughts here..."
            className="flex-1 w-full bg-transparent outline-none resize-none font-serif text-lg text-ink-800 leading-relaxed placeholder:text-ink-200 no-scrollbar pb-20"
          />
        </div>
      </div>
    );
  }

  // ---------------- Folder/Grid View ----------------
  return (
    <div className="animate-slide-up h-full flex flex-col relative pb-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8 border-b border-ivory-dark pb-6">
        <div>
          <h1 className="text-3xl font-serif text-ink-900 mb-2">Musings</h1>
          <p className="text-ink-500 font-serif italic text-sm">Scattered thoughts and sudden inspirations.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsCreating('FOLDER')}
            className="px-4 py-2 bg-ivory text-ink-700 rounded text-xs font-bold uppercase tracking-widest hover:bg-ivory-dark transition-colors flex items-center gap-1.5 border border-ivory-dark shadow-sm"
          >
            <Folder size={14} /> New Folder
          </button>
          <button 
            onClick={() => setIsCreating('FILE')}
            className="px-4 py-2 bg-ink-800 text-white rounded text-xs font-bold uppercase tracking-widest hover:bg-ink-900 transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Plus size={14} /> New Note
          </button>
        </div>
      </header>

      {/* Breadcrumbs */}
      <div className="flex items-center gap-2 mb-8 text-sm font-sans">
        <button 
          onClick={() => setCurrentParentId(null)}
          className={`hover:text-ink-800 transition-colors ${currentParentId === null ? 'text-ink-800 font-semibold' : 'text-ink-400'}`}
        >
          Home
        </button>
        {breadcrumbs.map((crumb, idx) => (
          <React.Fragment key={crumb.id}>
            <ChevronRight size={14} className="text-ink-300" />
            <button 
              onClick={() => setCurrentParentId(crumb.id)}
              className={`hover:text-ink-800 transition-colors ${idx === breadcrumbs.length - 1 ? 'text-ink-800 font-semibold' : 'text-ink-400'}`}
            >
              {crumb.name}
            </button>
          </React.Fragment>
        ))}
      </div>

      {/* Create Modal */}
      {isCreating && (
        <form onSubmit={handleCreate} className="mb-8 p-6 bg-ivory/50 rounded-xl border border-ivory-dark flex items-center gap-4 animate-pop-in">
           {isCreating === 'FOLDER' ? <Folder className="text-ink-400" size={20} /> : <FileText className="text-ink-400" size={20} />}
           <input
             autoFocus
             type="text"
             value={newItemName}
             onChange={(e) => setNewItemName(e.target.value)}
             placeholder={isCreating === 'FOLDER' ? 'Folder Name...' : 'Note Title...'}
             className="flex-1 bg-transparent border-b border-ink-300 focus:border-ink-800 outline-none px-2 py-1 font-serif text-lg text-ink-900"
           />
           <button type="button" onClick={() => setIsCreating(null)} className="p-2 text-ink-400 hover:text-ink-800">
             <X size={20}/>
           </button>
           <button type="submit" disabled={!newItemName.trim()} className="px-6 py-2 bg-ink-800 text-white rounded text-xs font-bold uppercase tracking-widest disabled:opacity-50">
             Create
           </button>
        </form>
      )}

      {/* Grid */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-12">
        {currentNodes.length === 0 && !isCreating && (
          <div className="text-center py-20 border border-dashed border-ivory-dark rounded-xl">
             <Feather className="mx-auto h-10 w-10 text-ink-200 mb-4" strokeWidth={1.5} />
             <p className="font-serif text-lg text-ink-500">This space is empty.</p>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {currentNodes.map(node => (
            <div 
              key={node.id}
              onClick={() => node.type === 'FOLDER' ? setCurrentParentId(node.id) : setViewingFileId(node.id)}
              className="group relative p-6 bg-white border border-ivory-dark rounded-2xl cursor-pointer hover:shadow-elegant hover:-translate-y-1 transition-all duration-300 flex flex-col items-center text-center h-40"
            >
              <button 
                onClick={(e) => deleteNode(node.id, e)}
                className="absolute top-3 right-3 p-1.5 text-ink-200 hover:text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 size={16} />
              </button>
              
              <div className="flex-1 flex items-center justify-center">
                {node.type === 'FOLDER' ? (
                  <Folder size={40} strokeWidth={1} className="text-gold-500 drop-shadow-sm" />
                ) : (
                  <FileText size={40} strokeWidth={1} className="text-ink-300 drop-shadow-sm" />
                )}
              </div>
              
              <h3 className="font-serif text-sm font-medium text-ink-800 w-full truncate px-2">{node.name}</h3>
              <p className="text-[9px] uppercase tracking-widest text-ink-400 mt-2 font-sans font-bold">
                {new Date(node.updatedAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};