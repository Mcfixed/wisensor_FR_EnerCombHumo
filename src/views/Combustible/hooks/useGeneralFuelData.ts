import { useState, useEffect, useCallback } from 'react';
import apiClient from '../../../api/api';  // (Ajusta esta importación a tu cliente/interceptor de axios)
import { Center, Tank } from '../types';

export const useGeneralFuelData = () => {
  const [centers, setCenters] = useState<Center[]>([]);
  const [allTanks, setAllTanks] = useState<Tank[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiClient.get<Center[]>('/fuel/map_summary');
      const validCenters = response.data.filter(c => c.lat && c.lng);
      
      const tanks = validCenters.flatMap(center => center.tanks);
      
      setCenters(validCenters);
      setAllTanks(tanks);
      setError(null);
    } catch (err) {
      console.error("Error al cargar datos del mapa de combustible:", err);
      setError("No se pudieron cargar los datos.");
      setCenters([]);
      setAllTanks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { centers, allTanks, loading, error, refreshData: fetchData };
};