import { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Activity, Droplet, Gauge } from 'lucide-react';
import { useGeneralFuelData } from './hooks/useGeneralFuelData';
import { useCenterHistory } from './hooks/useCenterHistory';
import { HistoryLineChart } from './generalcomponents/HistoryLineChart';
import { TankWidget } from './generalcomponents/TankWidget';
import { StatusIndicator } from '../../components/general/StatusIndicator';

const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-dark-osc border border-gray-700/40 shadow-lg ${className}`}>
        {children}
    </div>
);

interface DetalleCProps {
    initialCenterId: string | null;
    onBack: () => void;
}

export const DetalleC = ({ initialCenterId, onBack }: DetalleCProps) => {
    const { centers } = useGeneralFuelData();

    const [selectedCenterId, setSelectedCenterId] = useState<string>(initialCenterId || '');
    const [timeRange, setTimeRange] = useState<string>("24h");
    const { historyData, loading: historyLoading } = useCenterHistory(selectedCenterId, timeRange);
    const lastTimestamp = historyData?.length > 0 ? historyData[historyData.length - 1].time : undefined;
    console.log(lastTimestamp);
    useEffect(() => {
        if (initialCenterId) setSelectedCenterId(initialCenterId);
    }, [initialCenterId]);

    const currentCenter = useMemo(() =>
        centers.find(c => c.id === selectedCenterId),
        [centers, selectedCenterId]);


    return (
        <main className="flex-1 h-screen overflow-hidden bg-gray-dark flex flex-col p-2 gap-2">

            {/* HEADER: Controles y Navegación */}
            <div className="flex-shrink-0 h-16 bg-dark-osc border border-gray-700/40 px-4 flex items-center justify-between shadow-md">
                <div className="flex items-center gap-4">
                    <button
                        onClick={onBack}
                        className="p-2 hover:bg-gray-700 rounded-full text-gray-400 hover:text-white transition-colors"
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <div className="flex flex-col">
                        <label className="text-xs text-gray-400">Centro Seleccionado</label>
                        <select
                            value={selectedCenterId}
                            onChange={(e) => setSelectedCenterId(e.target.value)}
                            className="bg-transparent text-white font-bold text-lg border-none focus:ring-0 p-0 cursor-pointer hover:text-blue-400"
                        >
                            <option value="" disabled>Seleccione un centro</option>
                            {centers.map(c => (
                                <option key={c.id} value={c.id} className="bg-gray-800 text-white">
                                    {c.name}
                                </option>
                            ))}
                        </select>
                    </div>

                </div>
                <div className='flex flex-col'><StatusIndicator lastActivity={lastTimestamp} /></div>
                <div className="flex items-center gap-4">
                    {/* Estado de carga discreto */}
                    {historyLoading && <span className="text-xs text-blue-400 animate-pulse">Actualizando datos...</span>}

                    {/* Selector de Tiempo */}
                    <div className="flex bg-gray-800 p-1 rounded-lg border border-gray-700/40">
                        {['24h', '7d', '30d'].map(range => (
                            <button
                                key={range}
                                onClick={() => setTimeRange(range)}
                                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${timeRange === range
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-gray-400 hover:text-gray-200'
                                    }`}
                            >
                                {range}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* BODY: Contenido Principal */}
            <div className="flex-1 flex gap-2 overflow-hidden">

                {/* COLUMNA IZQUIERDA: Info Actual y Widgets */}
                <div className="w-1/5 flex flex-col gap-2">
                    {/* Tarjeta de Resumen de Tanques */}
                    <Card className="flex-1 p-4 flex flex-col overflow-hidden">
                        <h3 className="text-md font-semibold text-white mb-4 flex items-center gap-2">
                            <Activity size={18} className="text-blue-400" />
                            Estado Actual
                        </h3>

                        <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                            {currentCenter ? (
                                currentCenter.tanks.map(tank => (
                                    <div key={tank.id} className="bg-gray-dark p-3 border border-gray-700/40">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-sm font-medium text-gray-200 truncate w-24" title={tank.name}>
                                                {tank.name}
                                            </span>
                                            <span className={`text-xs px-1.5 py-0.5 rounded ${tank.status === 'critical' ? 'bg-red-900/50 text-red-300' :
                                                tank.status === 'warning' ? 'bg-yellow-900/50 text-yellow-300' :
                                                    'bg-green-900/50 text-green-300'
                                                }`}>
                                                {tank.status}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <TankWidget tank={tank} />
                                            <div className="flex flex-col text-xs text-gray-400 space-y-1">
                                                <span>Cap: {(tank.capacity / 1000).toFixed(1)}k L</span>
                                                <span className="text-white font-bold">{tank.currentLevel.toLocaleString()} L</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center text-gray-500 mt-10">Seleccione un centro</div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* COLUMNA DERECHA: Gráficos Grandes (Grid 3 filas) */}
                <div className="flex-1 flex flex-col gap-2 min-h-0">

                    {/* 1. GRÁFICO DE VOLUMEN */}
                    <Card className="flex-1 min-h-0 p-3 flex flex-col bg-dark-osc backdrop-blur-sm relative group">
                        {/* Icono de fondo decorativo */}
                        <Droplet className="absolute right-4 top-4 text-blue-500/10 w-24 h-24 pointer-events-none group-hover:text-blue-500/20 transition-all" />

                        <div className="flex-1 min-h-0 relative z-10">
                            <HistoryLineChart
                                title="Volumen Total (Litros)"
                                data={historyData?.volumeHistory || []}
                                unit=" Litros"
                                colorScheme="blue"
                            />
                        </div>
                    </Card>

                    {/* 2. GRÁFICO DE PRESIÓN */}
                    <Card className="flex-1 min-h-0 p-3 flex flex-col backdrop-blur-sm relative group">
                        <Gauge className="absolute right-4 top-4 text-green-500/10 w-24 h-24 pointer-events-none group-hover:text-green-500/20 transition-all" />

                        <div className="flex-1 min-h-0 relative z-10">
                            <HistoryLineChart
                                title="Presión de Sensores (Bar)"
                                data={historyData?.pressureHistory || []}
                                unit=" Bar"
                                colorScheme="green"
                            />
                        </div>
                    </Card>
                    {/* 3. GRÁFICO DE PORCENTAJE */}
                    <Card className="flex-1 min-h-0 p-3 flex flex-col  backdrop-blur-sm relative group">
                        <Activity className="absolute right-4 top-4 text-orange-500/10 w-24 h-24 pointer-events-none group-hover:text-orange-500/20 transition-all" />

                        <div className="flex-1 min-h-0 relative z-10">
                            <HistoryLineChart
                                title="Nivel Porcentual (%)"
                                data={historyData?.percentageHistory || []}
                                unit=" %"
                                colorScheme="orange"
                            />
                        </div>
                    </Card>

                </div>

            </div>
        </main>
    );
};