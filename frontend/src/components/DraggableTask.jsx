import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Trash2, Clock, Pencil } from 'lucide-react';

export default function DraggableTask({ task, onDelete, onEdit }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  });

  // Apply smooth transformation values during drag state modifications
  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : 'auto',
  } : undefined;

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      {...listeners} 
      {...attributes}
      className="bg-slate-850/90 border border-slate-800/50 hover:border-slate-700/60 p-3.5 rounded-xl shadow-md transition-all duration-150 cursor-grab active:cursor-grabbing group/task relative select-none"
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <h4 className="text-sm font-medium text-slate-100 group-hover/task:text-indigo-400 transition pr-4">
          {task.title}
        </h4>
        
        <div className="flex items-center gap-1 absolute top-2.5 right-2.5 z-10">
        <button data-no-dnd="true" onClick={(e) => { e.stopPropagation(); e.preventDefault(); onEdit?.(task); }} className="opacity-0 group-hover/task:opacity-100 p-1 hover:bg-indigo-500/20 text-slate-500 hover:text-indigo-300 rounded transition" title="Edit task"><Pencil className="w-3.5 h-3.5 pointer-events-none" /></button>
        {/* Delete Trigger Button */}
        <button
          data-no-dnd="true"
          onClick={(e) => {
            e.stopPropagation(); 
            e.preventDefault();
            onDelete(task.id);
          }}
          className="opacity-0 group-hover/task:opacity-100 p-1 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded transition cursor-pointer"
          title="Delete Task"
        >
          <Trash2 className="w-3.5 h-3.5 pointer-events-none" />
        </button>
        </div>
      </div>

      <p className="text-xs text-slate-400 line-clamp-2 mb-3 leading-relaxed">
        {task.description}
      </p>
      
      {task.due_date && (
        <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500 bg-slate-900/60 w-fit px-2 py-1 rounded-md">
          <Clock className="w-3 h-3 text-indigo-400/70" />
          <span>{task.due_date}</span>
        </div>
      )}
    </div>
  );
}