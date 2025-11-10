import { sendLocalNotificationUnique } from './NotificationService';
// Nome da task usada pelo TaskManager / expo-location
export const GEOFENCE_TASK_NAME = 'GEOFENCE_TASK_RESQ_V1';

type GeofenceRegion = {
  identifier: string;
  latitude: number;
  longitude: number;
  radius: number;
  notifyOnEnter?: boolean;
  notifyOnExit?: boolean;
};

// Mantemos as zonas em memória para poder inspecionar / atualizar
let registeredRegions: GeofenceRegion[] = [];

// Armazena referências de módulos no nível do módulo
let TaskManager: any = null;
let Location: any = null;

// imports dinâmicos para permitir uso seguro no Expo Go
async function loadModules() {
  try {
  // Usa require com ts-ignore para evitar erros de resolução de módulo do TypeScript
  // em ambientes onde esses módulos podem não estar presentes (Expo Go, web).
  // @ts-ignore
    TaskManager = require('expo-task-manager');
  } catch (e) {
    TaskManager = null;
  }

  try {
    // @ts-ignore
    Location = require('expo-location');
  } catch (e) {
    Location = null;
  }

  return { TaskManager, Location };
}

let taskDefined = false;

// Definimos a task em tempo de execução se o TaskManager estiver disponível
async function ensureTaskDefined() {
  if (taskDefined) return;
  const { TaskManager, Location } = await loadModules();
  if (!TaskManager) {
    console.info('[geofence] expo-task-manager não disponível; tarefas de geofencing em segundo plano serão desativadas (Expo Go).');
    taskDefined = false;
    return;
  }

  if (!TaskManager.isTaskDefined(GEOFENCE_TASK_NAME)) {
    TaskManager.defineTask(GEOFENCE_TASK_NAME, async ({ data, error }: any) => {
      try {
        if (error) {
          console.error('[geofence] erro na task:', error);
          return;
        }

        if (!data) return;

  const { eventType, region } = data;
  const id = region?.identifier || 'desconhecido';

        // Determina entrada/saída de forma robusta
        let isEnter = false;
        try {
          if (Location && Location.GeofencingEventType) {
            isEnter = eventType === Location.GeofencingEventType.Enter;
          } else {
            // fallback: verificar representações comuns
            isEnter = eventType === 'Enter' || eventType === 1 || eventType === 'enter';
          }
        } catch (e) {
          isEnter = !!(eventType === 'Enter' || eventType === 1 || eventType === 'enter');
        }

        const when = isEnter ? 'entrada' : 'saída';
        const emoji = isEnter ? '📍' : '↩️';
        const title = `${emoji} Zona de risco detectada`;
        const body = `Detectamos uma ${when} na zona: ${id}. Verifique instruções no app.`;

        const dedupKey = `geofence:${id}:${String(eventType)}`;
        await sendLocalNotificationUnique(title, body, dedupKey);
      } catch (e) {
        console.error('[geofence] falha no manipulador:', e);
      }
    });
  }

  taskDefined = true;
}

export async function startGeofencing(regions: GeofenceRegion[]) {
  try {
  // Garante que os módulos foram carregados primeiro
  await loadModules();
    
    if (!Location) {
      throw new Error('Módulo Location não disponível');
    }

  // Garante que a task esteja definida antes de iniciar o geofencing
  await ensureTaskDefined();

  // normaliza as regiões para o formato do Expo
    const expoRegions = regions.map(r => ({
      identifier: r.identifier,
      latitude: r.latitude,
      longitude: r.longitude,
      radius: r.radius,
      notifyOnEnter: r.notifyOnEnter ?? true,
      notifyOnExit: r.notifyOnExit ?? false,
    }));

    // para o geofencing anterior (se houver)
    try {
      if (Location.stopGeofencingAsync) {
        await Location.stopGeofencingAsync(GEOFENCE_TASK_NAME);
      }
    } catch (e) {
      // ignora se não estava iniciado
    }
    await Location.startGeofencingAsync(GEOFENCE_TASK_NAME, expoRegions);
    registeredRegions = regions;
    console.info(`[geofence] iniciado: ${regions.length} regiões`);
  } catch (e) {
    console.error('[geofence] falha ao iniciar:', e);
    throw e;
  }
}

export async function stopGeofencing() {
  try {
    // Garante que os módulos estão carregados
    await loadModules();

    if (Location && Location.stopGeofencingAsync) {
      await Location.stopGeofencingAsync(GEOFENCE_TASK_NAME);
    }
    registeredRegions = [];
    console.info('[geofence] parado');
  } catch (e) {
    console.warn('[geofence] falha ao parar:', e);
  }
}

export function getRegisteredRegions() {
  return registeredRegions;
}

export default {
  startGeofencing,
  stopGeofencing,
  getRegisteredRegions,
};
