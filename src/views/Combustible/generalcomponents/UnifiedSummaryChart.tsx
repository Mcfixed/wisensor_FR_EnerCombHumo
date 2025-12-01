import React from 'react';
import { Bar } from 'react-chartjs-2';
import { MapViewSensor } from '../types'; 
export const SensorType = {
    combustible: 'combustible' as const,
    energia: 'energia' as const,
};
export type SensorType = (typeof SensorType)[keyof typeof SensorType];

interface UnifiedSummaryChartProps {
    sensors: MapViewSensor[];
}

export const UnifiedSummaryChart: React.FC<UnifiedSummaryChartProps> = ({ sensors }) => {

    const fuelSensors = sensors.filter(s => s.type === SensorType.combustible);
    const totalVolume = fuelSensors.reduce((sum, s) => sum + s.primaryValue, 0);

    const totalCapacity = 50000; 
    const energySensors = sensors.filter(s => s.type === SensorType.energia);
    const totalConsumption = energySensors.reduce((sum, s) => sum + s.primaryValue, 0);
    
    const chartData = {
        labels: ['Inventario Combustible (L)', 'Consumo Energía (kWh)'],
        datasets: [
            {
                label: 'Valor Actual',
                data: [totalVolume, totalConsumption],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.7)', 
                    'rgba(249, 115, 22, 0.7)' 
                ],
                borderColor: [
                    'rgba(59, 130, 246, 1)',
                    'rgba(249, 115, 22, 1)'
                ],
                borderWidth: 1,
                maxBarThickness: 50,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            title: {
                display: true,
                text: 'Resumen Consolidado (Inventario vs. Consumo Diario)',
                color: '#d1d5db',
                font: { size: 14 }
            },
            tooltip: {
                callbacks: {
                    label: function(context: any) {
                        const label = context.label;
                        const unit = label.includes('Combustible') ? 'L' : 'kWh';
                        return `${label}: ${context.parsed.y.toLocaleString()} ${unit}`;
                    }
                }
            }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: '#d1d5db' }
            },
            y: {
                beginAtZero: true,
                ticks: { color: '#d1d5db', callback: (value: any) => value.toLocaleString() },
                grid: { color: 'rgba(75, 85, 99, 0.3)' }
            },
        },
    };

    return (
        <div className="h-full w-full">
            <Bar data={chartData} options={options} />
        </div>
    );
};