import { useEffect, useMemo, useState } from "react";
import { hasFirebaseConfig } from "../firebase/config";
import { getUserProgress } from "../services/progressService";

export const useUserProgress = (userId) => {
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      if (!userId) {
        setProgress([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);

      try {
        if (!hasFirebaseConfig) {
          setProgress([]);
          return;
        }
        const records = await getUserProgress(userId);
        setProgress(records);
      } catch (err) {
        setError(err.message || "Failed to load progress.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userId]);

  const progressByCourse = useMemo(
    () =>
      progress.reduce((acc, item) => {
        acc[item.courseId] = item;
        return acc;
      }, {}),
    [progress]
  );

  return { progress, progressByCourse, loading, error };
};
