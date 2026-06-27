import React from 'react';
import { useDroppable } from '@dnd-kit/core';

export default function DroppableList({ list, children }) {
  const { setNodeRef } = useDroppable({
    id: list.id,
  });

  return (
    <div 
      ref={setNodeRef} 
      className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar min-h-[150px]"
    >
      {children}
    </div>
  );
}