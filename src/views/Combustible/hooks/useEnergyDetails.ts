// ./hooks/useEnergyDetails.ts
import { useState, useEffect } from 'react';
// Asegúrate de que la ruta al api sea la correcta según tu estructura de carpetas
import apiClient from '../../../api/api'; 
import { DeviceDetailsResponse } from '../types'; 

interface EnergyDetailsHook {
    detailsData: DeviceDetailsResponse | null;
    loading: boolean;
    error: string | null;
    fetchDetails: (devEui: string) => void;
}

export const useEnergyDetails = (initialDevEui: string | null): EnergyDetailsHook => {
    const [detailsData, setDetailsData] = useState<DeviceDetailsResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchDetails = async (devEui: string) => {
        if (!devEui) return;
        
        setLoading(true);
        setError(null);
        setDetailsData(null);

        try {
            const response = await apiClient.get<DeviceDetailsResponse>(`/energy/details/${devEui}`);
            setDetailsData(response.data);

        } catch (err: any) {
            console.error("Error fetching details:", err);
            const errorMessage = err.response?.data?.detail || err.message || "Error desconocido al cargar detalles de energía.";
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (initialDevEui) {
            fetchDetails(initialDevEui);
        }
    }, [initialDevEui]);

    return { detailsData, loading, error, fetchDetails };
};