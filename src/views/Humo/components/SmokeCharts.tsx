import { Line } from 'react-chartjs-2';
import { Wind, Activity, Thermometer } from 'lucide-react';
import { ChartContainer } from './ChartContainer'; // Importamos el wrapper
import { commonChartOptions, tempHumidityOptions } from '../utils/ChartConfig';

interface Props {
    history: any[]; // Tipar correctamente con tu interfaz SmokeHistoryPoint
    timeRange: string;
}

export const SmokeCharts = ({ history, timeRange }: Props) => {

    // Generación de etiquetas
    const labels = history.map(h => {
        const d = new Date(h.time);
        if (['7d', '14d', '30d'].includes(timeRange)) {
            return d.toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
        }
        return d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
    });

    // Datos PM
    const pmData = {
        labels,
        datasets: [
            { label: 'PM1.0', data: history.map(h => h.pm1p0), borderColor: 'rgb(59, 130, 246)', backgroundColor: 'rgba(59, 130, 246, 0.05)', borderWidth: 1.5, order: 3 },
            { label: 'PM2.5', data: history.map(h => h.pm2p5), borderColor: 'rgb(16, 185, 129)', backgroundColor: 'rgba(16, 185, 129, 0.1)', fill: true, borderWidth: 2, order: 1 },
            { label: 'PM4.0', data: history.map(h => h.pm4p0), borderColor: 'rgb(245, 158, 11)', backgroundColor: 'rgba(245, 158, 11, 0.05)', borderWidth: 1.5, borderDash: [3, 3], order: 2 },
            { label: 'PM10', data: history.map(h => h.pm10p0), borderColor: 'rgb(239, 68, 68)', backgroundColor: 'rgba(239, 68, 68, 0.05)', borderWidth: 1.5, order: 4 },
        ],
    };

    // Datos VOC
    const vocData = {
        labels,
        datasets: [{ label: 'VOC Index', data: history.map(h => h.vocIndex), borderColor: 'rgb(168, 85, 247)', backgroundColor: 'rgba(168, 85, 247, 0.15)', fill: true }],
    };

    // Datos Clima
    const climaData = {
        labels,
        datasets: [
            { label: 'Temp (°C)', data: history.map(h => h.temperature), borderColor: 'rgb(239, 68, 68)', backgroundColor: 'rgba(239, 68, 68, 0.1)', yAxisID: 'y' },
            { label: 'Hum (%)', data: history.map(h => h.humidity), borderColor: 'rgb(6, 182, 212)', backgroundColor: 'rgba(6, 182, 212, 0.1)', yAxisID: 'y1' },
        ],
    };

    return (
        <div className="w-3/4 flex flex-col gap-2 min-h-0">
            <ChartContainer title="Concentración de Partículas (PM1.0 - PM2.5 - PM4.0 - PM10)" icon={<Wind size={12} className="text-emerald-400" />} className="flex-[1.2]">
                <Line data={pmData} options={commonChartOptions} />
            </ChartContainer>

            <div className="flex-1 flex gap-2 min-h-0">
                <ChartContainer title="Compuestos Volátiles (VOC)" icon={<Activity size={12} className="text-purple-400" />}>
                    <Line data={vocData} options={commonChartOptions} />
                </ChartContainer>
                <ChartContainer title="Clima Interior" icon={<Thermometer size={12} className="text-red-400" />}>
                    <Line data={climaData} options={tempHumidityOptions} />
                </ChartContainer>
            </div>
        </div>
    );
};