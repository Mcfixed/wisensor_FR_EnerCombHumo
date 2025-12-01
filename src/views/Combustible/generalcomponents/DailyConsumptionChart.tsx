// generalcomponents/DailyConsumptionChart.tsx

import React from 'react';
import { Bar } from 'react-chartjs-2';
// Asumimos que DailyConsumptionPoint está definido en tus types.ts
import { DailyConsumptionPoint } from '../types'; 

interface DailyConsumptionChartProps {
    data: DailyConsumptionPoint[];
    unit: string; // Ej: "kWh"
}

export const DailyConsumptionChart: React.FC<DailyConsumptionChartProps> = ({ data, unit }) => {
    
    // Preparar los datos para Chart.js
    const chartData = {
        labels: data.map(p => p.date), // Ej: "15-11", "16-11", ...
        datasets: [
            {
                label: `Consumo Diario (${unit})`,
                data: data.map(p => p.consumption),
                backgroundColor: 'rgba(59, 130, 246, 0.8)', // Azul (blue-500)
                borderColor: 'rgba(59, 130, 246, 1)',
                borderWidth: 1,
                borderRadius: 4,
            },
        ],
    };

    // Opciones del gráfico
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                callbacks: {
                    label: function(context: any) {
                        let label = context.dataset.label || '';
                        if (label) {
                            label += ': ';
                        }
                        if (context.parsed.y !== null) {
                            label += `${context.parsed.y.toLocaleString()} ${unit}`;
                        }
                        return label;
                    }
                }
            }
        },
        scales: {
            x: {
                title: {
                    display: true,
                    text: 'Día del Mes',
                    color: '#9ca3af', // gray-400
                },
                grid: {
                    display: false,
                },
                ticks: {
                    color: '#d1d5db', // gray-300
                }
            },
            y: {
                title: {
                    display: true,
                    text: unit,
                    color: '#9ca3af',
                },
                grid: {
                    color: 'rgba(75, 85, 99, 0.3)', // dark gray lines
                },
                ticks: {
                    color: '#d1d5db',
                }
            },
        },
    };

    return (
        <div className="h-full w-full">
            <Bar data={chartData} options={options} />
        </div>
    );
};