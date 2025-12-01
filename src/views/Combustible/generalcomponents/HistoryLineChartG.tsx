import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface HistoryPoint {
  time: string;
  value: number;
}

interface HistorySeries {
  name: string;
  data: HistoryPoint[];
}

interface HistoryLineChartProps {
  title: string;
  data: HistorySeries[] | any[];
  unit: string;
  colorScheme: 'blue' | 'orange' | 'green' | 'red';
}

export const HistoryLineChartG: React.FC<HistoryLineChartProps> = ({
  title,
  data,
  unit,
  colorScheme
}) => {

  const chartData = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) return null;

    let processedData: HistorySeries[] = [];

    const isFlatArray = data.length > 0 && (data[0].time !== undefined || data[0].value !== undefined) && data[0].data === undefined;

    if (isFlatArray) {
      processedData = [{ name: 'Total', data: data as HistoryPoint[] }];
    } else {
      processedData = data as HistorySeries[];
    }

    const validSeries = processedData.filter(s => s.data && s.data.length > 0);
    if (validSeries.length === 0) return null;

    const labels = validSeries[0].data.map(p => p.time);

    const colors = {
      blue: '59, 130, 246',
      orange: '8, 247, 254',
      green: '34, 197, 94',
      red: '239, 68, 68'
    };
    const baseColor = colors[colorScheme];
    const datasets = validSeries.map((series, index) => {
      const opacity = index === 0 ? 1 : 0.7;

      return {
        label: series.name,
        data: series.data.map(p => p.value),
        borderColor: `rgba(${baseColor}, ${opacity})`,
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
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        display: (data && data.length > 1),
        position: 'top' as const,
        labels: { color: '#9CA3AF', font: { size: 10 } }
      },
      title: {
        display: true,
        text: title,
        color: '#d1d5db',
        font: { size: 12 }
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.9)',
        titleColor: '#d1d5db',
        bodyColor: '#d1d5db',
        borderColor: 'rgba(75, 85, 99, 0.5)',
        borderWidth: 1,
        callbacks: {
          label: function (context: any) {
            return `${context.dataset.label}: ${context.parsed.y?.toFixed(2)} ${unit}`;
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        grid: { display: false },
        ticks: {
          color: '#9CA3AF',
          font: { size: 10 },
          maxTicksLimit: 6
        }
      },
      y: {
        grid: { color: 'rgba(75, 85, 99, 0.1)' },
        ticks: { color: '#6b7280', font: { size: 10 } },
        beginAtZero: true
      }
    }
  };

  if (!chartData) {
    return <div className="h-full flex items-center justify-center text-gray-500 text-xs">Sin datos</div>;
  }

  return (
    <div className="h-full w-full" style={{ minHeight: '160px' }}>
      <Line data={chartData} options={options} />
    </div>
  );
};