import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

// Loads data with loading / error / refresh state. reloadOnFocus: fetch again each time the screen is shown.
export default function useAsync(fn, deps = [], { reloadOnFocus = false } = {}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(async () => {
    try {
      setError(null);
      setData(await fn());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    if (!reloadOnFocus) run();
  }, [run, reloadOnFocus]);

  useFocusEffect(
    useCallback(() => {
      if (reloadOnFocus) run();
    }, [run, reloadOnFocus]),
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await run();
    setRefreshing(false);
  }, [run]);

  return { data, setData, error, loading, refreshing, refresh, reload: run };
}
