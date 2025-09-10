import React, { useState, useCallback } from 'react';
import { DragDropContext, DropResult } from '@hello-pangea/dnd';
import { Task, TaskStatus, CreateTaskRequest, UpdateTaskRequest } from '../types';
import { useKanban } from '../context/KanbanContext';
import Column from './Column';
import TaskModal from './TaskModal';

const KanbanBoard: React.FC = () => {
  const { columns, moveTask, createTask, updateTask, deleteTask } = useKanban();
  const [modalState, setModalState] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    task: Task | null;
  }>({
    isOpen: false,
    mode: 'create',
    task: null,
  });

  const handleDragEnd = useCallback(async (result: DropResult) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    await moveTask(
      draggableId,
      source.droppableId as TaskStatus,
      destination.droppableId as TaskStatus,
      destination.index
    );
  }, [moveTask]);

  const handleCreateTask = useCallback(() => {
    setModalState({
      isOpen: true,
      mode: 'create',
      task: null,
    });
  }, []);

  const handleEditTask = useCallback((task: Task) => {
    setModalState({
      isOpen: true,
      mode: 'edit',
      task,
    });
  }, []);

  const handleDeleteTask = useCallback(async (id: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteTask(id);
    }
  }, [deleteTask]);

  const handleModalClose = useCallback(() => {
    setModalState({
      isOpen: false,
      mode: 'create',
      task: null,
    });
  }, []);

  const handleModalSave = useCallback(async (taskData: CreateTaskRequest | UpdateTaskRequest) => {
    if (modalState.mode === 'create') {
      await createTask(taskData as CreateTaskRequest);
    } else {
      await updateTask(taskData as UpdateTaskRequest);
    }
  }, [modalState.mode, createTask, updateTask]);

  return (
    <>
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex space-x-6 p-6 h-full overflow-x-auto">
          {columns.map((column) => (
            <Column
              key={column.id}
              column={column}
              onAddTask={handleCreateTask}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
            />
          ))}
        </div>
      </DragDropContext>

      <TaskModal
        isOpen={modalState.isOpen}
        onClose={handleModalClose}
        onSave={handleModalSave}
        task={modalState.task}
        mode={modalState.mode}
      />
    </>
  );
};

export default KanbanBoard;