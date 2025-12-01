export type SensorType = 'combustible' | 'energia';
export type CenterStatus = 'secure' | 'warning' | 'danger' | 'neutral' | 'maintenance';

export interface MapViewSensor {
    id: string; 
    name: string;
    type: SensorType;
    primaryValue: number; 
    primaryUnit: 'L' | 'kWh';
    status: CenterStatus;
    detailId: string;
}

export interface UnifiedCenter {
    id: string;
    name: string;
    location: string;
    lat: number | null;
    lng: number | null;
    sensors: MapViewSensor[];
    totalStatus: CenterStatus; 
}



export type TimeRange = '24h' | '7d' | '30d';
export interface SensorData {
  volume_L: number;
  percentage: number;
  pressure_Bar: number;
  sensor_ok: boolean;
  lastUpdate: string;
  latitude: number;
  longitude: number;
}
export interface Tank {
  id: string;
  name: string;
  capacity: number;
  fuelType: string;
  sensor: SensorData;
  centerId: string;
}

// Energy Types (used by DetalleE)
export interface DailyConsumptionPoint {
    date: string;
    consumption: number;
}
export interface MonthlyConsumptionPoint {
    date: string;
    month_name: string;
    consumption: number;
}
export interface DeviceInfo {
    deviceName: string;
    devEui: string;
    location: string;
    applicationName: string;
    deviceProfileName: string;
}
export interface DeviceDetailsResponse {
    deviceInfo: DeviceInfo;
    price_kwh: number;
    dailyConsumption: DailyConsumptionPoint[];
    totalConsumptionLast30Days: number;
    avgDailyConsumption: number;
    monthlyConsumption: MonthlyConsumptionPoint[];
}

// Renombra la interfaz antigua 'Center' a 'FuelCenter' para evitar conflictos
export interface FuelCenter {
  id: string;
  name: string;
  location: string;
  status: 'secure' | 'warning' | 'danger' | 'maintenance' | 'neutral';
  tanks: Tank[];
  totalCapacity: number;
  currentInventory: number;
}
export interface HistoryPoint {
    time: string;
    value: number;
}

// Interfaz flexible para el gráfico de líneas
export interface HistorySeries {
    name: string;     // Nombre genérico
    tankName?: string; // Compatibilidad hacia atrás
    data: HistoryPoint[];
    fuelType?: string;
}

// Tipos auxiliares para respuestas de API
export interface EnergyHistoryPoint {
    time: string;
    value: number;
}
