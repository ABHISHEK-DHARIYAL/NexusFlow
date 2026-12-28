import React from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { DashboardStatsCards } from '../components/dashboard/DashboardStatsCards';
import { useDashboard } from '../hooks/useDashboard';

export const DashboardPage: React.FC = () => {
  const { summary, isLoading, error } = useDashboard();

  return (
    <PageContainer title="Dashboard" description="Repositories, tasks and workers at a glance.">
      {isLoading && <p className="text-sm text-slate-400">Loading...</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}
      {summary && <DashboardStatsCards summary={summary} />}
    </PageContainer>
  );
};
