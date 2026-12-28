import { Router } from 'express';
import { AIReportController } from '../controllers/AIReportController';
import { requireAuth } from '../middleware/auth.middleware';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();
const aiReportController = new AIReportController();

// Require auth on all report routes
router.use(requireAuth);

router.get('/repository/:repoId', asyncHandler(aiReportController.getRepositoryAnalyses));
router.get('/repo/:repoId', asyncHandler(aiReportController.getRepositoryAnalyses));
router.post('/trigger', asyncHandler(aiReportController.triggerRepositoryAnalysis));
router.get('/report/:analysisId', asyncHandler(aiReportController.getReportById));
router.get('/report/:analysisId/findings', asyncHandler(aiReportController.getReportFindings));
router.get('/', asyncHandler(aiReportController.getUserReports));
router.get('/reports', asyncHandler(aiReportController.getUserReports));
router.get('/:id', asyncHandler(aiReportController.getReportById));
router.get('/:id/findings', asyncHandler(aiReportController.getReportFindings));

export default router;
