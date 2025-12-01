import { useMemo } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { HistorySeries } from '../types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface HistoryLineChartProps {
  title: string;
  data: HistorySeries[] | any[]; 
  unit: string;
  colorScheme?: 'blue' | 'green' | 'orange';
}

export const HistoryLineChart = ({ title, data, unit, colorScheme = 'blue' }: HistoryLineChartProps) => {
  
  const chartData = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) return null;
    const firstValidSeries = data.find(s => s.data && Array.isArray(s.data) && s.data.length > 0);
    
    if (!firstValidSeries) return null;

    const labels = firstValidSeries.data.map((p: any) => p.time);

    const datasets = data
        .filter(series => series.data && series.data.length > 0)
        .map((series, index) => {
            const baseColor = colorScheme === 'blue' ? `59, 130, 246` : 
                              colorScheme === 'green' ? `16, 185, 129` : 
                              `249, 115, 22`;
            
            return {
                label: series.tankName || series.name || 'Serie',
                data: series.data.map((p: any) => p.value),
                borderColor: `rgba(${baseColor}, 1)`,
                backgroundColor: `rgba(${baseColor}, 0.1)`,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4,
                tension: 0.4,
                fill: true
            };
        });

    return { labels, datasets };
  }, [data, colorScheme]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }, 
      tooltip: { mode: 'index' as const, intersect: false }
    },
    scales: {
      x: { display: false },
      y: { 
          grid: { color: 'rgba(75, 85, 99, 0.1)' },
          ticks: { color: '#6b7280', font: { size: 10 } },
          title: { display: true, text: unit }
      }
    },
    interaction: { mode: 'nearest' as const, axis: 'x' as const, intersect: false }
  };

  if (!chartData) return <div className="flex items-center justify-center h-full text-gray-500 text-xs">Sin datos</div>;

  return (
    <div className="flex flex-col h-full">
      <h4 className="text-xs font-semibold text-gray-300 mb-2 px-1">{title}</h4>
      <div className="flex-1 min-h-0">
        <Line options={options} data={chartData} />
      </div>
    </div>
  );
};