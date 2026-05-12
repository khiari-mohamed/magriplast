import { useState, useEffect } from "react";
import { getJobResults, getAuditTrail } from "../api/jobs";

export function useJobResults(jobId) {
  const [results, setResults] = useState(null);
  const [auditTrail, setAuditTrail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!jobId) return;

    let cancelled = false;

    async function fetchAll() {
      setLoading(true);
      setError(null);

      try {
        const [resultsData, auditData] = await Promise.all([
          getJobResults(jobId),
          getAuditTrail(jobId).catch(() => null), 
        ]);

        if (!cancelled) {
          setResults(resultsData);
          setAuditTrail(auditData);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchAll();
    return () => { cancelled = true; };
  }, [jobId]);

  return { results, auditTrail, loading, error };
}