import { Task, CreateTaskRequest, UpdateTaskRequest, ApiResponse, TaskStatus } from '../types';

// Mock API service - replace with actual MongoDB endpoints
class ApiService {
  private baseUrl = '/api';
  private tasks: Task[] = [
    {
      id: '1',
      title: 'Design Landing Page',
      description: 'Create a responsive landing page design with modern UI elements',
      status: 'todo',
      priority: 'high',
      assignee: 'John Doe',
      tags: ['design', 'ui'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '2',
      title: 'Implement Authentication',
      description: 'Set up user authentication with JWT tokens',
      status: 'in-progress',
      priority: 'medium',
      assignee: 'Jane Smith',
      tags: ['backend', 'security'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: '3',
      title: 'Write Unit Tests',
      description: 'Create comprehensive unit tests for core functionality',
      status: 'review',
      priority: 'medium',
      tags: ['testing'],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  // Simulate network delay
  private delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  async getTasks(): Promise<ApiResponse<Task[]>> {
    try {
      await this.delay(500);
      return { success: true, data: [...this.tasks] };
    } catch (error) {
      return { success: false, error: 'Failed to fetch tasks' };
    }
  }

  async getTaskById(id: string): Promise<ApiResponse<Task>> {
    try {
      await this.delay(300);
      const task = this.tasks.find(t => t.id === id);
      if (!task) {
        return { success: false, error: 'Task not found' };
      }
      return { success: true, data: task };
    } catch (error) {
      return { success: false, error: 'Failed to fetch task' };
    }
  }

  async addTask(taskData: CreateTaskRequest): Promise<ApiResponse<Task>> {
    try {
      await this.delay(800);
      
      // Simulate random failure for demo purposes
      if (Math.random() < 0.1) {
        throw new Error('Random server error');
      }

      const newTask: Task = {
        id: Date.now().toString(),
        ...taskData,
        status: 'todo',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      this.tasks.push(newTask);
      return { success: true, data: newTask };
    } catch (error) {
      return { success: false, error: 'Failed to create task' };
    }
  }

  async updateTask(updateData: UpdateTaskRequest): Promise<ApiResponse<Task>> {
    try {
      await this.delay(600);
      
      // Simulate random failure for demo purposes
      if (Math.random() < 0.1) {
        throw new Error('Random server error');
      }

      const taskIndex = this.tasks.findIndex(t => t.id === updateData.id);
      if (taskIndex === -1) {
        return { success: false, error: 'Task not found' };
      }

      const updatedTask = {
        ...this.tasks[taskIndex],
        ...updateData,
        updatedAt: new Date().toISOString(),
      };

      this.tasks[taskIndex] = updatedTask;
      return { success: true, data: updatedTask };
    } catch (error) {
      return { success: false, error: 'Failed to update task' };
    }
  }

  async deleteTask(id: string): Promise<ApiResponse<boolean>> {
    try {
      await this.delay(400);
      
      const taskIndex = this.tasks.findIndex(t => t.id === id);
      if (taskIndex === -1) {
        return { success: false, error: 'Task not found' };
      }

      this.tasks.splice(taskIndex, 1);
      return { success: true, data: true };
    } catch (error) {
      return { success: false, error: 'Failed to delete task' };
    }
  }

  async updateTaskStatus(id: string, status: TaskStatus): Promise<ApiResponse<Task>> {
    return this.updateTask({ id, status });
  }

  async getStatus(): Promise<ApiResponse<{ status: string; tasksCount: number }>> {
    try {
      await this.delay(200);
      return {
        success: true,
        data: {
          status: 'healthy',
          tasksCount: this.tasks.length,
        },
      };
    } catch (error) {
      return { success: false, error: 'Failed to get status' };
    }
  }
}

export const apiService = new ApiService();