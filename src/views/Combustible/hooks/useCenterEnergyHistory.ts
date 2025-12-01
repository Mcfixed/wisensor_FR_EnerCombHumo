// src/views/Combustible/hooks/useCenterEnergyHistory.ts (Nuevo Hook)

import { useState, useEffect } from 'react';
import apiClient from '../../../api/api'; // Asegúrate de la ruta correcta
import { EnergyHistoryPoint } from '../types';

interface EnergyHistoryResponse {
    consumptionHistory: EnergyHistoryPoint[];
}

export const useCenterEnergyHistory = (centerId: string | undefined, timeRange: string) => {
    const [historyData, setHistoryData] = useState<EnergyHistoryResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Solo ejecutar si tenemos un centerId válido
        if (!centerId) {
            setHistoryData(null);
            return;
        }

        const fetchHistory = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await apiClient.get<EnergyHistoryResponse>(
                    `/centers/center/${centerId}/energy_history`,
                    { params: { time_range: timeRange } }
                );
                setHistoryData(response.data);
            } catch (err: any) {
                console.error("❌ Error fetching energy history:", err);
                setError("Fallo al cargar el historial de energía.");
                setHistoryData(null);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
        const interval = setInterval(fetchHistory, 30000); 
        return () => clearInterval(interval);

    }, [centerId, timeRange]);

    return { historyData, loading, error };
};