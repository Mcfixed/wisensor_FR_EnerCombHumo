import { useState, useEffect, useCallback } from 'react';
import apiClient from '../../../api/api';// Ajusta tu import de axios
import { CenterHistoryData } from '../types';

export const useCenterHistory = (centerId: string | undefined, timeRange: string) => {
  const [historyData, setHistoryData] = useState<CenterHistoryData | null>(null);
  const [loading, setLoading] = useState(false);
  
  const fetchHistory = useCallback(async () => {
    if (!centerId) return;
    
    setLoading(true);
    try {
      const response = await apiClient.get<CenterHistoryData>(`/fuel/center/${centerId}/history`, {
        params: { time_range: timeRange }
      });
      setHistoryData(response.data);
    } catch (error) {
      console.error("Error fetching history:", error);
      setHistoryData(null);
    } finally {
      setLoading(false);
    }
  }, [centerId, timeRange]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return { historyData, loading };
};