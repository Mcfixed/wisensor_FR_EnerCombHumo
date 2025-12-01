import { useState } from 'react';
import { GeneralC } from './GeneralC';
import { DetalleC } from './DetalleC'; 
import { EnergyLiveDetail } from './EnergyLiveDetail';


export type SensorType = 'combustible' | 'energia';
export type CenterStatus = 'secure' | 'warning' | 'danger' | 'neutral' | 'maintenance';

interface DetailProps {
    type: SensorType;
    id: string; 
}

export const Combustible = () => {
    const [currentView, setCurrentView] = useState<'general' | 'fuel_detail' | 'energy_detail'>('general');
    const [selectedDetailProps, setSelectedDetailProps] = useState<DetailProps | null>(null);

    const handleNavigateToDetail = (type: SensorType, detailId: string) => {
        setSelectedDetailProps({ type, id: detailId });
        
        if (type === 'combustible') { 
            setCurrentView('fuel_detail');
        } else if (type === 'energia') { 
            setCurrentView('energy_detail');
        }
    };

    const handleBackToGeneral = () => {
        setCurrentView('general');
        setSelectedDetailProps(null); 
    };

    return (
        <>
            {/* 1. Vista General (Mapa) */}
            {currentView === 'general' && (
                <GeneralC 
                    onNavigateToDetail={handleNavigateToDetail} 
                />
            )}

            {/* 2. Vista Detalle de Combustible */}
            {currentView === 'fuel_detail' && selectedDetailProps?.type === 'combustible' && ( 
                <DetalleC 
                    initialCenterId={selectedDetailProps.id} 
                    onBack={handleBackToGeneral} 
                />
            )}

            {currentView === 'energy_detail' && selectedDetailProps?.type === 'energia' && ( 
                <EnergyLiveDetail 
                    devEui={selectedDetailProps.id} 
                    onBack={handleBackToGeneral} 
                />
            )}
        </>
    );
};

export default Combustible;