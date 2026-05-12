import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useJobResults } from "../hooks/useJobResults";
import PageWrapper from "../components/layout/PageWrapper";
import VerdictBanner from "../components/results/VerdictBanner";
import DocumentSummary from "../components/results/DocumentSummary";
import LineItemTable from "../components/results/LineItemTable";
import AuditTrail from "../components/results/AuditTrail";
import Spinner from "../components/ui/Spinner";
import Alert from "../components/ui/Alert";
import Modal from "../components/ui/Modal";
import { ClipboardList, FileText, Upload } from "lucide-react";

export default function ResultsPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { results, auditTrail, loading, error } = useJobResults(jobId);
  const [auditOpen, setAuditOpen] = useState(false);

  if (loading) {
    return (
      <PageWrapper title="Loading Results…">
        <div className="flex justify-center py-20">
          <Spinner size="lg" />
        </div>
      </PageWrapper>
    );
  }

  if (error) {
    return (
      <PageWrapper title="Error">
        <Alert variant="error" title="Failed to load results">{error}</Alert>
      </PageWrapper>
    );
  }

  if (!results) return null;

  const { verdict, documents, match_result, status } = results;
  const needsReview = status === "REVIEW_REQUIRED";

  return (
    <PageWrapper
      title="Verification Results"
      subtitle={`Job ${jobId.slice(0, 8)}…`}
    >
      <div className="space-y-6">
        {/* Global verdict banner */}
        <VerdictBanner verdict={verdict} matchResult={match_result} />

        {/* Human review required CTA */}
        {needsReview && (
          <Alert variant="warning" title="Human Review Required">
            This document set has been flagged for manual review.
            {" "}
            <button
              onClick={() => navigate(`/review/${jobId}`)}
              className="underline font-semibold"
            >
              Go to review page →
            </button>
          </Alert>
        )}

        {/* Document summaries */}
        <section>
          <h2 className="text-base font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <FileText size={16} />
            Extracted Documents ({documents?.length || 0})
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents?.map((doc, i) => (
              <DocumentSummary key={i} document={doc} />
            ))}
          </div>
        </section>

        {/* Line item matching table */}
        {match_result?.line_verdicts?.length > 0 && (
          <section>
            <h2 className="text-base font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <ClipboardList size={16} />
              Line Item Comparison ({match_result.total_lines} items)
            </h2>
            <LineItemTable lineVerdicts={match_result.line_verdicts} />
          </section>
        )}

        {/* Action buttons */}
        <div className="flex items-center gap-3 pt-2 border-t border-gray-200">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <Upload size={14} />
            Upload another
          </button>

          <button
            onClick={() => setAuditOpen(true)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <ClipboardList size={14} />
            View audit log
          </button>

          {needsReview && (
            <button
              onClick={() => navigate(`/review/${jobId}`)}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg text-sm font-semibold transition-colors"
            >
              Review & Approve
            </button>
          )}
        </div>
      </div>

      {/* Audit log modal */}
      <Modal
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        title="Audit Trail"
      >
        <AuditTrail auditTrail={auditTrail} />
      </Modal>
    </PageWrapper>
  );
}