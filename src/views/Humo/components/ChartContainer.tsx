import { ReactNode } from 'react';

interface ChartContainerProps {
    title: string;
    icon: ReactNode;
    children: ReactNode;
    className?: string; // Opcional, para permitir flex-[1.2] etc.
}

export const ChartContainer = ({ title, icon, children, className = "flex-1" }: ChartContainerProps) => {
    return (
        <div className={`${className} min-h-0 bg-dark-osc/40 border border-gray-700/30 rounded flex flex-col overflow-hidden`}>
            {/* Header del Gráfico */}
            <div className="flex items-center px-3 py-2 bg-gray-800/20 border-b border-gray-700/20 shrink-0">
                <div className="bg-gray-700/30 p-1 rounded mr-2 text-gray-300">
                    {icon}
                </div>
                <h3 className="text-xs font-semibold text-gray-300 tracking-wide">
                    {title}
                </h3>
            </div>

            {/* Cuerpo del Gráfico (Canvas wrapper) */}
            <div className="flex-1 min-h-0 p-2 relative">
                {children}
            </div>
        </div>
    );
};