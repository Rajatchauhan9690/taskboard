import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { Task, KanbanState, Column, TaskStatus, CreateTaskRequest, UpdateTaskRequest } from '../types';
import { apiService } from '../services/api';
import toast from 'react-hot-toast';

interface KanbanContextType extends KanbanState {
  createTask: (taskData: CreateTaskRequest) => Promise<void>;
  updateTask: (updateData: UpdateTaskRequest) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  moveTask: (taskId: string, sourceStatus: TaskStatus, destinationStatus: TaskStatus, destinationIndex: number) => Promise<void>;
  refreshTasks: () => Promise<void>;
}

type KanbanAction = 
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_TASKS'; payload: Task[] }
  | { type: 'ADD_TASK_OPTIMISTIC'; payload: Task }
  | { type: 'UPDATE_TASK_OPTIMISTIC'; payload: Task }
  | { type: 'DELETE_TASK_OPTIMISTIC'; payload: string }
  | { type: 'MOVE_TASK_OPTIMISTIC'; payload: { taskId: string; sourceStatus: TaskStatus; destinationStatus: TaskStatus; destinationIndex: number } }
  | { type: 'REVERT_OPTIMISTIC_UPDATE'; payload: Task[] };

const initialColumns: Column[] = [
  { id: 'todo', title: 'To Do', tasks: [] },
  { id: 'in-progress', title: 'In Progress', tasks: [] },
  { id: 'review', title: 'Review', tasks: [] },
  { id: 'done', title: 'Done', tasks: [] },
];

const initialState: KanbanState = {
  columns: initialColumns,
  isLoading: false,
  error: null,
};

function kanbanReducer(state: KanbanState, action: KanbanAction): KanbanState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_TASKS': {
      const tasksByStatus = action.payload.reduce((acc, task) => {
        if (!acc[task.status]) acc[task.status] = [];
        acc[task.status].push(task);
        return acc;
      }, {} as Record<TaskStatus, Task[]>);

      const newColumns = state.columns.map(column => ({
        ...column,
        tasks: tasksByStatus[column.id] || [],
      }));

      return { ...state, columns: newColumns };
    }
    
    case 'ADD_TASK_OPTIMISTIC': {
      const newColumns = state.columns.map(column => 
        column.id === 'todo' 
          ? { ...column, tasks: [action.payload, ...column.tasks] }
          : column
      );
      return { ...state, columns: newColumns };
    }
    
    case 'UPDATE_TASK_OPTIMISTIC': {
      const newColumns = state.columns.map(column => ({
        ...column,
        tasks: column.tasks.map(task =>
          task.id === action.payload.id ? action.payload : task
        ),
      }));
      return { ...state, columns: newColumns };
    }
    
    case 'DELETE_TASK_OPTIMISTIC': {
      const newColumns = state.columns.map(column => ({
        ...column,
        tasks: column.tasks.filter(task => task.id !== action.payload),
      }));
      return { ...state, columns: newColumns };
    }
    
    case 'MOVE_TASK_OPTIMISTIC': {
      const { taskId, sourceStatus, destinationStatus, destinationIndex } = action.payload;
      
      let taskToMove: Task | null = null;
      const newColumns = [...state.columns];
      
      // Remove task from source column
      const sourceColumn = newColumns.find(col => col.id === sourceStatus);
      if (sourceColumn) {
        const taskIndex = sourceColumn.tasks.findIndex(task => task.id === taskId);
        if (taskIndex !== -1) {
          taskToMove = { ...sourceColumn.tasks[taskIndex], status: destinationStatus };
          sourceColumn.tasks.splice(taskIndex, 1);
        }
      }
      
      // Add task to destination column
      const destColumn = newColumns.find(col => col.id === destinationStatus);
      if (destColumn && taskToMove) {
        destColumn.tasks.splice(destinationIndex, 0, taskToMove);
      }
      
      return { ...state, columns: newColumns };
    }
    
    case 'REVERT_OPTIMISTIC_UPDATE': {
      const tasksByStatus = action.payload.reduce((acc, task) => {
        if (!acc[task.status]) acc[task.status] = [];
        acc[task.status].push(task);
        return acc;
      }, {} as Record<TaskStatus, Task[]>);

      const newColumns = state.columns.map(column => ({
        ...column,
        tasks: tasksByStatus[column.id] || [],
      }));

      return { ...state, columns: newColumns };
    }
    
    default:
      return state;
  }
}

const KanbanContext = createContext<KanbanContextType | undefined>(undefined);

export const useKanban = () => {
  const context = useContext(KanbanContext);
  if (!context) {
    throw new Error('useKanban must be used within a KanbanProvider');
  }
  return context;
};

