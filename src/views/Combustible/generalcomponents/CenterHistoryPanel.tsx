import { useState } from 'react';
import { UnifiedCenter } from '../types';
import { useCenterHistory } from '../hooks/useCenterHistory';
import { useCenterEnergyHistory } from '../hooks/useCenterEnergyHistory';
import { HistoryLineChart } from './HistoryLineChart';
import { HistoryLineChartG } from './HistoryLineChartG';

export const SensorType = {
  combustible: 'combustible' as const,
  energia: 'energia' as const,
};
export type SensorType = (typeof SensorType)[keyof typeof SensorType];

const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-dark-osc border border-gray-700/40 shadow-lg ${className}`}>
    {children}
  </div>
);

interface CenterHistoryPanelProps {
  selectedCenter: UnifiedCenter | null;
}

export const CenterHistoryPanel = ({ selectedCenter }: CenterHistoryPanelProps) => {
  const [timeRange, setTimeRange] = useState("24h");

  const centerId = selectedCenter?.id;
  const hasFuel = selectedCenter?.sensors.some(s => s.type === SensorType.combustible) ?? false;
  const hasEnergy = selectedCenter?.sensors.some(s => s.type === SensorType.energia) ?? false;

  const { historyData: fuelHistory, loading: fuelLoading, error: fuelError } = useCenterHistory(
    hasFuel ? centerId : undefined,
    timeRange
  );

  const { historyData: energyHistory, loading: energyLoading, error: energyError } = useCenterEnergyHistory(
    hasEnergy ? centerId : undefined,
    timeRange
  );

  // Procesamiento de datos
  const fuelVolumeData = fuelHistory?.volumeHistory || fuelHistory?.volumethistory || [];
  const hasFuelData = hasFuel && fuelVolumeData.length > 0;

  const energyData = energyHistory?.consumptionHistory || [];
  const hasEnergyData = hasEnergy && energyData.length > 0;

  if (!selectedCenter) {
    return (
      <Card className="flex-1 flex items-center justify-center text-gray-500 p-4">
        <p>Selecciona un centro para ver sus métricas</p>
      </Card>
    );
  }

  const isLoading = fuelLoading || energyLoading;
  const hasError = fuelError || energyError;

  return (
    <Card className="flex-1 flex flex-col overflow-hidden h-full">
      {/* Header Fijo */}
      <div className="flex-shrink-0 p-3 border-b border-gray-700 flex justify-between items-center bg-gray-dark">
        <div>
          <h3 className="text-sm font-bold text-white">{selectedCenter.name}</h3>
          <p className="text-xs text-gray-400">Histórico de sensores</p>
        </div>

        <div className="flex bg-dark-osc rounded p-0.5">
          {['24h', '7d', '30d'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-2 py-1 text-xs rounded transition-colors cursor-pointer ${timeRange === range
                ? 'bg-blue-600 text-white font-medium shadow-sm'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800'
                }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Contenido Flexible: Se adapta a la altura disponible */}
      <div className="flex-1 flex flex-col p-2 gap-2 overflow-hidden bg-dark-osc min-h-0">

        {isLoading && (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm animate-pulse">
            Cargando datos históricos...
          </div>
        )}

        {!isLoading && hasError && (
          <div className="flex-1 flex flex-col items-center justify-center text-red-400 text-sm">
            <div>Error al cargar datos</div>
            <div className="text-xs mt-1">{fuelError || energyError}</div>
          </div>
        )}

        {!isLoading && !hasError && (
          <>
            {/* Sección Energía: Ocupa el 50% si hay combustible, o 100% si no */}
            {hasEnergyData && (
              <div className="flex-1 min-h-0 w-full bg-dark-osc rounded p-2 border border-gray-700/30 flex flex-col">
                <div className="flex-1 min-h-0 relative">
                  <HistoryLineChartG
                    title="Consumo (kWh)"
                    data={energyData}
                    unit="kWh"
                    colorScheme="orange"
                  />
                </div>
              </div>
            )}

            {/* Sección Combustible: Ocupa el 50% si hay energía, o 100% si no */}
            {hasFuelData && (
              <div className="flex-1 min-h-0 w-full bg-dark-osc rounded p-2 flex flex-col">
                <div className="flex-1 min-h-0 relative">
                  <HistoryLineChart
                    title="Volumen por Tanque (Litros)"
                    data={fuelVolumeData}
                    unit=" L"
                    colorScheme="blue"
                  />
                </div>
              </div>
            )}

            {/* Estados vacíos */}
            {hasFuel && !hasFuelData && !isLoading && (
              <div className="h-12 flex items-center justify-center text-yellow-500 text-xs border border-yellow-900/30 rounded bg-yellow-900/10">
                ⚠️ Sensores de combustible sin histórico
              </div>
            )}

            {hasEnergy && !hasEnergyData && !isLoading && (
              <div className="h-12 flex items-center justify-center text-yellow-500 text-xs border border-yellow-900/30 rounded bg-yellow-900/10">
                ⚠️ Sensores de energía sin histórico
              </div>
            )}

            {!hasEnergyData && !hasFuelData && !isLoading && !hasError && (
              <div className="flex-1 flex items-center justify-center text-gray-500 text-sm italic">
                No hay datos históricos disponibles para visualizar en este rango.
              </div>
            )}
          </>
        )}
      </div>
    </Card>
  );
};