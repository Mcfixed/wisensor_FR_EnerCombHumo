import { useState, useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { DetalleE } from "./DetalleE";
import { EnergyHeader } from "./energiacomponents/EnergyHeader";
import { SummaryView } from "./energiacomponents/SummayView";
import { useEnergyData } from "./hooks/useEnergyData";
interface EnergyLiveDetailProps {
  devEui: string;
  onBack: () => void;
}

export const EnergyLiveDetail = ({ devEui, onBack }: EnergyLiveDetailProps) => {
  const [timeRange, setTimeRange] = useState("1d");
  const [showSensitive, setShowSensitive] = useState(false);

  const [showBilling, setShowBilling] = useState(false);

  const { devices, loading, error } = useEnergyData(timeRange);

  const selectedDevice = useMemo(() => {
    return devices.find(d => d.deviceInfo.devEui === devEui);
  }, [devices, devEui]);

  if (loading) return <div className="flex items-center justify-center h-screen text-white animate-pulse">Cargando telemetría...</div>;
  if (error) return <div className="flex items-center justify-center h-screen text-red-400">{error}</div>;
  if (!selectedDevice) return <div className="flex items-center justify-center h-screen text-gray-500">Dispositivo no encontrado en el flujo de datos live. <div className="w-16 bg-dark-osc border border-gray-700/40 shadow-lg flex items-center justify-center rounded-l cursor-pointer hover:bg-gray-700 transition-colors" onClick={onBack}>
    <ArrowLeft className="text-gray-400" />
  </div></div>;

  if (showBilling) {
    return <DetalleE initialDevEui={devEui} onBack={() => setShowBilling(false)} />;
  }

  return (
    <main className="flex-1 h-screen overflow-hidden p-2 bg-gray-dark flex flex-col gap-2">

      {/* HEADER PERSONALIZADO PARA NAVEGACIÓN */}
      <div className="flex-shrink-0 h-16 flex gap-2">
        {/* Botón Volver al Mapa */}
        <div className="w-16 bg-dark-osc border border-gray-700/40 shadow-lg flex items-center justify-center rounded-l cursor-pointer hover:bg-gray-700 transition-colors" onClick={onBack}>
          <ArrowLeft className="text-gray-400" />
        </div>

        <div className="flex-1">
          <EnergyHeader
            devices={[selectedDevice]}
            showSensitive={showSensitive}
            onToggleSensitive={() => setShowSensitive(!showSensitive)}
            timeRange={timeRange}
            onTimeRangeChange={setTimeRange}
          />
        </div>
      </div>

      {/* CUERPO: SummaryView (Gráficos Pro) */}
      <div className="flex-1 overflow-hidden relative flex flex-col">
        <div className="flex-1 min-h-0">
          {/* Pasamos index 0 porque es un array de 1 elemento visualmente */}
          <SummaryView
            device={selectedDevice}
            index={0}
            currentTimeRange={timeRange}
            // Aquí interceptamos el "Ver Detalles" del SummaryView para ir a Facturación
            onViewDetails={() => setShowBilling(true)}
          />
        </div>
      </div>
    </main>
  );
};