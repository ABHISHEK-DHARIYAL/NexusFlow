import React from 'react';
import { PageContainer } from '../components/layout/PageContainer';
import { AnalysisReportViewer } from '../components/reports/AnalysisReportViewer';
import { useAIReport } from '../hooks/useAIReport';
import { useRepositories } from '../hooks/useRepositories';

export const ReportsListPage: React.FC = () => {
  const { reports, isLoading, error, triggerAnalysis } = useAIReport();
  const { repositories } = useRepositories();

  return (
    <PageContainer title="AI Reports" description="Gemini code-health analysis of your repositories.">
      {error && <p className="text-sm text-red-400">{error}</p>}
      {isLoading ? (
        <p className="text-sm text-slate-400">Loading reports...</p>
      ) : (
        <AnalysisReportViewer reports={reports} repositories={repositories} onTriggerAnalysis={(id) => triggerAnalysis(id)} />
      )}
    </PageContainer>
  );
};
