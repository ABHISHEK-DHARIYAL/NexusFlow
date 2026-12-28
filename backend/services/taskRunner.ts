import { RepositoryService } from './RepositoryService';
import { AIAnalysisService } from './AIAnalysisService';
import { LeetCodeService } from './LeetCodeService';
import { CodeforcesService } from './CodeforcesService';
import { BadRequestError } from '../utils/errors';

/** Runs the real work for task types that execute in Node. Returns the new task id. */
export async function runNodeTask(userId: string, taskType: string, repositoryId?: string | null): Promise<string> {
  switch (taskType) {
    case 'REPOSITORY_SYNC':
      if (!repositoryId) break;
      return (await new RepositoryService().triggerRepositorySync(userId, repositoryId)).taskId;
    case 'AI_ANALYSIS':
      if (!repositoryId) break;
      return (await new AIAnalysisService().triggerAnalysis(userId, repositoryId)).task.id;
    case 'LEETCODE_ANALYSIS':
      return (await new LeetCodeService().syncData(userId)).task.id;
    case 'CODEFORCES_ANALYSIS':
      return (await new CodeforcesService().syncData(userId)).task.id;
  }
  throw new BadRequestError(`Task type ${taskType} cannot be re-run`);
}
