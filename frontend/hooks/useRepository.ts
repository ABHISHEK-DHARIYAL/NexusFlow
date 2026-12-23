import { useState, useEffect, useCallback } from 'react';
import { repositoryService } from '../services/repository.service';
import { analysisService } from '../services/analysis.service';
import { Repository, AIAnalysisReport, Task } from '../types';

export const useRepository = (id: string | undefined) => {
  const [repository, setRepository] = useState<Repository | null>(null);
  const [latestReport, setLatestReport] = useState<AIAnalysisReport | undefined>(undefined);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRepo = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await repositoryService.getRepositoryById(id);
      setRepository(data.repository);
      // Reports come from their own endpoint (newest first)
      const reports = await analysisService.getReportsByRepo(id);
      setLatestReport(reports[0]);
      setTasks(data.tasks || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch repository details');
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchRepo();
  }, [fetchRepo]);

  // Analysis runs in the background, so poll until a new report is saved.
  const waitForReport = async (previousId?: string) => {
    if (!id) return;
    for (let attempt = 0; attempt < 30; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 3000));
      const [newest] = await analysisService.getReportsByRepo(id);
      if (newest && newest.id !== previousId) {
        setLatestReport(newest);
        return;
      }
    }
    throw new Error('Analysis is taking longer than expected. Check the queue, then reload this page.');
  };

  const syncRepository = async () => {
    if (!id) return;
    const res = await repositoryService.syncRepository(id);
    setRepository(res.repository);
    return res;
  };

  return { repository, latestReport, tasks, isLoading, error, refetch: fetchRepo, syncRepository, waitForReport };
};
