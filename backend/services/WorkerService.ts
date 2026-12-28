import { WorkerRepository } from '../repositories/WorkerRepository';
import { NotFoundError } from '../utils/errors';
import { WorkerStatus, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { javaWorkerClient } from '../worker/JavaWorkerClient';
import { env } from '../config/env';

export class WorkerService {
  constructor(private workerRepository = new WorkerRepository()) {}

  async getWorkerById(id: string) {
    const worker = await this.workerRepository.findById(id);
    if (!worker) {
      throw new NotFoundError(`Worker with ID ${id} not found`);
    }
    return worker;
  }

  /** Pulls live pool statistics from the Java service into the Worker tables. */
  async refreshFromJava() {
    const workerId = 'java-worker';
    try {
      const m = await javaWorkerClient.getMetrics();
      const data = {
        hostIdentifier: env.JAVA_WORKER_URL,
        status: m.activeWorkers > 0 ? WorkerStatus.BUSY : WorkerStatus.IDLE,
        activeThreads: m.activeWorkers,
        maxThreads: m.workerCount,
        tasksCompleted: m.completedTasks,
        tasksFailed: m.failedTasks,
        lastHeartbeat: new Date(),
      };
      const worker = await prisma.worker.upsert({ where: { workerId }, create: { workerId, ...data }, update: data });
      await prisma.workerMetrics.deleteMany({ where: { workerId: worker.id } });
      await prisma.workerMetrics.create({
        data: {
          workerId: worker.id,
          cpuUsagePercent: 0,
          memoryUsageMB: 0,
          memoryUsagePercent: 0,
          activeThreads: m.activeWorkers,
          queueDepth: m.queueDepth,
          tasksCompleted: m.completedTasks,
          tasksFailed: m.failedTasks,
          avgExecutionTimeMs: 0,
          throughputPerMin: m.throughput,
        },
      });
    } catch {
      await prisma.worker.updateMany({ where: { workerId }, data: { status: WorkerStatus.UNHEALTHY, activeThreads: 0 } });
    }
  }

  async getAllWorkers(params?: { status?: WorkerStatus }) {
    await this.refreshFromJava();
    return this.workerRepository.findAll(params);
  }

  async registerWorker(data: Prisma.WorkerCreateInput) {
    return this.workerRepository.create(data);
  }

  async heartbeat(workerId: string, status?: WorkerStatus, activeThreads?: number) {
    const worker = await this.workerRepository.findByWorkerId(workerId);
    if (!worker) {
      throw new NotFoundError(`Worker with node ID ${workerId} not found`);
    }
    return this.workerRepository.updateHeartbeat(workerId, status, activeThreads);
  }

  /**
   * Returns the most recent metrics sample for each worker, backed by the
   * existing WorkerMetrics table. Previously nothing in the codebase read
   * this table - GET /workers/metrics had no backend implementation at all
   * and was served exclusively by an unauthenticated legacy mock in
   * server.ts. If no worker has ever reported a metrics sample yet, this
   * correctly returns an empty array rather than fabricated numbers.
   */
  async getLatestMetrics() {
    const workers = await prisma.worker.findMany({ select: { id: true } });
    const results = await Promise.all(
      workers.map((w) =>
        prisma.workerMetrics.findFirst({
          where: { workerId: w.id },
          orderBy: { timestamp: 'desc' },
        })
      )
    );
    return results.filter((m): m is NonNullable<typeof m> => m !== null);
  }
}
