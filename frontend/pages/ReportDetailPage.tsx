import React from 'react';
import { useParams } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { AnalysisReportViewer } from '../components/reports/AnalysisReportViewer';
import { useAIReport } from '../hooks/useAIReport';
import { useRepositories } from '../hooks/useRepositories';

export const ReportDetailPage: React.FC = () => {
  const { id } = useParams();
  const { report, isLoading, error, triggerAnalysis } = useAIReport(id);
  const { repositories } = useRepositories();

  return (
    <PageContainer title="AI Report">
      {isLoading && <p className="text-sm text-slate-400">Loading report...</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}
      {report && (
        <AnalysisReportViewer reports={[report]} repositories={repositories} onTriggerAnalysis={(repoId) => triggerAnalysis(repoId)} />
      )}
    </PageContainer>
  );
};
