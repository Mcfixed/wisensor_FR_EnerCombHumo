import { useState } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import {
    Shield,
    ChevronDown,
    MapPin,
    RefreshCw,
    Wind,
    Activity,
    Thermometer,
    Droplets
} from 'lucide-react';

// Hooks Personalizados
import { useSmokeData } from './hooks/useSmokeData';

// Componentes Refactorizados
import { StatCard } from './components/StatCard';
import { SmokeCharts } from './components/SmokeCharts';
import { AlertPanel } from './components/AlertPanel';
import { StatusIndicator } from './components/StatusIndicator';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export const Humo = () => {
    const {
        sensors,
        selectedDevEui,
        setSelectedDevEui,
        timeRange,
        setTimeRange,
        dashboardData,
        loading,
        error,
        refresh
    } = useSmokeData();

    const [isRefreshing, setIsRefreshing] = useState(false);
    const handleRefresh = async () => {
        setIsRefreshing(true);
        await refresh();
        setIsRefreshing(false);
    };

    const TIME_RANGES = [
        { label: '5m', value: '5m' },
        { label: '30m', value: '30m' },
        { label: '1H', value: '1h' },
        { label: '6H', value: '6h' },
        { label: '12H', value: '12h' },
        { label: '24H', value: '1d' },
        { label: '7D', value: '7d' },
        { label: '14D', value: '14d' },
        { label: '30D', value: '30d' },
    ];

    const current = dashboardData?.currentValues;
    const history = dashboardData?.history || [];

    const lastTimestamp = history.length > 0 ? history[history.length - 1].time : undefined;

    if (loading && !dashboardData) {
        return (
            <div className="h-full flex flex-col items-center justify-center bg-gray-dark text-gray-400">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mb-2"></div>
                <span className="text-xs">Cargando datos del sensor...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="h-full flex items-center justify-center bg-gray-dark text-red-400 text-sm">
                <p>{error}</p>
                <button onClick={refresh} className="ml-2 underline hover:text-red-300">Reintentar</button>
            </div>
        );
    }

    if (!sensors || sensors.length === 0) {
        return (
            <div className="h-full flex items-center justify-center bg-gray-dark text-gray-500 text-sm">
                <p>No tienes sensores de calidad de aire asignados.</p>
            </div>
        );
    }


    return (
        <div className="p-2 h-full bg-gray-dark flex flex-col gap-2 overflow-hidden">

            {/* 1. HEADER: Selectores y Estado */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 bg-gray-darkL/50 p-2 rounded border border-gray-700/30">

                {/* Lado Izquierdo: Selectores */}
                <div className="flex flex-wrap items-center gap-3">

                    {/* Selector de Dispositivo */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
                            <Shield size={14} className="text-blue-400" />
                        </div>
                        <select
                            value={selectedDevEui || ''}
                            onChange={(e) => setSelectedDevEui(e.target.value)}
                            className="bg-dark-osc border border-gray-700 text-white text-xs rounded-md pl-8 pr-8 py-1.5 focus:border-blue-500 outline-none appearance-none cursor-pointer hover:border-gray-600 transition-colors w-64 shadow-sm"
                        >
                            {sensors.map((sensor) => (
                                <option key={sensor.devEui} value={sensor.devEui}>
                                    {sensor.name} {sensor.centerName ? `(${sensor.centerName})` : ''}
                                </option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 pr-2 flex items-center pointer-events-none">
                            <ChevronDown size={12} className="text-gray-400 group-hover:text-gray-300" />
                        </div>
                    </div>

                    {/* Selector de Rango de Tiempo */}
                    <div className="flex bg-dark-osc rounded-md p-0.5 border border-gray-700 shadow-sm overflow-hidden">
                        {TIME_RANGES.map((range) => (
                            <button
                                key={range.value}
                                onClick={() => setTimeRange(range.value)}
                                className={`px-2.5 py-1 text-[10px] font-medium rounded-[3px] transition-all duration-200 cursor-pointer ${timeRange === range.value
                                    ? 'bg-blue-600 text-white shadow-sm'
                                    : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/50'
                                    }`}
                            >
                                {range.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Lado Derecho: Indicadores y Acciones */}
                <div className="flex items-center gap-3 self-end sm:self-auto">

                    {/* Indicador Vivo/Muerto (Ping 5 min) */}
                    <StatusIndicator lastActivity={lastTimestamp} />

                    {/* Badge de Ubicación */}
                    {dashboardData && (
                        <div className="hidden md:flex items-center text-[10px] text-gray-400 bg-gray-800/50 px-3 py-1.5 rounded-full border border-gray-700/50">
                            <MapPin size={10} className="mr-1.5 text-gray-500" />
                            {dashboardData.deviceInfo.centerName}
                        </div>
                    )}

                    {/* Botón Refresh */}
                    <button
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        className="bg-gray-700/30 hover:bg-gray-700 text-gray-400 hover:text-white p-1.5 rounded-md transition-all disabled:opacity-50 border border-transparent hover:border-gray-600"
                        title="Actualizar datos ahora"
                    >
                        <RefreshCw size={16} className={isRefreshing ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            {/* 2. KPI CARDS: Valores Actuales */}
            {current && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 shrink-0">
                    <StatCard
                        label="PM2.5"
                        value={current.pm2p5.toFixed(0)}
                        unit="µg/m³"
                        icon={<Wind size={16} className="text-emerald-400" />}
                        colorClass="emerald"
                    />
                    <StatCard
                        label="VOC Index"
                        value={current.vocIndex.toFixed(0)}
                        unit="idx"
                        icon={<Activity size={16} className="text-purple-400" />}
                        colorClass="purple"
                    />
                    <StatCard
                        label="Temperatura"
                        value={current.temperature.toFixed(1)}
                        unit="°C"
                        icon={<Thermometer size={16} className="text-red-400" />}
                        colorClass="red"
                    />
                    <StatCard
                        label="Humedad"
                        value={current.humidity.toFixed(0)}
                        unit="%"
                        icon={<Droplets size={16} className="text-cyan-400" />}
                        colorClass="cyan"
                    />
                </div>
            )}

            {/* 3. CONTENIDO PRINCIPAL: Gráficos y Panel de Alertas */}
            <div className="flex-1 flex gap-2 min-h-0 overflow-hidden">

                {/* Componente de Gráficos (Limpio y aislado) */}
                <SmokeCharts
                    history={history}
                    timeRange={timeRange}
                />

                {/* Componente de Alertas con Tabs */}
                <AlertPanel
                    alerts={dashboardData?.alerts || []}
                />
            </div>
        </div>
    );
};