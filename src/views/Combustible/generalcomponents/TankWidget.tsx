import { Tank } from '../types';

export const TankWidget = ({ tank }: { tank: Tank }) => {
  const percentage = tank.capacity > 0 ? (tank.currentLevel / tank.capacity) * 100 : 0;

  return (
    <div className="flex flex-col items-center space-y-1">
      <div className="relative w-8 h-6 border border-gray-600 rounded bg-gray-800">
        <div 
          className={`absolute bottom-0 left-0 right-0 rounded-sm transition-all duration-300 ${
            tank.status === 'critical' ? 'bg-red-500' :
            tank.status === 'warning' ? 'bg-yellow-500' :
            'bg-green-500'
          }`}
          style={{ height: `${percentage}%` }}
        ></div>

        <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-4 h-1 bg-gray-600 rounded-t"></div>
      </div>

      <div className={`text-xs font-medium ${
        tank.status === 'critical' ? 'text-red-400' :
        tank.status === 'warning' ? 'text-yellow-400' :
        'text-green-400'
      }`}>
        {Math.round(percentage)}%
      </div>
    </div>
  );
};