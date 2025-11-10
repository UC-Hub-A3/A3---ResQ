import { DisasterAlert, AlertSeverity } from '../types/AlertTypes';
import { getWeatherByCoords } from '../api/WeatherService';
import { getWeatherAlerts } from '../api/OpenMeteoService';
import { sendLocalNotificationUnique } from './NotificationService';

type IntervalHandle = ReturnType<typeof setInterval>;

class AlertService {
  private static instance: AlertService;
  private activeAlerts: Map<string, DisasterAlert> = new Map();
  private alertCheckInterval: IntervalHandle | null = null;
  private readonly CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutos

  private constructor() {
    // Singleton
  }

  public static getInstance(): AlertService {
    if (!AlertService.instance) {
      AlertService.instance = new AlertService();
    }
    return AlertService.instance;
  }

  public async startMonitoring(latitude: number, longitude: number) {
    // Primeira verificação imediata
    await this.checkForAlerts(latitude, longitude);

    // Configura verificação periódica
    this.alertCheckInterval = setInterval(async () => {
      await this.checkForAlerts(latitude, longitude);
    }, this.CHECK_INTERVAL);
  }

  public stopMonitoring() {
    if (this.alertCheckInterval) {
      clearInterval(this.alertCheckInterval);
      this.alertCheckInterval = null;
    }
  }

  private async checkForAlerts(latitude: number, longitude: number) {
    try {
      // Busca alertas de múltiplas fontes em paralelo
      const [weatherAlerts, openMeteoAlerts] = await Promise.all([
        getWeatherByCoords(latitude, longitude),
        getWeatherAlerts(latitude, longitude)
      ]);

      // Combina os alertas de diferentes fontes
      const allAlerts = [...(weatherAlerts || []), ...(openMeteoAlerts || [])];

      if (allAlerts.length > 0) {
        // Ordena os alertas por severidade (critical > high > medium > low)
        const sortedAlerts = this.sortAlertsBySeverity(allAlerts);
        this.processNewAlerts(sortedAlerts);
      }
    } catch (error) {
      console.error('Erro ao verificar alertas:', error);
    }
  }

  private sortAlertsBySeverity(alerts: DisasterAlert[]): DisasterAlert[] {
    const severityWeight = {
      'critical': 4,
      'high': 3,
      'medium': 2,
      'low': 1
    };

    return alerts.sort((a, b) => 
      severityWeight[b.severity] - severityWeight[a.severity]
    );
  }

  private processNewAlerts(newAlerts: DisasterAlert[]) {
    for (const alert of newAlerts) {
      // Verifica se é um novo alerta ou se a severidade mudou
      const existingAlert = this.activeAlerts.get(alert.id);
      
      if (!existingAlert || existingAlert.severity !== alert.severity) {
        this.activeAlerts.set(alert.id, alert);
        this.notifyUser(alert);
      }
    }

    // Remove alertas antigos que não estão mais ativos
    const newAlertIds = new Set(newAlerts.map(alert => alert.id));
    for (const [id, alert] of this.activeAlerts) {
      if (!newAlertIds.has(id)) {
        this.activeAlerts.delete(id);
      }
    }
  }

  private async notifyUser(alert: DisasterAlert) {
    const emoji = this.getSeverityEmoji(alert.severity);
    const title = `${emoji} ${alert.title}`;
    
    let body = `${alert.description}\n\n`;
    if (alert.recommendations && alert.recommendations.length > 0) {
      body += '📋 Recomendações:\n';
      body += alert.recommendations.map(rec => `• ${rec}`).join('\n');
    }

  await sendLocalNotificationUnique(title, body, alert.id);
  }

  private getSeverityEmoji(severity: AlertSeverity): string {
    switch (severity) {
      case 'critical':
        return '⚠️';
      case 'high':
        return '🚨';
      case 'medium':
        return '⚡';
      case 'low':
        return 'ℹ️';
      default:
        return '🔔';
    }
  }

  public getActiveAlerts(): DisasterAlert[] {
    return Array.from(this.activeAlerts.values());
  }
}

export default AlertService.getInstance();