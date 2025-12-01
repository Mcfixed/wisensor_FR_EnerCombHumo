import apiClient from '../../../api/api';
import { UnifiedCenter } from '../types';

/**
 * Obtiene el resumen unificado de centros (Combustible y Energía) para la vista del mapa.
 * Usa apiClient, que debe manejar la inyección del token JWT.
 */
export const getUnifiedMapSummary = async (): Promise<UnifiedCenter[]> => {
  // Ajusta la ruta para que coincida con la configuración final de FastAPI en main.py
  // Asumo que la ruta final es /api/centers/general_map_summary
  const response = await apiClient.get<UnifiedCenter[]>(
    '/centers/general_map_summary'
  );
  return response.data;
};