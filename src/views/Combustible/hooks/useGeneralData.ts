// ./hooks/useGeneralData.ts
import { useState, useEffect } from 'react';
import { getUnifiedMapSummary } from '../services/generalService'; // Importar el nuevo servicio
import { UnifiedCenter, MapViewSensor } from '../types';

interface GeneralDataHook {
    centers: UnifiedCenter[];
    allSensors: MapViewSensor[];
    loading: boolean;
    error: string | null;
}

export const useGeneralData = (): GeneralDataHook => {
    const [centers, setCenters] = useState<UnifiedCenter[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // El tiempo de refresco puede ser configurable (ej: 30 segundos)
    const REFRESH_INTERVAL_MS = 30000; 

    useEffect(() => {
        const fetchUnifiedData = async (isBackgroundRefresh = false) => {
            try {
                if (!isBackgroundRefresh) setLoading(true);
                setError(null);
                
                // *** LLAMADA AUTENTICADA ***
                const data = await getUnifiedMapSummary();
                // **************************

                setCenters(data);
            } catch (err: any) {
                // Aquí capturamos el error 401 que el apiClient debería haber detectado
                // Si el apiClient no maneja el 401 globalmente, podrías añadir lógica aquí
                const errorMessage = err.response?.status === 401 
                                     ? "Sesión expirada o no autorizado. Por favor, inicie sesión."
                                     : "Error al cargar datos del resumen unificado.";

                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        fetchUnifiedData(false); 
        
        // Agregar refresco automático (como en useEnergyData)
        const intervalId = setInterval(() => fetchUnifiedData(true), REFRESH_INTERVAL_MS);
        
        return () => clearInterval(intervalId);
        
    }, []);
    
    // Obtener todos los sensores planos para gráficos resumen, etc.
    const allSensors: MapViewSensor[] = centers.flatMap(center => center.sensors);

    return { centers, allSensors, loading, error };
};