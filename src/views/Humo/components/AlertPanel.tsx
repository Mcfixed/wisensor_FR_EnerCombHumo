import { useState } from 'react';
import { Bell, Settings, Calendar, Shield } from 'lucide-react';

interface Props {
    alerts: any[]; // Tipar con SmokeAlert
}

export const AlertPanel = ({ alerts }: Props) => {
    const [activeTab, setActiveTab] = useState<'device' | 'custom'>('device');
    const filteredAlerts = alerts.filter(a => a.category === activeTab);

    return (
        <div className="w-1/4 flex flex-col min-h-0 bg-gray-darkL border border-gray-700/40 rounded overflow-hidden">
            {/* TABS HEADER */}
            <div className="flex border-b border-gray-700 bg-gray-800/30">
                <button onClick={() => setActiveTab('device')} className={`flex-1 py-2.5 text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all relative cursor-pointer ${activeTab === 'device' ? 'text-red-400 bg-red-900/5' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'}`}>
                    <Bell size={12} /> Dispositivo
                    {activeTab === 'device' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-red-500"></div>}
                </button>
                <button onClick={() => setActiveTab('custom')} className={`flex-1 py-2.5 text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all relative cursor-pointer ${activeTab === 'custom' ? 'text-blue-400 bg-blue-900/5' : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'}`}>
                    <Settings size={12} /> Personalizado
                    {activeTab === 'custom' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-500"></div>}
                </button>
            </div>

            {/* ALERTS LIST */}
            <div className="flex-1 overflow-y-auto p-2 space-y-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent">
                {filteredAlerts.length > 0 ? (
                    filteredAlerts.map((alert) => (
                        <div key={alert.id} className={`p-2.5 rounded border text-xs transition-colors hover:bg-opacity-80 ${alert.category === 'device' ? 'bg-red-950/20 border-red-800/40' : 'bg-blue-950/20 border-blue-800/40'}`}>
                            <div className="flex justify-between items-start mb-1.5 opacity-80">
                                <span className={`font-bold px-1.5 py-0.5 rounded-[3px] text-[10px] uppercase tracking-wider ${alert.category === 'device' ? 'bg-red-900/40 text-red-200' : 'bg-blue-900/40 text-blue-200'}`}>{alert.type}</span>
                                <span className="text-[12px] text-gray-100 flex items-center gap-1">
                                    <Calendar size={8} />
                                    {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
                                </span>
                            </div>
                            <p className="text-gray-300 leading-snug">{alert.message}</p>
                        </div>
                    ))
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-gray-500 opacity-60 gap-2">
                        <Shield size={24} strokeWidth={1.5} />
                        <div className="text-center">
                            <p className="text-xs font-medium">Sin alertas en periodo</p>
                            <p className="text-[10px]">Todo funciona correctamente</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};