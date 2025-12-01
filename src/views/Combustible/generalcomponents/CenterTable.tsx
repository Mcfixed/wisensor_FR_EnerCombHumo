import { ChevronRight } from 'lucide-react';
// *** IMPORTACIONES AJUSTADAS ***
// Importamos los tipos unificados y el objeto SensorType para runtime
import { UnifiedCenter, CenterStatus, SensorType, MapViewSensor } from './types';

interface CentersTableProps {
    centers: UnifiedCenter[];
    onCenterSelect: (center: UnifiedCenter) => void;
    onNavigateToDetail: (center: UnifiedCenter) => void;
}

const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-dark-osc border border-gray-700/40 shadow-lg ${className}`}>{children}</div>
);

const getStatusColor = (status: CenterStatus) => {
    if (status === 'danger') return 'text-red-400';
    if (status === 'warning') return 'text-yellow-400';
    if (status === 'neutral') return 'text-gray-500';
    return 'text-green-400';
};

const getStatusText = (sensors: MapViewSensor[], status: CenterStatus) => {
    if (status === 'neutral' && sensors.length === 0) return 'Sin Sensores';

    if (status === 'danger') return 'Crítico';
    if (status === 'warning') return 'Alerta';

    const totalSensors = sensors.length;
    return `Normal (${totalSensors} sen.)`;
};

export const CentersTable = ({ centers, onCenterSelect, onNavigateToDetail }: CentersTableProps) => {

    return (
        <Card className="flex-shrink-0 h-full flex flex-col">
            <div className="p-4 flex-1 flex flex-col min-h-0">
                <h3 className="text-lg font-semibold text-white mb-3">Centros</h3>
                <div className="overflow-y-auto custom-scrollbar flex-1">
                    <table className="w-full text-sm text-gray-300">
                        <thead className="sticky top-0 bg-gray-800 z-10">
                            <tr className="border-b border-gray-700">
                                <th className="text-left p-2 font-semibold">Nombre</th>
                                <th className="text-left p-2 font-semibold">Estado</th>
                                <th className="text-right p-2 font-semibold">Ir</th>
                            </tr>
                        </thead>
                        <tbody>
                            {centers.map((center) => (
                                <tr
                                    key={center.id}
                                    className="border-b border-gray-700 hover:bg-gray-750 transition-colors group"
                                    onClick={() => onCenterSelect(center)}
                                >
                                    <td className="p-2">
                                        <div className="font-medium text-white group-hover:text-blue-400">{center.name}</div>
                                        <div className="text-xs text-gray-500 truncate max-w-[120px]">{center.location}</div>
                                    </td>

                                    <td className={`p-2 font-medium ${getStatusColor(center.totalStatus)}`}>
                                        <div className="text-xs">
                                            {getStatusText(center.sensors ?? [], center.totalStatus)}
                                        </div>
                                    </td>

                                    <td className="p-2 text-right">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onNavigateToDetail(center);
                                            }}
                                            className="p-1.5 hover:bg-blue-600/20 rounded-full text-gray-400 hover:text-blue-400 transition-all cursor-pointer"
                                        >
                                            <ChevronRight size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {centers.length === 0 && (
                    <div className="p-4 text-center text-gray-500">No hay centros disponibles.</div>
                )}

            </div>
        </Card>
    );
};