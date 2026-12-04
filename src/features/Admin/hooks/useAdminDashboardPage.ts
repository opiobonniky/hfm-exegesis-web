import { useState, useEffect, useCallback } from "react";
import { adminApi } from "../services/adminApi";
import type { AdminDashboardMetrics } from "../types";

export function useAdminDashboardPage() {
  const [stats, setStats] = useState<AdminDashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const res = await adminApi.request<AdminDashboardMetrics>("admin", "get-admin-dashboard-stats", {});
      if (res.returnCode !== 200 || !res.returnData) throw new Error("Dashboard stats unavailable");
      setStats(res.returnData);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  return { data: { stats, loading, failed }, actions: { loadStats } };
}
