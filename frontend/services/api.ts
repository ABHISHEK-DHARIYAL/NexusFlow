import { authService } from './auth.service';
import { userService } from './user.service';
import { repositoryService } from './repository.service';
import { taskService } from './task.service';
import { workerService } from './worker.service';
import { analysisService } from './analysis.service';
import { settingsService } from './settings.service';

export {
  apiClient,
  API_URL,
  setMemoryAccessToken,
  getMemoryAccessToken,
} from './apiClient';

export {
  authService,
  userService,
  repositoryService,
  taskService,
  workerService,
  analysisService,
  settingsService,
};

export const api = {
  // Auth
  getMe: () => authService.getMe(),
  getSession: () => authService.getSession(),
  login: (email: string, password: string) => authService.loginWithPassword(email, password),
  logout: () => authService.logout(),

  // Dashboard

  // Repositories
  getRepositories: () => repositoryService.getRepositories(),
  getRepository: (id: string) => repositoryService.getRepositoryById(id),
  importRepository: (data: {
    fullName: string;
    description?: string;
    language?: string;
    visibility?: string;
  }) => repositoryService.importRepository(data),
  syncRepository: (id: string) => repositoryService.syncRepository(id),

  // Tasks
  getTasks: () => taskService.getTasks(),
  getTaskLogs: (taskId: string) => taskService.getTaskLogs(taskId),
  createTask: (repositoryId: string, taskType: string, priority: string) =>
    taskService.createTask(repositoryId, taskType, priority),
  cancelTask: (taskId: string) => taskService.cancelTask(taskId),
  retryTask: (taskId: string) => taskService.retryTask(taskId),

  // Workers
  getWorkers: () => workerService.getWorkers(),
  getWorkerMetrics: () => workerService.getWorkerMetrics(),
  scaleWorkerThreads: (workerId: string, maxThreads: number) =>
    workerService.scaleWorkerThreads(workerId, maxThreads),

  // Reports
  getReports: () => analysisService.getReports(),
  getReport: (reportId: string) => analysisService.getReportById(reportId),
  triggerAnalysis: (repositoryId: string, taskType?: string) =>
    analysisService.triggerAnalysis(repositoryId, taskType),
};
