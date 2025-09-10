import React, { memo } from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import { Column as ColumnType, Task } from '../types';
import TaskCard from './TaskCard';

interface ColumnProps {
  column: ColumnType;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
}

const Column: React.FC<ColumnProps> = memo(({ column, onAddTask, onEditTask, onDeleteTask }) => {
  const getColumnHeaderColor = (status: string) => {
    switch (status) {
      case 'todo':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'in-progress':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'review':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'done':
        return 'bg-green-50 text-green-700 border-green-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="flex-1 min-w-80 max-w-sm">
      <div
        className={`flex items-center justify-between px-4 py-3 rounded-t-lg border-b ${getColumnHeaderColor(
          column.id
        )}`}
      >
        <div className="flex items-center space-x-2">
          <h2 className="font-semibold text-sm uppercase tracking-wide">
            {column.title}
          </h2>
          <span className="bg-white bg-opacity-60 text-xs font-medium px-2 py-1 rounded-full">
            {column.tasks.length}
          </span>
        </div>
        {column.id === 'todo' && (
          <button
            onClick={onAddTask}
            className="p-1 hover:bg-white hover:bg-opacity-50 rounded-md transition-colors"
            aria-label="Add new task"
          >
            <Plus size={16} />
          </button>
        )}
      </div>

      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`bg-gray-50 min-h-96 p-4 rounded-b-lg transition-colors duration-200 ${
              snapshot.isDraggingOver ? 'bg-blue-50 border-2 border-dashed border-blue-300' : ''
            }`}
            role="region"
            aria-label={`${column.title} tasks`}
          >
            {column.tasks.map((task, index) => (
              <TaskCard
                key={task.id}
                task={task}
                index={index}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
            {provided.placeholder}
            
            {column.tasks.length === 0 && (
              <div className="flex flex-col items-center justify-center py-8 text-gray-400">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mb-2">
                  <Plus size={20} />
                </div>
                <p className="text-sm text-center">
                  {column.id === 'todo' ? 'Add your first task' : 'No tasks yet'}
                </p>
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
});

Column.displayName = 'Column';

export default Column;