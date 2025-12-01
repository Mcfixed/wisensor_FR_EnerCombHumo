import { ReactNode } from 'react';

interface StatCardProps {
    label: string;
    value: string | number;
    unit: string;
    icon: ReactNode;
    colorClass: 'emerald' | 'purple' | 'red' | 'cyan' | 'blue';
}

export const StatCard = ({ label, value, unit, icon, colorClass }: StatCardProps) => {

    // Mapeo de estilos según el color recibido
    const styles: Record<string, string> = {
        emerald: 'border-emerald-500/20 from-emerald-900/20 to-emerald-900/5 text-emerald-400',
        purple: 'border-purple-500/20 from-purple-900/20 to-purple-900/5 text-purple-400',
        red: 'border-red-500/20 from-red-900/20 to-red-900/5 text-red-400',
        cyan: 'border-cyan-500/20 from-cyan-900/20 to-cyan-900/5 text-cyan-400',
        blue: 'border-blue-500/20 from-blue-900/20 to-blue-900/5 text-blue-400',
    };

    const style = styles[colorClass] || styles.emerald;

    return (
        <div className={`bg-gradient-to-br border rounded p-3 flex justify-between items-start transition-all hover:border-opacity-40 ${style}`}>
            <div>
                <p className="text-[10px] font-bold uppercase tracking-wider opacity-70 mb-0.5">
                    {label}
                </p>
                <div className="flex items-baseline gap-0.5">
                    <span className="text-xl font-bold text-gray-100">{value}</span>
                    <span className="text-[10px] opacity-60 font-medium">{unit}</span>
                </div>
            </div>
            <div className="bg-gray-900/20 p-1.5 rounded-md backdrop-blur-sm opacity-90">
                {icon}
            </div>
        </div>
    );
};