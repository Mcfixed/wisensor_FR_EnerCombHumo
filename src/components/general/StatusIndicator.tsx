import { Wifi, WifiOff } from 'lucide-react';

interface Props {
    lastActivity: string | undefined;
}

export const StatusIndicator = ({ lastActivity }: Props) => {
    if (!lastActivity) return null;

    const lastTime = new Date(lastActivity).getTime();
    const now = new Date().getTime();
    const diffMinutes = (now - lastTime) / (1000 * 60); // Diferencia en minutos

    // Umbral de 5 minutos como solicitaste
    const isOnline = diffMinutes <= 5;

    // Formateo del tiempo relativo (ej: "Hace 2 min")
    const getTimeAgo = (minutes: number) => {
        if (minutes < 1) return 'Hace un momento';
        if (minutes < 60) return `Hace ${Math.floor(minutes)} min`;
        if (minutes < 1440) return `Hace ${Math.floor(minutes / 60)} h`;
        return `Hace ${Math.floor(minutes / 1440)} días`;
    };

    return (
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-300 ${isOnline
                ? 'bg-emerald-900/20 border-emerald-500/30 text-emerald-400'
                : 'bg-gray-800/50 border-gray-600 text-gray-400'
            }`}>
            {/* Icono e Indicador Visual */}
            <div className="relative flex items-center justify-center">
                {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}

                {/* Efecto de "Ping" pulsante solo si está online */}
                {isOnline && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                )}
            </div>

            <div className="flex flex-col leading-none">
                <span className="text-[10px] font-bold tracking-wider">
                    {isOnline ? 'ONLINE' : 'OFFLINE'}
                </span>
                <span className="text-[9px] opacity-70 font-normal">
                    {getTimeAgo(diffMinutes)}
                </span>
            </div>
        </div>
    );
};