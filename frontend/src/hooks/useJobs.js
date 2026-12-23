import { useState, useEffect, useCallback } from 'react';
import api, { getErrorMessage } from '../api/jobApi';

/**
 * Loads `path` on mount. `loading` is only true until the first response;
 * later refetches set `refreshing` so the page can keep showing its data.
 */
function useResource(path, fallbackError) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [pending, setPending] = useState(true);

  const load = useCallback(async () => {
    try {
      const response = await api.get(path);
      setData(response.data?.data ?? null);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err, fallbackError));
    } finally {
      setPending(false);
    }
  }, [path, fallbackError]);

  useEffect(() => {
    load();
  }, [load]);

  const refetch = useCallback(() => {
    setPending(true);
    return load();
  }, [load]);

  return { data, setData, error, loading: pending && data === null, refreshing: pending, refetch };
}

/** Dashboard statistics from GET /api/jobs/stats */
export function useJobStats() {
  const { data, error, loading, refreshing, refetch } = useResource('/jobs/stats', 'Could not load your dashboard.');
  return { stats: data, error, loading, refreshing, refetch };
}

const NO_JOBS = [];

/** All of the user's applications. Filtering and sorting happen on the page. */
export function useJobs() {
  const { data, setData, error, loading, refreshing, refetch } = useResource('/jobs', 'Could not load your applications.');

  const updateJobStatus = useCallback(async (id, status) => {
    try {
      const response = await api.put(`/jobs/${id}`, { status });
      const updated = response.data.data;
      setData((prev) => prev.map((j) => (j._id === id ? updated : j)));
      return { success: true };
    } catch (err) {
      return { success: false, error: getErrorMessage(err, 'Could not update the status.') };
    }
  }, [setData]);

  const deleteJob = useCallback(async (id) => {
    try {
      await api.delete(`/jobs/${id}`);
      setData((prev) => prev.filter((j) => j._id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, error: getErrorMessage(err, 'Could not delete the application.') };
    }
  }, [setData]);

  return { jobs: data ?? NO_JOBS, loaded: data !== null, error, loading, refreshing, refetch, updateJobStatus, deleteJob };
}
