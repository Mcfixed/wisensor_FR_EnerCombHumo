import { useState, useEffect, useCallback } from 'react';
// CORRECCIÓN CLAVE: Usar tu cliente configurado, no axios directo.
// Ajusta la ruta (../../api/api) según dónde guardaste este archivo.
import apiClient from '../../../api/api';

// --- Interfaces (Se mantienen igual) ---

export interface SmokeObject {
    pm1p0: number;
    pm2p5: number;
    pm4p0: number;
    pm10p0: number;
    vocIndex: number;
    noxIndex: number;
    temperature: number;
    humidity: number;
    alarmStatus: boolean;
}

export interface SmokeSensorSummary {
    id: number;
    devEui: string;
    name: string;
    centerName: string;
    isOnline: boolean;
    status: 'secure' | 'warning' | 'danger' | 'neutral';
    lastSeen: string | null;
}

export interface SmokeHistoryPoint {
    time: string;
    pm1p0: number;
    pm2p5: number;
    pm4p0: number;
    pm10p0: number;
    vocIndex: number;
    temperature: number;
    humidity: number;
}

export interface SmokeAlert {
    id: string;
    timestamp: string;
    category: 'device' | 'custom';
    type: string;
    message: string;
    severity: 'low' | 'medium' | 'high';
}

export interface SmokeDashboardResponse {
    deviceInfo: {
        deviceName: string;
        devEui: string;
        centerName: string;
        centerId: number;
    };
    currentValues: SmokeObject | null;
    history: SmokeHistoryPoint[];
    alerts: SmokeAlert[];
}

export const useSmokeData = () => {
    const [sensors, setSensors] = useState<SmokeSensorSummary[]>([]);
    const [selectedDevEui, setSelectedDevEui] = useState<string | null>(null);
    // Nuevo estado para rango de tiempo
    const [timeRange, setTimeRange] = useState<string>("24h");

    const [dashboardData, setDashboardData] = useState<SmokeDashboardResponse | null>(null);
    const [loadingSummary, setLoadingSummary] = useState(true);
    const [loadingDashboard, setLoadingDashboard] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch Sensors (Igual que antes)
    const fetchSensors = useCallback(async () => {
        // ... (código existente) ...
        try {
            const response = await apiClient.get<SmokeSensorSummary[]>('/smoke/summary');
            setSensors(response.data);
            if (response.data.length > 0 && !selectedDevEui) {
                setSelectedDevEui(response.data[0].devEui);
            }
        } catch (err) { console.error(err); } finally { setLoadingSummary(false); }
    }, [selectedDevEui]);

    // Fetch Dashboard con TimeRange
    const fetchDashboard = useCallback(async () => {
        if (!selectedDevEui) return;
        try {
            setLoadingDashboard(true);
            const response = await apiClient.get<SmokeDashboardResponse>(
                `/smoke/dashboard/${selectedDevEui}`,
                {
                    params: { time_range: timeRange } // Usamos timeRange dinámico
                }
            );
            setDashboardData(response.data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Error al cargar datos');
        } finally {
            setLoadingDashboard(false);
        }
    }, [selectedDevEui, timeRange]); // Dependencia timeRange añadida

    useEffect(() => { fetchSensors(); }, [fetchSensors]);

    useEffect(() => {
        if (selectedDevEui) {
            fetchDashboard();
            const interval = setInterval(fetchDashboard, 30000); // Polling 30s
            return () => clearInterval(interval);
        }
    }, [selectedDevEui, timeRange, fetchDashboard]); // Recargar si cambia rango

    return {
        sensors,
        selectedDevEui,
        setSelectedDevEui,
        timeRange,      // Exponemos el estado
        setTimeRange,   // Exponemos el setter
        dashboardData,
        loading: loadingSummary || loadingDashboard,
        error,
        refresh: fetchDashboard
    };
};