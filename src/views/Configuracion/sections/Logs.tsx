import { useState } from 'react';
import { Search, Filter, Download, RefreshCw, Eye, Edit, User, Calendar } from 'lucide-react';
import { LogEntry, LogAction, LogLevel } from '../types/appTypes';
import { useLogs } from '../hooks/useLogs';

// Datos iniciales para filtros
const initialFilterData = {
    action: '' as LogAction | '',
    level: '' as LogLevel | '',
    userEmail: '',
    startDate: '',
    endDate: '',
};

export const Logs = () => {
    const {
        logs,
        loading,
        error,
        refreshLogs,
        exportLogs
    } = useLogs();

    const [filtros, setFiltros] = useState(initialFilterData);
    const [busqueda, setBusqueda] = useState('');
    const [isRefreshing, setIsRefreshing] = useState(false);

    const accionesDisponibles: LogAction[] = ['login', 'create', 'update', 'delete', 'view', 'export'];
    const nivelesDisponibles: LogLevel[] = ['info', 'warning', 'error'];

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFiltros(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setBusqueda(e.target.value);
    };

    const limpiarFiltros = () => {
        setFiltros(initialFilterData);
        setBusqueda('');
    };

    const handleRefresh = async () => {
        setIsRefreshing(true);
        await refreshLogs();
        setIsRefreshing(false);
    };

    const handleExport = async () => {
        try {
            await exportLogs(filtros, busqueda);
        } catch (err) {
            console.error('Error al exportar logs:', err);
        }
    };

    const getActionIcon = (action: LogAction) => {
        switch (action) {
            case 'login': return <User size={16} className="text-blue-400" />;
            case 'view': return <Eye size={16} className="text-green-400" />;
            case 'create': return <Edit size={16} className="text-emerald-400" />;
            case 'update': return <Edit size={16} className="text-yellow-400" />;
            case 'delete': return <Edit size={16} className="text-red-400" />;
            case 'export': return <Download size={16} className="text-purple-400" />;
            default: return <Edit size={16} className="text-gray-400" />;
        }
    };

    const getActionColor = (action: LogAction) => {
        switch (action) {
            case 'login': return 'bg-blue-900/30 text-blue-400 border-blue-800';
            case 'view': return 'bg-green-900/30 text-green-400 border-green-800';
            case 'create': return 'bg-emerald-900/30 text-emerald-400 border-emerald-800';
            case 'update': return 'bg-yellow-900/30 text-yellow-400 border-yellow-800';
            case 'delete': return 'bg-red-900/30 text-red-400 border-red-800';
            case 'export': return 'bg-purple-900/30 text-purple-400 border-purple-800';
            default: return 'bg-gray-900/30 text-gray-400 border-gray-800';
        }
    };

    const getLevelColor = (level: LogLevel) => {
        switch (level) {
            case 'info': return 'bg-blue-900/30 text-blue-400 border-blue-800';
            case 'warning': return 'bg-yellow-900/30 text-yellow-400 border-yellow-800';
            case 'error': return 'bg-red-900/30 text-red-400 border-red-800';
            default: return 'bg-gray-900/30 text-gray-400 border-gray-800';
        }
    };

    const formatDateTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('es-ES');
    };

    // Filtrar logs basado en los filtros y búsqueda
    const logsFiltrados = logs.filter(log => {
        const matchesAction = !filtros.action || log.action === filtros.action;
        const matchesLevel = !filtros.level || log.level === filtros.level;
        const matchesUser = !filtros.userEmail || log.userEmail.toLowerCase().includes(filtros.userEmail.toLowerCase());
        const matchesSearch = !busqueda ||
            log.userEmail.toLowerCase().includes(busqueda.toLowerCase()) ||
            log.description.toLowerCase().includes(busqueda.toLowerCase()) ||
            log.ipAddress.toLowerCase().includes(busqueda.toLowerCase());

        const logDate = new Date(log.timestamp);
        const matchesStartDate = !filtros.startDate || logDate >= new Date(filtros.startDate);
        const matchesEndDate = !filtros.endDate || logDate <= new Date(filtros.endDate + 'T23:59:59');

        return matchesAction && matchesLevel && matchesUser && matchesSearch && matchesStartDate && matchesEndDate;
    });

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center bg-gray-dark text-gray-400">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mb-2"></div>
                <span className="text-xs">Cargando datos...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4 h-full flex items-center justify-center">
                <div className="text-red-500">Error: {error}</div>
            </div>
        );
    }

    return (
        <div className="p-4 h-full">
            <div className="w-full mx-auto h-full flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-700">
                    <div>
                        <h1 className="text-2xl font-bold text-white">Registro de Actividad</h1>
                        <p className="text-gray-400 text-sm">Monitorea y revisa todas las actividades del sistema</p>
                    </div>

                    <div className="flex space-x-2">
                        <button
                            onClick={handleRefresh}
                            disabled={isRefreshing}
                            className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center transition-colors disabled:opacity-50"
                        >
                            <RefreshCw size={18} className={`mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
                            {isRefreshing ? 'Actualizando...' : 'Actualizar'}
                        </button>
                        <button
                            onClick={handleExport}
                            className="bg-red-dark hover:bg-red-dark/90 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
                        >
                            <Download size={18} className="mr-2" />
                            Exportar
                        </button>
                    </div>
                </div>

                {/* Filtros y Búsqueda */}
                <div className="mb-6 p-4 bg-gray-darkL rounded-lg border border-gray-700">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                        <div>
                            <label htmlFor="action" className="block text-sm font-medium text-gray-300 mb-1">
                                Acción
                            </label>
                            <select
                                id="action"
                                name="action"
                                value={filtros.action}
                                onChange={handleFilterChange}
                                className="w-full px-3 py-2 bg-gray-dark border border-gray-700 rounded-md text-gray-100 focus:outline-none focus:ring-1 focus:ring-red-dark focus:border-red-dark"
                            >
                                <option value="">Todas las acciones</option>
                                {accionesDisponibles.map((accion) => (
                                    <option key={accion} value={accion}>
                                        {accion.charAt(0).toUpperCase() + accion.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="level" className="block text-sm font-medium text-gray-300 mb-1">
                                Nivel
                            </label>
                            <select
                                id="level"
                                name="level"
                                value={filtros.level}
                                onChange={handleFilterChange}
                                className="w-full px-3 py-2 bg-gray-dark border border-gray-700 rounded-md text-gray-100 focus:outline-none focus:ring-1 focus:ring-red-dark focus:border-red-dark"
                            >
                                <option value="">Todos los niveles</option>
                                {nivelesDisponibles.map((nivel) => (
                                    <option key={nivel} value={nivel}>
                                        {nivel.charAt(0).toUpperCase() + nivel.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="userEmail" className="block text-sm font-medium text-gray-300 mb-1">
                                Usuario
                            </label>
                            <input
                                type="text"
                                id="userEmail"
                                name="userEmail"
                                value={filtros.userEmail}
                                onChange={handleFilterChange}
                                placeholder="Filtrar por usuario..."
                                className="w-full px-3 py-2 bg-gray-dark border border-gray-700 rounded-md text-gray-100 focus:outline-none focus:ring-1 focus:ring-red-dark focus:border-red-dark"
                            />
                        </div>

                        <div className="flex space-x-2">
                            <div className="flex-1">
                                <label htmlFor="startDate" className="block text-sm font-medium text-gray-300 mb-1">
                                    Desde
                                </label>
                                <input
                                    type="date"
                                    id="startDate"
                                    name="startDate"
                                    value={filtros.startDate}
                                    onChange={handleFilterChange}
                                    className="w-full px-3 py-2 bg-gray-dark border border-gray-700 rounded-md text-gray-100 focus:outline-none focus:ring-1 focus:ring-red-dark focus:border-red-dark"
                                />
                            </div>
                            <div className="flex-1">
                                <label htmlFor="endDate" className="block text-sm font-medium text-gray-300 mb-1">
                                    Hasta
                                </label>
                                <input
                                    type="date"
                                    id="endDate"
                                    name="endDate"
                                    value={filtros.endDate}
                                    onChange={handleFilterChange}
                                    className="w-full px-3 py-2 bg-gray-dark border border-gray-700 rounded-md text-gray-100 focus:outline-none focus:ring-1 focus:ring-red-dark focus:border-red-dark"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex space-x-2">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="text"
                                placeholder="Buscar en logs..."
                                value={busqueda}
                                onChange={handleSearchChange}
                                className="w-full pl-10 pr-4 py-2 bg-gray-dark border border-gray-700 rounded-md text-gray-100 focus:outline-none focus:ring-1 focus:ring-red-dark focus:border-red-dark"
                            />
                        </div>
                        <button
                            onClick={limpiarFiltros}
                            className="px-4 py-2 border border-gray-600 rounded-md text-gray-300 hover:bg-gray-700 transition-colors flex items-center"
                        >
                            <Filter size={16} className="mr-2" />
                            Limpiar
                        </button>
                    </div>
                </div>

                {/* Información de resultados */}
                <div className="mb-4">
                    <p className="text-gray-400 text-sm">
                        Mostrando {logsFiltrados.length} de {logs.length} registros
                    </p>
                </div>

                {/* Tabla de Logs */}
                <div className="flex-1 overflow-hidden flex flex-col">
                    <div className="overflow-x-auto rounded-lg border border-gray-700 flex-1">
                        <table className="min-w-full divide-y divide-gray-700">
                            <thead className="bg-gray-darkL">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Fecha/Hora</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Usuario</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Acción</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Descripción</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Nivel</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">IP</th>
                                </tr>
                            </thead>
                            <tbody className="bg-gray-dark divide-y divide-gray-700">
                                {logsFiltrados.map((log) => (
                                    <tr key={log.id} className="hover:bg-gray-darkL transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center text-sm text-gray-300">
                                                <Calendar size={14} className="mr-2 text-gray-400" />
                                                {formatDateTime(log.timestamp)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-8 w-8 bg-gray-700 rounded-full flex items-center justify-center mr-3">
                                                    <User size={14} className="text-gray-300" />
                                                </div>
                                                <div className="text-sm font-medium text-white">{log.userEmail}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                {getActionIcon(log.action)}
                                                <span className={`ml-2 px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getActionColor(log.action)}`}>
                                                    {log.action}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-300 max-w-md truncate" title={log.description}>
                                                {log.description}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full border ${getLevelColor(log.level)}`}>
                                                {log.level}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                                            {log.ipAddress}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {logsFiltrados.length === 0 && (
                        <div className="flex-1 flex items-center justify-center">
                            <div className="text-center text-gray-400">
                                <Eye size={48} className="mx-auto mb-4 opacity-50" />
                                <p>No se encontraron registros con los filtros aplicados</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};