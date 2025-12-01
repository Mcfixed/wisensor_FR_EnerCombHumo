import { ChartOptions } from 'chart.js';

// Opciones base compartidas para estilo Dark Mode
export const commonChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
        intersect: false,
        mode: 'index',
    },
    plugins: {
        legend: {
            position: 'top',
            labels: {
                color: '#9ca3af',
                font: { size: 10, family: "'Inter', sans-serif" },
                usePointStyle: true,
                boxWidth: 6
            }
        },
        title: { display: false },
        tooltip: {
            backgroundColor: 'rgba(17, 24, 39, 0.95)',
            titleColor: '#f3f4f6',
            bodyColor: '#d1d5db',
            borderColor: '#374151',
            borderWidth: 1,
            cornerRadius: 4,
            displayColors: true,
            padding: 8,
        },
    },
    scales: {
        x: {
            grid: { color: 'rgba(55, 65, 81, 0.2)', drawBorder: false },
            ticks: { color: '#6b7280', font: { size: 9 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 },
            border: { display: false }
        },
        y: {
            grid: { color: 'rgba(55, 65, 81, 0.2)', drawBorder: false },
            ticks: { color: '#6b7280', font: { size: 9 }, padding: 4 },
            border: { display: false }
        }
    },
    elements: {
        point: { radius: 0, hoverRadius: 4, borderWidth: 1 },
        line: { borderWidth: 1.5, tension: 0.3 }
    }
};

// Opciones específicas para Temperatura/Humedad (Doble Eje)
export const tempHumidityOptions: ChartOptions<'line'> = {
    ...commonChartOptions,
    scales: {
        x: commonChartOptions.scales!.x,
        y: { 
            ...commonChartOptions.scales!.y, 
            position: 'left',
            title: { display: true, text: '°C', color: '#ef4444', font: { size: 9 } }
        },
        y1: { 
            ...commonChartOptions.scales!.y, 
            position: 'right',
            title: { display: true, text: '%', color: '#06b6d4', font: { size: 9 } },
            grid: { drawOnChartArea: false }
        },
    }
};