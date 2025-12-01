import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Zap, DollarSign, TrendingUp } from 'lucide-react';
import { useEnergyDetails } from './hooks/useEnergyDetails'; 
import { DailyConsumptionChart } from './generalcomponents/DailyConsumptionChart'; 
import { MonthlyConsumptionChart } from './generalcomponents/MonthlyConsumptionChart'; 
import { DeviceInfo } from './types'; 

const Card = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
    <div className={`bg-dark-osc border border-gray-700/40 shadow-lg rounded-lg ${className}`}>
        {children}
    </div>
);

interface DetalleEProps {
    initialDevEui: string | null;
    onBack: () => void;
}

export const DetalleE = ({ initialDevEui, onBack }: DetalleEProps) => {
    
    // 1. Estado local para el EUI
    const [selectedDevEui, setSelectedDevEui] = useState<string>(initialDevEui || '');
    const { 
        detailsData, 
        loading: detailsLoading, 
        error: detailsError, 
        fetchDetails 
    } = useEnergyDetails(selectedDevEui); 

    const deviceInfo: DeviceInfo | undefined = detailsData?.deviceInfo;
    useEffect(() => {
        if (initialDevEui) {
            setSelectedDevEui(initialDevEui);
        }
    }, [initialDevEui]);

    // --- Renderizado ---

    if (detailsLoading && !detailsData) {
        return <div className="flex items-center justify-center h-screen text-white">Cargando detalles de Energía...</div>;
    }
    if (detailsError) {
        return <div className="flex items-center justify-center h-screen text-red-400">Error al cargar datos de energía: {detailsError}</div>;
    }
    if (!detailsData) {
        return <div className="flex items-center justify-center h-screen text-gray-500">Dispositivo no encontrado.</div>;
    }

    const pricePerKwh = detailsData.price_kwh || 0;
    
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
                        <label className="text-xs text-gray-400">Dispositivo de Energía</label>
                        <span className="text-white font-bold text-lg">
                            {deviceInfo?.deviceName || "Dispositivo Desconocido"}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {detailsLoading && <span className="text-xs text-blue-400 animate-pulse">Actualizando datos...</span>}
                    <span className="text-sm text-gray-400">EUI: {selectedDevEui}</span>
                </div>
            </div>

            {/* BODY: Contenido Principal */}
            <div className="flex-1 flex gap-2 overflow-hidden">
                
                {/* COLUMNA IZQUIERDA: Tarjetas de Resumen */}
                <div className="w-1/4 flex flex-col gap-2">
                    
                    {/* Tarjeta 1: Consumo Total (30 días) */}
                    <Card className="p-4">
                        <Zap size={24} className="text-orange-500 mb-2" />
                        <h3 className="text-sm font-semibold text-gray-400 mb-1">Consumo Últimos 30 Días</h3>
                        <p className="text-3xl font-bold text-white">
                            {detailsData.totalConsumptionLast30Days.toLocaleString()} kWh
                        </p>
                        <span className="text-xs text-gray-500">{detailsData.avgDailyConsumption.toFixed(1)} kWh/día promedio</span>
                    </Card>

                    {/* Tarjeta 2: Costo Estimado (30 días) */}
                    <Card className="p-4">
                        <DollarSign size={24} className="text-green-500 mb-2" />
                        <h3 className="text-sm font-semibold text-gray-400 mb-1">Costo Estimado (30 Días)</h3>
                        <p className="text-3xl font-bold text-white">
                            ${(detailsData.totalConsumptionLast30Days * pricePerKwh).toLocaleString('es-CL', { maximumFractionDigits: 0 })}
                        </p>
                        <span className="text-xs text-gray-500">Precio kWh: ${pricePerKwh.toFixed(1)}</span>
                    </Card>
                    
                    {/* Tarjeta 3: Otros detalles (ej. Location) */}
                    <Card className="p-4 flex-1">
                        <TrendingUp size={24} className="text-blue-500 mb-2" />
                        <h3 className="text-sm font-semibold text-gray-400 mb-1">Información General</h3>
                        <div className="text-sm text-gray-300 space-y-2">
                            <p><strong>Nombre:</strong> {deviceInfo?.deviceName}</p>
                            <p><strong>Ubicación:</strong> {deviceInfo?.location}</p>
                            <p><strong>DevEUI:</strong> {deviceInfo?.devEui}</p>
                        </div>
                    </Card>
                </div>

                {/* COLUMNA DERECHA: Gráficos de Consumo */}
                <div className="w-3/4 flex flex-col gap-2 min-h-0">
                    
                    {/* 1. GRÁFICO DE CONSUMO DIARIO */}
                    <Card className="flex-1 min-h-[45%] p-3 flex flex-col">
                        <h3 className="text-md font-semibold text-white mb-2">Consumo Diario (Últimos 30 Días)</h3>
                        <div className="flex-1 min-h-0">
                            <DailyConsumptionChart 
                                data={detailsData.dailyConsumption} 
                                unit="kWh"
                            />
                        </div>
                    </Card>

                    {/* 2. GRÁFICO DE CONSUMO MENSUAL */}
                    <Card className="flex-1 min-h-[45%] p-3 flex flex-col">
                        <h3 className="text-md font-semibold text-white mb-2">Consumo Mensual (Últimos 12 Meses)</h3>
                        <div className="flex-1 min-h-0">
                            <MonthlyConsumptionChart 
                                data={detailsData.monthlyConsumption} 
                                unit="kWh"
                            />
                        </div>
                    </Card>
                </div>
            </div>
        </main>
    );
};