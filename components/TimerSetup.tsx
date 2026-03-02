import React, { useState, useRef } from 'react';
import { TimerItem } from '../types';
import { PlusIcon, TrashIcon, DragHandleIcon, EditIcon, SaveIcon, CancelIcon } from './icons';

interface TimerSetupProps {
    items: TimerItem[];
    isRunning: boolean;
    activeIndex: number | null;
    onAddItem: (name: string, duration: number) => void;
    onRemoveItem: (id: number) => void;
    onUpdateItem: (id: number, name: string, duration: number) => void;
    onReorderItems: (items: TimerItem[]) => void;
    formatTime: (seconds: number) => string;
}

const TimerSetup: React.FC<TimerSetupProps> = ({
    items,
    isRunning,
    activeIndex,
    onAddItem,
    onRemoveItem,
    onUpdateItem,
    onReorderItems,
    formatTime,
}) => {
    const [newItemName, setNewItemName] = useState('');
    const [newItemMinutes, setNewItemMinutes] = useState('');
    const [newItemSeconds, setNewItemSeconds] = useState('');
    
    const [editingItemId, setEditingItemId] = useState<number | null>(null);
    const [editName, setEditName] = useState('');
    const [editMinutes, setEditMinutes] = useState('');
    const [editSeconds, setEditSeconds] = useState('');

    const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
    const [dropIdx, setDropIdx] = useState<number | null>(null);
    const [justMovedId, setJustMovedId] = useState<number | null>(null);
    
    const draggedItemIndexRef = useRef<number | null>(null);
    const nameInputRef = useRef<HTMLInputElement>(null);

    const handleAddItemSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const minutes = parseInt(newItemMinutes) || 0;
        const seconds = parseInt(newItemSeconds) || 0;
        const duration = minutes * 60 + seconds;
        
        if (newItemName.trim() && duration > 0) {
          onAddItem(newItemName.trim(), duration);
          setNewItemName('');
          setNewItemMinutes('');
          setNewItemSeconds('');
          nameInputRef.current?.focus();
        }
    };

    const handleDragStart = (e: React.DragEvent, index: number) => {
        if (isRunning) return;
        draggedItemIndexRef.current = index;
        setDraggedIdx(index);
        e.dataTransfer.effectAllowed = 'move';
    };
      
    const handleDrop = (dropIndex: number) => {
        if (isRunning || editingItemId) return;
        const draggedIndex = draggedItemIndexRef.current;
        
        if (draggedIndex === null || draggedIndex === dropIndex) {
          return;
        }
        
        const itemsCopy = [...items];
        const [draggedItem] = itemsCopy.splice(draggedIndex, 1);
        itemsCopy.splice(dropIndex, 0, draggedItem);
        
        onReorderItems(itemsCopy);
        setJustMovedId(draggedItem.id);
        setTimeout(() => setJustMovedId(null), 600);
    };

    const handleDragEnd = () => {
        draggedItemIndexRef.current = null;
        setDraggedIdx(null);
        setDropIdx(null);
    };

    const handleDragEnter = (index: number) => {
        if (draggedIdx === null || draggedIdx === index) {
          setDropIdx(null);
          return;
        }
        setDropIdx(index);
    }
      
    const handleTouchStart = (index: number) => {
        if (isRunning || editingItemId) return;
        draggedItemIndexRef.current = index;
        setDraggedIdx(index);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (draggedItemIndexRef.current === null) return;
        if (e.cancelable) e.preventDefault();
        const touch = e.touches[0];
        const targetElement = document.elementFromPoint(touch.clientX, touch.clientY);
        if (!targetElement) return;
        const dropTarget = targetElement.closest('li[data-index]') as HTMLElement;
        if (!dropTarget || !dropTarget.dataset.index) {
            setDropIdx(null);
            return;
        };
        const index = parseInt(dropTarget.dataset.index, 10);
        handleDragEnter(index);
    };

    const handleTouchEnd = () => {
        if (dropIdx !== null) {
          handleDrop(dropIdx);
        }
        handleDragEnd();
    };

    const handleStartEditing = (item: TimerItem) => {
        setEditingItemId(item.id);
        setEditName(item.name);
        setEditMinutes(String(Math.floor(item.duration / 60)));
        setEditSeconds(String(item.duration % 60));
    };

    const handleCancelEditing = () => {
        setEditingItemId(null);
    };

    const handleUpdateItem = () => {
        if (editingItemId === null) return;
        const minutes = parseInt(editMinutes) || 0;
        const seconds = parseInt(editSeconds) || 0;
        const duration = minutes * 60 + seconds;

        if (editName.trim() && duration > 0) {
            onUpdateItem(editingItemId, editName.trim(), duration);
            setEditingItemId(null);
        }
    };

    return (
        <>
            <form onSubmit={handleAddItemSubmit} className="flex items-end space-x-2">
              <div className="w-1/2">
                <label htmlFor="name" className="block text-sm font-medium text-[var(--text-secondary)]">Nome da Etapa</label>
                <input 
                  ref={nameInputRef}
                  id="name"
                  type="text" 
                  value={newItemName}
                  onChange={e => setNewItemName(e.target.value)}
                  placeholder="Ex: Aquecimento"
                  className="w-full mt-1 p-2 bg-[var(--bg-element)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-md focus:ring-2 focus:ring-[var(--accent-color)] focus:outline-none transition"
                  disabled={isRunning}
                />
              </div>
              <div className="flex-1">
                <label htmlFor="minutes" className="block text-sm font-medium text-[var(--text-secondary)]">Minutos</label>
                <input 
                  id="minutes"
                  type="number" 
                  value={newItemMinutes}
                  onChange={e => setNewItemMinutes(e.target.value)}
                  placeholder="00"
                  min="0"
                  className="w-full mt-1 p-2 bg-[var(--bg-element)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-md focus:ring-2 focus:ring-[var(--accent-color)] focus:outline-none transition"
                  disabled={isRunning}
                />
              </div>
              <div className="flex-1">
                <label htmlFor="seconds" className="block text-sm font-medium text-[var(--text-secondary)]">Segundos</label>
                <input 
                  id="seconds"
                  type="number" 
                  value={newItemSeconds}
                  onChange={e => setNewItemSeconds(e.target.value)}
                  placeholder="00"
                  min="0" max="59"
                  className="w-full mt-1 p-2 bg-[var(--bg-element)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-md focus:ring-2 focus:ring-[var(--accent-color)] focus:outline-none transition"
                  disabled={isRunning}
                />
              </div>
              <button 
                type="submit" 
                disabled={isRunning} 
                className="flex-shrink-0 flex items-center justify-center p-3 bg-[var(--accent-color)] hover:bg-[var(--accent-hover)] text-white rounded-md font-semibold transition disabled:bg-gray-600 disabled:cursor-not-allowed"
                aria-label="Adicionar Etapa"
              >
                <PlusIcon className="w-5 h-5" />
              </button>
            </form>
            
            <div className="flex-grow bg-[var(--bg-list-container)] border border-[var(--border-color)] p-4 rounded-lg overflow-y-auto h-[32rem] max-h-[32rem]">
               <div className="flex justify-between items-center mb-3">
                 <h2 className="text-lg font-semibold">Fila de Etapas</h2>
               </div>
               {items.length === 0 ? (
                 <p className="text-[var(--text-secondary)] text-center mt-4">Adicione uma etapa para começar.</p>
               ) : (
                  <ul 
                    className="space-y-2"
                    onDragLeave={() => setDropIdx(null)}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    onTouchCancel={handleTouchEnd}
                  >
                    {items.map((item, index) => {
                      const isOverTimeInList = item.completedDuration !== undefined && item.completedDuration > item.duration;
                      const isBeingDragged = draggedIdx === index;
                      const isDropTarget = dropIdx === index && draggedIdx !== index;

                      return (
                        <li 
                          key={item.id}
                          data-index={index}
                          onDragOver={e => e.preventDefault()}
                          onDragEnter={() => handleDragEnter(index)}
                          onDrop={() => handleDrop(index)}
                          className={`flex justify-between items-center p-3 rounded-md transition-all duration-200 border-t-2
                            ${ index === activeIndex ? 'bg-[var(--accent-active-item)] border-l-4 border-l-[var(--accent-active-border)]' : 'bg-[var(--bg-element)] border-l-4 border-l-transparent'}
                            ${ isBeingDragged ? 'opacity-30' : ''}
                            ${ isDropTarget ? 'border-t-[var(--accent-active-border)]' : 'border-t-transparent'}
                            ${ justMovedId === item.id ? 'animate-flash' : ''}`
                          }>
                            {editingItemId === item.id ? (
                              <div className="w-full flex flex-col space-y-2">
                                  <label className="text-xs text-[var(--text-secondary)]">Editar Nome da Etapa</label>
                                  <input 
                                      type="text"
                                      value={editName}
                                      onChange={e => setEditName(e.target.value)}
                                      className="w-full p-2 bg-[var(--bg-list-container)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-md focus:ring-2 focus:ring-[var(--accent-color)] focus:outline-none transition"
                                  />
                                  <div className="flex space-x-2">
                                      <div className="flex-1">
                                          <label className="text-xs text-[var(--text-secondary)]">Minutos</label>
                                          <input 
                                              type="number"
                                              value={editMinutes}
                                              onChange={e => setEditMinutes(e.target.value)}
                                              min="0"
                                              className="w-full p-2 bg-[var(--bg-list-container)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-md focus:ring-2 focus:ring-[var(--accent-color)] focus:outline-none transition"
                                          />
                                      </div>
                                      <div className="flex-1">
                                          <label className="text-xs text-[var(--text-secondary)]">Segundos</label>
                                          <input 
                                              type="number"
                                              value={editSeconds}
                                              onChange={e => setEditSeconds(e.target.value)}
                                              min="0" max="59"
                                              className="w-full p-2 bg-[var(--bg-list-container)] text-[var(--text-primary)] border border-[var(--border-color)] rounded-md focus:ring-2 focus:ring-[var(--accent-color)] focus:outline-none transition"
                                          />
                                      </div>
                                  </div>
                                  <div className="flex justify-end space-x-2 mt-2">
                                      <button onClick={handleUpdateItem} aria-label="Salvar alterações" className="p-2 text-green-400 hover:text-green-300 transition rounded-full hover:bg-[var(--bg-element)]">
                                          <SaveIcon className="w-5 h-5" />
                                      </button>
                                      <button onClick={handleCancelEditing} aria-label="Cancelar edição" className="p-2 text-red-400 hover:text-red-300 transition rounded-full hover:bg-[var(--bg-element)]">
                                          <CancelIcon className="w-5 h-5" />
                                      </button>
                                  </div>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center flex-1 min-w-0">
                                  {!isRunning && (
                                    <span
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, index)}
                                        onDragEnd={handleDragEnd}
                                        onTouchStart={() => handleTouchStart(index)}
                                        className="cursor-grab touch-none p-1 mr-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                        aria-label="Arrastar para reordenar"
                                    >
                                        <DragHandleIcon className="w-5 h-5" />
                                    </span>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">{item.name}</p>
                                    <div className='mt-1'>
                                      <p className="text-sm text-[var(--text-secondary)]">
                                      Previsto: {formatTime(item.duration)}
                                      </p>
                                        {item.completedDuration !== undefined && (
                                          <p className={`text-sm font-semibold ${isOverTimeInList ? 'text-red-500' : 'text-[var(--text-primary)]'}`}>
                                            Realizado: {formatTime(item.completedDuration)}
                                          </p>
                                        )}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center flex-shrink-0 ml-2">
                                  <button onClick={() => handleStartEditing(item)} className="p-1 text-[var(--text-secondary)] hover:text-[var(--accent-color)] transition disabled:text-gray-600 disabled:cursor-not-allowed" aria-label="Editar Etapa">
                                      <EditIcon className="w-5 h-5" />
                                  </button>
                                  <button onClick={() => onRemoveItem(item.id)} disabled={isRunning} className="p-1 text-[var(--text-secondary)] hover:text-red-500 transition disabled:text-gray-600 disabled:cursor-not-allowed" aria-label="Remover Etapa">
                                    <TrashIcon className="w-5 h-5" />
                                  </button>
                                </div>
                              </>
                            )}
                        </li>
                      )
                    })}
                  </ul>
               )}
            </div>
        </>
    );
};

export default React.memo(TimerSetup);