// generalcomponents/MonthlyConsumptionChart.tsx

import React from 'react';
import { Bar } from 'react-chartjs-2';
import { MonthlyConsumptionPoint } from '../types'; 

interface MonthlyConsumptionChartProps {
    data: MonthlyConsumptionPoint[];
    unit: string;
}

export const MonthlyConsumptionChart: React.FC<MonthlyConsumptionChartProps> = ({ data, unit }) => {

    const chartData = {
        labels: data.map(p => p.month_name),
        datasets: [
            {
                label: `Consumo Mensual (${unit})`,
                data: data.map(p => p.consumption),
                backgroundColor: 'rgba(245, 158, 11, 0.8)', 
                borderColor: 'rgba(245, 158, 11, 1)',
                borderWidth: 1,
                borderRadius: 4,
            },
        ],
    };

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
                    text: 'Mes',
                    color: '#9ca3af',
                },
                grid: {
                    display: false,
                },
                ticks: {
                    color: '#d1d5db',
                }
            },
            y: {
                title: {
                    display: true,
                    text: unit,
                    color: '#9ca3af',
                },
                grid: {
                    color: 'rgba(75, 85, 99, 0.3)',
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