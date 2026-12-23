import { Router } from 'express';
import healthRoutes from './health.routes';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import repoRoutes from './repository.routes';
import githubRoutes from './github.routes';
import taskRoutes from './task.routes';
import workerRoutes from './worker.routes';
import reportRoutes from './report.routes';
import settingsRoutes from './settings.routes';

const router = Router();

// Mount root health check
router.use('/', healthRoutes);
router.use('/api', healthRoutes);

// Auth Endpoints
router.use('/api/auth', authRoutes);

// GitHub, repository, task, worker and analysis endpoints
router.use('/api/github', githubRoutes);
router.use('/api/repositories', repoRoutes);
router.use('/api/analysis', reportRoutes);
router.use('/api/tasks', taskRoutes);
router.use('/api/workers', workerRoutes);
router.use('/api/analyses', reportRoutes);

// API v1 Namespace
const v1Router = Router();
v1Router.use('/users', userRoutes);
v1Router.use('/repositories', repoRoutes);
v1Router.use('/analysis', reportRoutes);
v1Router.use('/github', githubRoutes);
v1Router.use('/tasks', taskRoutes);
v1Router.use('/workers', workerRoutes);
v1Router.use('/analyses', reportRoutes);
v1Router.use('/settings', settingsRoutes);

router.use('/api/v1', v1Router);

export default router;

