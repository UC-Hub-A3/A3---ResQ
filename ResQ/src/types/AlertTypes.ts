export type AlertSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface DisasterAlert {
  id: string;
  type: string;
  severity: AlertSeverity;
  title: string;
  description: string;
  location: {
    lat: number;
    lon: number;
    name?: string;
  };
  timestamp: Date;
  source: 'CEMADEN' | 'GDACS' | 'OPENWEATHER';
  expiresAt?: Date;
  recommendations?: string[];
}

export interface AlertZone {
  id: string;
  type: string;
  risk_level: AlertSeverity;
  polygon: Array<{lat: number; lon: number}>;
  description: string;
  active: boolean;
  startDate: Date;
  endDate?: Date;
}