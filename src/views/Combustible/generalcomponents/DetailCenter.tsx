import { useMemo, useState } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Tooltip,
    Legend
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import {
    Zap,
    Fuel,
    AlertTriangle,
    CheckCircle,
    Activity,
    X
} from 'lucide-react';
import { UnifiedCenter } from '../types';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Tooltip,
    Legend
);

interface DetailCenterProps {
    selectedCenter: UnifiedCenter | null;
}
export const SensorType = {
    combustible: 'combustible' as const,
    energia: 'energia' as const,
};
export type SensorType = (typeof SensorType)[keyof typeof SensorType];
const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-dark-osc border border-gray-700/40 rounded-lg ${className}`}>
        {children}
    </div>
);

const CompactGauge = ({ value, max = 100, label, color = '#3B82F6' }: {
    value: number;
    max?: number;
    label: string;
    color?: string;
}) => {
    const percentage = Math.min((value / max) * 100, 100);

    return (
        <div className="flex flex-col items-center p-1">
            <div className="relative w-18 h-18">
                <svg className="w-full h-full transform -rotate-90">
                    <circle cx="36" cy="36" r="22" stroke="#374151" strokeWidth="8" fill="none" />
                    <circle
                        cx="36"
                        cy="36"
                        r="22"
                        stroke={color}
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={`${(percentage / 100) * 138.2} 138.2`}
                        strokeLinecap="round"
                    />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{Math.round(value)}</span>
                </div>
            </div>
            <span className="text-[15px] text-gray-400 mt-1 text-center font-medium">{label}</span>
        </div>
    );
};


const CompactSensorStats = ({ sensors, type }: {
    sensors: any[];
    type: 'combustible' | 'energia';
}) => {
    const isFuel = type === 'combustible';
    const Icon = isFuel ? Fuel : Zap;
    const color = isFuel ? 'text-orange-400' : 'text-yellow-400';
    const bgColor = isFuel ? 'bg-orange-500/10' : 'bg-yellow-500/10';

    const stats = useMemo(() => {
        const activeSensors = sensors.filter(s => s.status === 'active' || s.primaryValue !== null);
        const warningSensors = sensors.filter(s => s.status === 'warning');
        const dangerSensors = sensors.filter(s => s.status === 'danger');
        const totalValue = sensors.reduce((sum, sensor) => sum + (sensor.primaryValue || 0), 0);
        const avgValue = sensors.length > 0 ? totalValue / sensors.length : 0;

        return {
            total: sensors.length,
            active: activeSensors.length,
            warning: warningSensors.length,
            danger: dangerSensors.length,
            avgValue: Math.round(avgValue * 100) / 100
        };
    }, [sensors]);

    return (
        <div className="bg-gray-700/30 rounded p-2">
            <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                    <div className={`p-1 rounded ${bgColor}`}>
                        <Icon size={13} className={color} />
                    </div>
                    <span className=" font-semibold text-white">
                        {isFuel ? 'Combust.' : 'Energía'}
                    </span>
                </div>
                <span className="text-[11px] text-gray-400">{stats.total}</span>
            </div>

            <div className="flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                    <CheckCircle size={11} className="text-green-400" />
                    <span className="text-[11px] text-white font-medium">{stats.active}</span>
                </div>
                <div className="text-xs font-bold text-white">
                    {stats.avgValue}
                </div>
            </div>

            {(stats.warning > 0 || stats.danger > 0) && (
                <div className="flex gap-1.5 mt-1.5">
                    {stats.warning > 0 && (
                        <div className="flex items-center gap-1">
                            <AlertTriangle size={9} className="text-yellow-400" />
                            <span className="text-[10px] text-yellow-400 font-medium">{stats.warning}</span>
                        </div>
                    )}
                    {stats.danger > 0 && (
                        <div className="flex items-center gap-1">
                            <AlertTriangle size={9} className="text-red-400" />
                            <span className="text-[10px] text-red-400 font-medium">{stats.danger}</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
const CompactDistributionChart = ({ sensors }: { sensors: any[] }) => {
    const fuelSensors = sensors.filter(s => s.type === SensorType.combustible);
    const energySensors = sensors.filter(s => s.type !== SensorType.combustible);

    const data = {
        labels: ['Comb.', 'Energ.'],
        datasets: [
            {
                data: [fuelSensors.length, energySensors.length],
                backgroundColor: ['#F59E0B', '#EAB308'],
                borderColor: ['#D97706', '#CA8A04'],
                borderWidth: 1.5,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom' as const,
                labels: {
                    color: '#9CA3AF',
                    font: {
                        size: 9
                    },
                    boxWidth: 9
                }
            },
        },
        cutout: '68%',
    };

    return (
        <div className="h-22">
            <Doughnut data={data} options={options} />
        </div>
    );
};

const AlertsPopup = ({
    sensors,
    isOpen,
    onClose
}: {
    sensors: any[];
    isOpen: boolean;
    onClose: () => void;
}) => {
    if (!isOpen) return null;

    const criticalSensors = sensors.filter(s => s.status === 'danger' || s.status === 'warning');

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />
            <div className="relative bg-dark-osc border border-red-400/30  shadow-2xl w-full max-w-md max-h-[80vh] overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-red-400/20 bg-red-500/5">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-500/20">
                            <AlertTriangle size={20} className="text-red-400" />
                        </div>
                        <div>
                            <h3 className="font-bold text-white text-lg">Alertas Críticas</h3>
                            <p className="text-sm text-gray-400">
                                {criticalSensors.length} alerta{criticalSensors.length !== 1 ? 's' : ''} encontrada{criticalSensors.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-white"
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className="p-4 max-h-[60vh] overflow-y-auto">
                    {criticalSensors.length === 0 ? (
                        <div className="text-center py-8">
                            <CheckCircle size={48} className="text-green-400 mx-auto mb-3" />
                            <p className="text-gray-400 text-lg">No hay alertas críticas</p>
                            <p className="text-sm text-gray-500 mt-1">Todos los sensores están operando normalmente</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {criticalSensors.map(sensor => (
                                <div
                                    key={sensor.id}
                                    className={`p-4 rounded-lg border ${sensor.status === 'danger'
                                        ? 'bg-red-500/10 border-red-400/30'
                                        : 'bg-yellow-500/10 border-yellow-400/30'
                                        }`}
                                >
                                    <div className="flex items-start justify-between mb-2">
                                        <div className="flex-1">
                                            <h4 className="font-semibold text-white text-sm mb-1">
                                                {sensor.name}
                                            </h4>
                                            <p className="text-xs text-gray-400">
                                                {sensor.type === SensorType.combustible ? 'Sensor de Combustible' : 'Sensor de Energía'}
                                            </p>
                                        </div>
                                        <div className={`flex items-center gap-2 px-2 py-1 rounded text-xs font-bold ${sensor.status === 'danger'
                                            ? 'bg-red-500/20 text-red-400'
                                            : 'bg-yellow-500/20 text-yellow-400'
                                            }`}>
                                            <AlertTriangle size={12} />
                                            {sensor.status === 'danger' ? 'CRÍTICO' : 'ALERTA'}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <span className="text-gray-400">Valor actual: </span>
                                            <span className="font-bold text-white">
                                                {sensor.primaryValue} {sensor.primaryUnit}
                                            </span>
                                        </div>
                                        {sensor.lastUpdate && (
                                            <div>
                                                <span className="text-gray-400">Actualizado: </span>
                                                <span className="text-white">
                                                    {new Date(sensor.lastUpdate).toLocaleTimeString()}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="p-3 border-t border-gray-700/50 bg-gray-800/50">
                    <div className="text-xs text-gray-400 text-center">
                        Haz click fuera del modal para cerrar
                    </div>
                </div>
            </div>
        </div>
    );
};

export const DetailCenter = ({ selectedCenter }: DetailCenterProps) => {
    const [showAlerts, setShowAlerts] = useState(false);

    if (!selectedCenter) {
        return (
            <Card className="h-full flex flex-col min-h-[200px]">
                <div className="flex-1 flex items-center justify-center p-4">
                    <div className="text-center">
                        <Activity size={24} className="text-gray-400 mx-auto mb-2" />
                        <h3 className="text-sm font-semibold text-gray-400 mb-1">
                            Sin Centro Seleccionado
                        </h3>
                        <p className="text-xs text-gray-500">
                            Selecciona un centro del mapa
                        </p>
                    </div>
                </div>
            </Card>
        );
    }

    const fuelSensors = selectedCenter.sensors.filter(s => s.type === SensorType.combustible);
    const energySensors = selectedCenter.sensors.filter(s => s.type !== SensorType.combustible);

    const avgFuel = fuelSensors.length > 0
        ? fuelSensors.reduce((sum, sensor) => sum + (sensor.primaryValue || 0), 0) / fuelSensors.length
        : 0;

    const avgEnergy = energySensors.length > 0
        ? energySensors.reduce((sum, sensor) => sum + (sensor.primaryValue || 0), 0) / energySensors.length
        : 0;
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'danger': return 'text-red-400';
            case 'warning': return 'text-yellow-400';
            default: return 'text-green-400';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'danger':
            case 'warning':
                return <AlertTriangle size={13} className="inline" />;
            default:
                return <CheckCircle size={13} className="inline" />;
        }
    };

    const criticalSensors = selectedCenter.sensors.filter(s => s.status === 'danger' || s.status === 'warning');
    const hasAlerts = criticalSensors.length > 0;

    return (
        <>
            <Card className="h-full flex flex-col min-h-[200px]">
                <div className="p-3 border-b border-gray-700/40">
                    <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                            <h2 className="text-sm font-bold text-white truncate">{selectedCenter.name}</h2>
                            <p className="text-xs text-gray-400 truncate">{selectedCenter.location}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            {hasAlerts && (
                                <button
                                    onClick={() => setShowAlerts(true)}
                                    className="relative p-2 bg-red-500/20 border border-red-400/30 rounded-lg hover:bg-red-500/30 transition-colors group cursor-pointer"
                                >
                                    <AlertTriangle size={16} className="text-red-400" />
                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center font-bold">
                                        {criticalSensors.length}
                                    </span>
                                </button>
                            )}
                            <div className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs font-semibold ${getStatusColor(selectedCenter.totalStatus)}`}>
                                {getStatusIcon(selectedCenter.totalStatus)}
                                <span>
                                    {selectedCenter.sensors.length}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="flex-1 p-3">
                    <div className="h-full flex flex-col">
                        <div className="flex gap-2 mb-2 flex-1">
                            <div className="flex gap-1 flex-1">
                                {fuelSensors.length > 0 && (
                                    <CompactGauge
                                        value={avgFuel}
                                        max={100}
                                        label="Combust."
                                        color="#F59E0B"
                                    />
                                )}
                                {energySensors.length > 0 && (
                                    <CompactGauge
                                        value={avgEnergy}
                                        max={energySensors[0]?.maxValue || 100}
                                        label="Energía"
                                        color="#EAB308"
                                    />
                                )}
                            </div>
                            <div className="w-22">
                                <CompactDistributionChart sensors={selectedCenter.sensors} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <CompactSensorStats sensors={fuelSensors} type="combustible" />
                            <CompactSensorStats sensors={energySensors} type="energia" />
                        </div>
                    </div>
                </div>
            </Card>

            <AlertsPopup
                sensors={selectedCenter.sensors}
                isOpen={showAlerts}
                onClose={() => setShowAlerts(false)}
            />
        </>
    );
};