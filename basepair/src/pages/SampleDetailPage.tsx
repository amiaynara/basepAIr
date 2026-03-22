import { useParams, useNavigate } from 'react-router-dom';
import { PageContainer } from '../components/layout/PageContainer';
import { Button } from '../components/ui/Button';
import { Badge, StatusDot } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { PageLoader } from '../components/ui/Spinner';
import { useSample } from '../hooks/useSamples';
import { formatFileSize } from '../utils/formatFileSize';
import { formatDateTime } from '../utils/formatDate';

export function SampleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { sample, loading, error } = useSample(id!);

  if (loading) return <PageLoader />;
  if (error || !sample) return (
    <PageContainer>
      <div className="text-[#ffb4ab] text-sm font-[Inter]">{error || 'Sample not found'}</div>
    </PageContainer>
  );

  return (
    <PageContainer
      title={sample.name}
      subtitle={`Sample ID: ${sample.id}`}
      actions={
        <div className="flex gap-2">
          <Button variant="ghost" icon="arrow_back" onClick={() => navigate('/samples')}>Back</Button>
          <Button icon="play_circle" onClick={() => navigate('/analysis/new')}>Run Analysis</Button>
        </div>
      }
    >
      <div className="grid grid-cols-3 gap-6">
        {/* Main info */}
        <div className="col-span-2 space-y-5">
          <Card className="border border-[#434653]/30">
            <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-4">Sample Information</h3>
            <dl className="grid grid-cols-2 gap-4">
              {[
                { label: 'Type', value: <Badge variant="default">{sample.type}</Badge> },
                { label: 'Status', value: <Badge variant={sample.status}><StatusDot status={sample.status} />{sample.status}</Badge> },
                { label: 'File Size', value: formatFileSize(sample.size_bytes) },
                { label: 'Reference', value: sample.genome_reference },
                { label: 'Created', value: formatDateTime(sample.created_at) },
                { label: 'Updated', value: formatDateTime(sample.updated_at) },
              ].map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-xs text-[#8d9199] font-[Inter] mb-1">{label}</dt>
                  <dd className="text-sm text-[#e2e2e9] font-[Inter]">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          {sample.metadata && Object.keys(sample.metadata).length > 0 && (
            <Card className="border border-[#434653]/30">
              <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-4">Metadata</h3>
              <dl className="grid grid-cols-2 gap-3">
                {Object.entries(sample.metadata).map(([key, value]) => (
                  <div key={key}>
                    <dt className="text-xs text-[#8d9199] font-[Inter] capitalize">{key.replace(/_/g, ' ')}</dt>
                    <dd className="text-sm text-[#e2e2e9] font-[Inter] mt-0.5">{value}</dd>
                  </div>
                ))}
              </dl>
            </Card>
          )}
        </div>

        {/* Quick actions */}
        <div className="space-y-3">
          <Card className="border border-[#434653]/30">
            <h3 className="text-xs uppercase tracking-wider text-[#8d9199] font-[Inter] mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <Button variant="primary" className="w-full justify-start" icon="play_circle" onClick={() => navigate('/analysis/new')}>
                Run Pipeline
              </Button>
              <Button variant="ghost" className="w-full justify-start" icon="download">
                Download Raw File
              </Button>
              <Button variant="ghost" className="w-full justify-start" icon="content_copy">
                Copy Sample ID
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
