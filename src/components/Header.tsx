import React from 'react';
import { RotateCcw, Plus, Activity } from 'lucide-react';
import { useKanban } from '../context/KanbanContext';

interface HeaderProps {
  onCreateTask: () => void;
}

const Header: React.FC<HeaderProps> = ({ onCreateTask }) => {
  const { refreshTasks, isLoading, columns } = useKanban();

  const totalTasks = columns.reduce((sum, column) => sum + column.tasks.length, 0);

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center">
            <Activity className="mr-3 text-blue-600" size={28} />
            TaskBoard
          </h1>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>{totalTasks} tasks total</span>
            <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
            <span>{columns.find(col => col.id === 'done')?.tasks.length || 0} completed</span>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={refreshTasks}
            disabled={isLoading}
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
            aria-label="Refresh tasks"
          >
            <RotateCcw size={16} className={`mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <button
            onClick={onCreateTask}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500"
          >
            <Plus size={16} className="mr-2" />
            New Task
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;