interface KanbanProviderProps {
  children: React.ReactNode;
}

export const KanbanProvider: React.FC<KanbanProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(kanbanReducer, initialState);

  // Store previous state for optimistic updates rollback
  const previousTasksRef = React.useRef<Task[]>([]);

  const getAllTasks = useCallback(() => {
    return state.columns.flatMap(column => column.tasks);
  }, [state.columns]);

  const refreshTasks = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      const response = await apiService.getTasks();
      if (response.success && response.data) {
        dispatch({ type: 'SET_TASKS', payload: response.data });
        previousTasksRef.current = response.data;
      } else {
        dispatch({ type: 'SET_ERROR', payload: response.error || 'Failed to fetch tasks' });
        toast.error('Failed to load tasks');
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Network error' });
      toast.error('Network error while loading tasks');
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const createTask = useCallback(async (taskData: CreateTaskRequest) => {
    // Store current state for potential rollback
    previousTasksRef.current = getAllTasks();

    // Optimistic update
    const optimisticTask: Task = {
      id: `temp-${Date.now()}`,
      ...taskData,
      status: 'todo',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    dispatch({ type: 'ADD_TASK_OPTIMISTIC', payload: optimisticTask });
    toast.loading('Creating task...', { id: 'create-task' });

    try {
      const response = await apiService.addTask(taskData);
      if (response.success && response.data) {
        // Replace optimistic task with real task
        await refreshTasks();
        toast.success('Task created successfully!', { id: 'create-task' });
      } else {
        throw new Error(response.error || 'Failed to create task');
      }
    } catch (error) {
      // Revert optimistic update
      dispatch({ type: 'REVERT_OPTIMISTIC_UPDATE', payload: previousTasksRef.current });
      toast.error('Failed to create task', { id: 'create-task' });
    }
  }, [getAllTasks, refreshTasks]);

  const updateTask = useCallback(async (updateData: UpdateTaskRequest) => {
    previousTasksRef.current = getAllTasks();

    // Find and update task optimistically
    const currentTasks = getAllTasks();
    const taskToUpdate = currentTasks.find(task => task.id === updateData.id);
    if (taskToUpdate) {
      const optimisticTask = { ...taskToUpdate, ...updateData, updatedAt: new Date().toISOString() };
      dispatch({ type: 'UPDATE_TASK_OPTIMISTIC', payload: optimisticTask });
    }

    toast.loading('Updating task...', { id: 'update-task' });

    try {
      const response = await apiService.updateTask(updateData);
      if (response.success && response.data) {
        toast.success('Task updated successfully!', { id: 'update-task' });
      } else {
        throw new Error(response.error || 'Failed to update task');
      }
    } catch (error) {
      dispatch({ type: 'REVERT_OPTIMISTIC_UPDATE', payload: previousTasksRef.current });
      toast.error('Failed to update task', { id: 'update-task' });
    }
  }, [getAllTasks]);

  const deleteTask = useCallback(async (id: string) => {
    previousTasksRef.current = getAllTasks();

    // Optimistic delete
    dispatch({ type: 'DELETE_TASK_OPTIMISTIC', payload: id });
    toast.loading('Deleting task...', { id: 'delete-task' });

    try {
      const response = await apiService.deleteTask(id);
      if (response.success) {
        toast.success('Task deleted successfully!', { id: 'delete-task' });
      } else {
        throw new Error(response.error || 'Failed to delete task');
      }
    } catch (error) {
      dispatch({ type: 'REVERT_OPTIMISTIC_UPDATE', payload: previousTasksRef.current });
      toast.error('Failed to delete task', { id: 'delete-task' });
    }
  }, [getAllTasks]);

  const moveTask = useCallback(async (
    taskId: string,
    sourceStatus: TaskStatus,
    destinationStatus: TaskStatus,
    destinationIndex: number
  ) => {
    previousTasksRef.current = getAllTasks();

    // Optimistic move
    dispatch({
      type: 'MOVE_TASK_OPTIMISTIC',
      payload: { taskId, sourceStatus, destinationStatus, destinationIndex },
    });

    try {
      const response = await apiService.updateTaskStatus(taskId, destinationStatus);
      if (!response.success) {
        throw new Error(response.error || 'Failed to move task');
      }
    } catch (error) {
      dispatch({ type: 'REVERT_OPTIMISTIC_UPDATE', payload: previousTasksRef.current });
      toast.error('Failed to move task');
    }
  }, [getAllTasks]);

  // Load initial data
  useEffect(() => {
    refreshTasks();
  }, [refreshTasks]);

  const value: KanbanContextType = {
    ...state,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    refreshTasks,
  };

  return <KanbanContext.Provider value={value}>{children}</KanbanContext.Provider>;
};