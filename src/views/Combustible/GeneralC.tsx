import { useState, useEffect, useMemo, useRef } from 'react';
import {
    Chart as ChartJS, CategoryScale, LinearScale, BarElement,
    PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler
} from 'chart.js';
// CAMBIO 1: Importamos Tooltip y lo renombramos para no chocar con el de ChartJS
import { MapContainer, TileLayer, Marker, Popup, Tooltip as LeafletTooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Componentes propios (Asumo que estas rutas existen en tu proyecto)
import { UnifiedSummaryChart } from './generalcomponents/UnifiedSummaryChart';
import { CentersTable } from './generalcomponents/CenterTable';
import { CenterHistoryPanel } from './generalcomponents/CenterHistoryPanel';
import { useGeneralData } from './hooks/useGeneralData';
import { UnifiedCenter, MapViewSensor } from './types';
import { DetailCenter } from './generalcomponents/DetailCenter';

// Definición de Tipos
export const SensorType = {
    combustible: 'combustible' as const,
    energia: 'energia' as const,
};
export type SensorType = (typeof SensorType)[keyof typeof SensorType];

// Registro de ChartJS
ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title, Tooltip, Legend, ArcElement, Filler);

// --- COMPONENTES AUXILIARES ---

const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-dark-osc ${className}`}>{children}</div>
);

// Componente para la Mini Tarjeta del Sensor (COMPACTO)
const SensorCard = ({ sensor, type, onClick }: { sensor: any, type: 'combustible' | 'energia', onClick: () => void }) => {
    const isFuel = type === 'combustible';
    const isActive = sensor.status === 'active' || sensor.primaryValue !== null;
    const statusColor = isActive ? 'bg-green-500' : 'bg-red-500';

    return (
        <div
            onClick={onClick}
            className="w-full bg-dark-osc rounded p-1 border border-slate-700/50 hover:border-slate-500 transition-all flex items-center justify-between group cursor-pointer hover:bg-slate-800/50 min-h-[32px]"
        >
            {/* Lado izquierdo: Info del sensor */}
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
                {/* Estado e icono */}
                <div className="flex items-center gap-1">
                    <div className={`w-2 h-2 rounded-full ${statusColor} animate-pulse`}></div>
                    <div className={`p-0.5 rounded ${isFuel ? 'bg-orange-500/10 text-orange-500' : 'bg-yellow-400/10 text-yellow-400'}`}>
                        {isFuel ? (
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                        ) : (
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        )}
                    </div>
                </div>

                {/* Nombre y valor */}
                <div className="min-w-0 flex-1">
                    <p className="text-[11px] text-slate-300 truncate font-medium" title={sensor.name}>
                        {sensor.name}
                    </p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-[12px] font-bold text-white">
                            {sensor.primaryValue || '--'}
                        </span>
                        <span className="text-[10px] text-slate-400">
                            {sensor.primaryUnit}
                        </span>
                    </div>
                </div>
            </div>

            {/* Lado derecho: Barra y acción */}
            <div className="flex items-center gap-2">
                {/* Barra de progreso */}
                <div className="w-12 bg-slate-700 h-1.5 rounded-full overflow-hidden">
                    <div
                        className={`h-full rounded-full ${isFuel ? 'bg-orange-500' : 'bg-yellow-400'} ${!isActive ? 'opacity-50' : ''}`}
                        style={{ width: isActive ? '60%' : '0%' }}
                    ></div>
                </div>

                {/* Botón ver */}
                <span className="opacity-0 group-hover:opacity-100 text-[10px] text-blue-400 font-semibold transition-opacity whitespace-nowrap">
                    VER
                </span>
            </div>
        </div>
    );
};

// Componente para Columna de Tipo de Sensor (OPTIMIZADO)
const SensorTypeColumn = ({
    type,
    sensors,
    onSensorClick
}: {
    type: 'combustible' | 'energia';
    sensors: any[];
    onSensorClick: (type: SensorType, detailId: string) => void;
}) => {
    const isFuel = type === 'combustible';
    const title = isFuel ? 'Combustible' : 'Energía';
    const iconColor = isFuel ? 'text-orange-400' : 'text-yellow-400';
    const borderColor = isFuel ? 'border-orange-400/20' : 'border-yellow-400/20';

    return (
        <div className={`flex-1 min-w-[160px] border border-gray-700/40 rounded-lg bg-gray-dark`}>
            {/* Header de la columna COMPACTO */}
            <div className="p-2 border-b border-slate-700/50 bg-gray-dark">
                <h4 className={`flex items-center gap-2 font-semibold text-[12px] ${iconColor} uppercase tracking-wide`}>
                    {isFuel ? (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                        </svg>
                    ) : (
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    )}
                    {title} <span className="text-slate-300">({sensors.length})</span>
                </h4>
            </div>

            {/* Lista de sensores COMPACTA */}
            <div className="p-1.5 space-y-1 max-h-[200px] overflow-y-auto custom-scrollbar">
                {sensors.map(sensor => (
                    <SensorCard
                        key={sensor.id}
                        sensor={sensor}
                        type={type}
                        onClick={() => onSensorClick(sensor.type, sensor.detailId)}
                    />
                ))}
                {sensors.length === 0 && (
                    <div className="text-center text-[11px] text-slate-500 py-4 italic">
                        No hay sensores
                    </div>
                )}
            </div>
        </div>
    );
};

// Componente para los botones de centros en el mapa
const MapCenterButtons = ({
    centers,
    selectedCenter,
    onCenterSelect
}: {
    centers: UnifiedCenter[];
    selectedCenter: UnifiedCenter | null;
    onCenterSelect: (center: UnifiedCenter) => void;
}) => {
    return (
        <div className="absolute left-0 top-20 bottom-49 w-48 z-[1000] flex flex-col">
            <Card className="flex-1 overflow-hidden bg-dark-osc/0">
                <div className="p-2">
                    <h3 className="text-xs font-semibold text-white uppercase tracking-wide">
                        Centros ({centers.length})
                    </h3>
                </div>
                <div className="p-1 space-y-1 overflow-y-auto max-h-full custom-scrollbar">
                    {centers.map(center => {
                        const isSelected = selectedCenter?.id === center.id;
                        const statusColor =
                            center.totalStatus === 'danger' ? 'bg-red-500' :
                                center.totalStatus === 'warning' ? 'bg-yellow-500' :
                                    'bg-green-500';

                        return (
                            <button
                                key={center.id}
                                onClick={() => onCenterSelect(center)}
                                className={`w-full text-left p-2 rounded border transition-all duration-200 cursor-pointer ${isSelected
                                    ? 'bg-blue-600/50 border-blue-500/50 shadow-lg shadow-blue-500/10'
                                    : 'bg-gray-light border-gray-600/30 hover:bg-gray-700/50 hover:border-gray-500/50'
                                    }`}
                            >
                                <div className="flex items-center gap-2">
                                    <div className={`w-2 h-2 rounded-full ${statusColor} animate-pulse`}></div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-medium text-white truncate">
                                            {center.name}
                                        </p>

                                    </div>
                                    <div className="text-[10px] text-gray-400 bg-gray-700/50 px-1.5 py-0.5 rounded">
                                        {center.sensors.length}
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </Card>
        </div>
    );
};

const CustomScrollbarStyles = () => (
    <style>{`
    /* Scrollbar Global */
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: rgba(31, 41, 55, 0.5); border-radius: 2px; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(75, 85, 99, 0.8); border-radius: 2px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(107, 114, 128, 0.8); }
    .leaflet-container { background: #1f2937; }
     
    /* OVERRIDE LEAFLET POPUP PARA DARK MODE */
    .leaflet-popup-content-wrapper, .leaflet-popup-tip {
        background: #0f172a !important;
        color: white !important;
        padding: 0 !important;
        border: 1px solid #334155;
        overflow: hidden;
    }
    .leaflet-popup-content {
        margin: 0 !important;
        width: auto !important;
    }
    .leaflet-popup-close-button {
        color: #94a3b8 !important;
    }

    /* CAMBIO 2: ESTILOS PARA LA ETIQUETA AL LADO DEL MARCADOR */
    .custom-tooltip-label {
        background-color: rgba(15, 23, 42, 0.85) !important; /* Dark slate fondo */
        border: 1px solid rgba(71, 85, 105, 0.5) !important; /* Borde sutil */
        color: #f1f5f9 !important; /* Texto blanco */
        font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        font-size: 11px;
        font-weight: 600;
        padding: 2px 8px;
        border-radius: 4px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    }
    /* Quitar la flechita por defecto del tooltip si se desea un look más limpio */
    .custom-tooltip-label::before {
        display: none;
    }
     
    /* DEFINICIÓN DE ANIMACIONES */
    @keyframes pulse-warning {
        0%, 100% { transform: scale(1); box-shadow: 0 0 0 rgba(245, 158, 11, 0.5); }
        50% { transform: scale(1.15); box-shadow: 0 0 10px rgba(245, 158, 11, 0.8); }
    }
    @keyframes pulse-danger {
        0%, 100% { transform: scale(1); box-shadow: 0 0 0 rgba(239, 68, 68, 0.5); }
        50% { transform: scale(1.2); box-shadow: 0 0 15px rgba(239, 68, 68, 1); }
    }
     
    .marker-warning-pulse { animation: pulse-warning 2s infinite; }
    .marker-danger-pulse { animation: pulse-danger 1.5s infinite; }
    .custom-marker { transition: transform 0.3s ease; }
  `}</style>
);

const createCustomIcon = (status: string) => {
    let color = '#10b981';
    let className = 'custom-marker svg-marker';

    if (status === 'warning') {
        color = '#f59e0b';
        className += ' marker-warning';
    }
    if (status === 'danger') {
        color = '#ef4444';
        className += ' marker-danger';
    }
    if (status === 'neutral') color = '#6b7280';

    return L.divIcon({
        html: `
            <div class="svg-pulse-container">
                <svg width="30" height="30" viewBox="0 0 30 30">
                    <circle cx="15" cy="15" r="12" fill="${color}" opacity="0.3" class="pulse-circle"/>
                    <circle cx="15" cy="15" r="8" fill="${color}" stroke="white" stroke-width="2"/>
                    <circle cx="15" cy="15" r="2" fill="white"/>
                </svg>
            </div>
        `,
        className: className,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
        popupAnchor: [0, -15]
    });
};

interface GeneralCProps {
    onNavigateToDetail: (type: SensorType, detailId: string) => void;
}

// --- COMPONENTE PRINCIPAL ---

export const GeneralC = ({ onNavigateToDetail }: GeneralCProps) => {
    const { centers, allSensors, loading, error } = useGeneralData();
    const [selectedCenter, setSelectedCenter] = useState<UnifiedCenter | null>(null);
    const markerRefs = useRef<{ [key: string]: any }>({});
    const mapRef = useRef<any>(null);
    const popupTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (centers.length > 0 && !selectedCenter) {
            setSelectedCenter(centers[0]);
        }
    }, [centers, selectedCenter]);

    const mapCenter = useMemo((): [number, number] => {
        if (selectedCenter && selectedCenter.lat && selectedCenter.lng) return [selectedCenter.lat, selectedCenter.lng];
        if (centers.length > 0 && centers[0].lat && centers[0].lng) return [centers[0].lat, centers[0].lng];
        return [-41.46, -72.94];
    }, [selectedCenter, centers]);

    // Función para manejar la selección de centro
    const handleCenterSelect = (center: UnifiedCenter) => {
        setSelectedCenter(center);

        // Mover el mapa al centro seleccionado
        if (mapRef.current && center.lat && center.lng) {
            const map = mapRef.current;
            map.setView([center.lat, center.lng], 14, {
                animate: true,
                duration: 1
            });
        }

        // Limpiar timeout anterior si existe
        if (popupTimeoutRef.current) {
            clearTimeout(popupTimeoutRef.current);
        }

        // Abrir el popup después de un pequeño delay para asegurar que el marcador esté listo
        popupTimeoutRef.current = setTimeout(() => {
            if (markerRefs.current[center.id]) {
                const marker = markerRefs.current[center.id];
                marker.openPopup();
            }
        }, 100);
    };

    // Cleanup del timeout
    useEffect(() => {
        return () => {
            if (popupTimeoutRef.current) {
                clearTimeout(popupTimeoutRef.current);
            }
        };
    }, []);

    // Función para asignar referencia al marcador
    const assignMarkerRef = (centerId: string, marker: any) => {
        markerRefs.current[centerId] = marker;
    };


    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center bg-gray-dark text-gray-400">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mb-2"></div>
                <span className="text-xs">Cargando datos...</span>
            </div>
        );
    }
    

    if (error) return <div className="flex items-center justify-center h-screen text-red-400">Error: {error}</div>;



    return (
        <main className="flex-1 h-screen overflow-hidden bg-dark-osc p-1">
            <CustomScrollbarStyles />
            <div className="flex h-full gap-1">
                {/* Columna Izquierda: Mapa y Gráfico Resumen */}
                <div className="w-3/4 h-full relative flex flex-col">
                    <div className="flex-1 relative h-full">
                        <Card className="h-full overflow-hidden">
                            {/* Botones de centros dentro del mapa */}
                            <MapCenterButtons
                                centers={centers}
                                selectedCenter={selectedCenter}
                                onCenterSelect={handleCenterSelect}
                            />

                            <MapContainer
                                ref={mapRef}
                                key={mapCenter.join(',')}
                                center={mapCenter}
                                zoom={selectedCenter ? 14 : 10}
                                style={{ height: '100%', width: '100%' }}
                            >
                                <TileLayer
                                    url="http://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
                                    maxZoom={20}
                                    subdomains={['mt0', 'mt1', 'mt2', 'mt3']}
                                    attribution='&copy; Google Satellite'
                                />

                                {centers.map(center => {
                                    const fuelSensors = center.sensors.filter(s => s.type === SensorType.combustible);
                                    const energySensors = center.sensors.filter(s => s.type !== SensorType.combustible);

                                    return (
                                        <Marker
                                            key={center.id}
                                            position={[center.lat!, center.lng!]}
                                            icon={createCustomIcon(center.totalStatus)}
                                            ref={(marker) => {
                                                if (marker) {
                                                    assignMarkerRef(center.id, marker);
                                                }
                                            }}
                                            eventHandlers={{
                                                click: () => {
                                                    setSelectedCenter(center);
                                                    // Abrir popup inmediatamente cuando se hace click en el marcador
                                                    if (markerRefs.current[center.id]) {
                                                        markerRefs.current[center.id].openPopup();
                                                    }
                                                }
                                            }}
                                        >
                                            {/* CAMBIO 3: AQUI AGREGAMOS LA ETIQUETA AL LADO DEL MARCADOR */}
                                            <LeafletTooltip
                                                direction="right"
                                                offset={[15, 0]} // Ajuste para separarlo del icono (15px a la derecha)
                                                opacity={1}
                                                permanent // Esto hace que esté siempre visible sin pasar el mouse
                                                className="custom-tooltip-label" // Clase definida arriba en los estilos
                                            >
                                                {center.name}
                                            </LeafletTooltip>

                                            <Popup className="custom-popup" maxWidth={500} minWidth={400}>
                                                <div className="bg-[#0f172a] text-slate-100 rounded-lg overflow-hidden font-sans w-full">

                                                    {/* HEADER DEL POPUP - Ligeramente más grande */}
                                                    <div className="p-3 bg-dark-osc border-b border-slate-700 flex justify-between items-center">
                                                        <div className="flex gap-3 items-center">
                                                            <div className="bg-blue-600 p-2 rounded-lg h-10 w-10 flex items-center justify-center shadow-lg shadow-blue-900/20">
                                                                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                                </svg>
                                                            </div>
                                                            <div>
                                                                <h3 className="font-bold text-sm text-white">{center.name}</h3>
                                                                <p className="text-[11px] text-slate-400">{center.location}</p>
                                                            </div>
                                                        </div>
                                                        <div className="bg-slate-700/50 border border-slate-600 text-slate-300 px-2 py-1 rounded text-[11px] font-bold tracking-wide">
                                                            TOTAL: {center.sensors.length}
                                                        </div>
                                                    </div>

                                                    {/* BODY CON COLUMNAS - Más espacio entre columnas */}
                                                    <div className="p-3 bg-dark-osc">
                                                        <div className="flex gap-4 justify-between">

                                                            {/* Columna Combustible */}
                                                            <SensorTypeColumn
                                                                type="combustible"
                                                                sensors={fuelSensors}
                                                                onSensorClick={onNavigateToDetail}
                                                            />

                                                            {/* Columna Energía */}
                                                            <SensorTypeColumn
                                                                type="energia"
                                                                sensors={energySensors}
                                                                onSensorClick={onNavigateToDetail}
                                                            />

                                                        </div>

                                                        {/* Estado vacío */}
                                                        {center.sensors.length === 0 && (
                                                            <div className="text-center text-[12px] text-slate-500 py-4 italic">
                                                                No hay dispositivos conectados
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </Popup>
                                        </Marker>
                                    );
                                })}
                            </MapContainer>
                        </Card>

                        {/* Panel Inferior Flotante (Gráfico) */}
                        <div className="absolute bottom-0 left-0 right-0 h-48 z-[1000] transition-opacity">
                            <Card className="h-full shadow-2xl bg-dark-osc/80 backdrop-blur-md">
                                <div className="p-3 h-full flex flex-col">
                                    <h4 className="text-xs font-semibold text-gray-400 mb-2 px-2">Resumen Niveles y Consumos</h4>
                                    <div className="flex-1 min-h-0">
                                        <UnifiedSummaryChart sensors={allSensors} />
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </div>

                {/* Columna Derecha: Tabla y Panel Historial */}
                <div className="w-1/4 flex flex-col overflow-hidden border-l border-gray-700/30">
                    <div className="flex-1 flex flex-col space-y-1 p-1">
                        <div className="h-1/3 flex flex-col min-h-[200px]">
                            <DetailCenter selectedCenter={selectedCenter} />
                        </div>
                        <div className="flex-1 flex flex-col min-h-0">
                            <CenterHistoryPanel selectedCenter={selectedCenter} />
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
};