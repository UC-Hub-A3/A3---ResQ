import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Nota: não importamos 'expo-notifications' estaticamente para evitar que a
// inicialização do módulo dispare logs/erros no Expo Go sobre push remotos.
// Em vez disso usamos imports dinâmicos dentro das funções quando necessário.

import AsyncStorage from '@react-native-async-storage/async-storage';

async function getNotificationsModule(): Promise<any> {
  try {
  // Usa require para evitar gerar erros de TS sobre dynamic-import neste projeto
    // Suprimir temporariamente mensagens específicas do console ao executar dentro do Expo Go
    const isExpo = (typeof Constants !== 'undefined' && Constants?.appOwnership === 'expo');
    let origError: any = null;
    let origWarn: any = null;
    let origInfo: any = null;
    if (isExpo) {
      origError = console.error;
      origWarn = console.warn;
      origInfo = console.info;
      const filterKeywords = [
        'Android Push notifications (remote notifications) functionality provided by expo-notifications was removed',
        'expo-notifications'
      ];
      console.error = (...args: any[]) => {
        try {
          if (args && args[0] && typeof args[0] === 'string') {
            for (const k of filterKeywords) {
              if (args[0].includes(k)) return;
            }
          }
        } catch (e) {
          // fallthrough
        }
        origError.apply(console, args);
      };
      console.warn = (...args: any[]) => {
        try {
          if (args && args[0] && typeof args[0] === 'string') {
            for (const k of filterKeywords) {
              if (args[0].includes(k)) return;
            }
          }
        } catch (e) {}
        origWarn.apply(console, args);
      };
      console.info = (...args: any[]) => {
        try {
          if (args && args[0] && typeof args[0] === 'string') {
            for (const k of filterKeywords) {
              if (args[0].includes(k)) return;
            }
          }
        } catch (e) {}
        origInfo.apply(console, args);
      };
    }

    // @ts-ignore
    const mod = require('expo-notifications');

    // Defina o manipulador uma vez (pode ser chamado repetidamente com segurança).
    try {
      mod.setNotificationHandler({
        handleNotification: async () => ({
          // Inclua ambos os formatos para atender a diferentes versões/tipos de SDK
          shouldShowAlert: true,
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
    } catch (e) {
      // ignora erros do handler
    }

    // restaurar
    if (isExpo) {
      console.error = origError;
      console.warn = origWarn;
      console.info = origInfo;
    }

    return mod;
  } catch (e) {
    // Se o require falhar (muito incomum), retorna null e os chamadores devem tratar isso.
    console.warn('[notificações] não foi possível carregar módulo expo-notifications:', e);
    return null;
  }
}

// 1. Função para pedir permissão
export async function requestNotificationPermissions() {
  const Notifications = await getNotificationsModule();
  if (!Notifications) {
    // Se não foi possível carregar o módulo, informa e segue sem bloquear o app.
    console.warn('[notificações] módulo expo-notifications indisponível; pulando verificação de permissões.');
    return true;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Permissão de notificação negada!');
    return false;
  }

  // Configuração específica para Android
  if (Platform.OS === 'android') {
    try {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    } catch (e) {
      console.warn('[notificações] falha ao criar canal Android:', e);
    }
  }
  
  // Se estiver rodando no Expo Go, informe de forma amigável (sem quebrar fluxo)
  // e retorne normalmente: o app ainda pode usar notificações locais.
  try {
    if (Constants.appOwnership === 'expo') {
      console.info('[notificações] Executando no Expo Go: notificações remotas (push) NÃO funcionam aqui.');
      console.info('[notificações] Para testar push remotos use um development build (expo-dev-client) ou um build standalone.');
    }
  } catch (e) {
    // ignora se Constants não estiver disponível
  }
  
  return true;
}

// Função para disparar uma notificação local
export async function sendLocalNotification(title: string, body: string) {
  const Notifications = await getNotificationsModule();
  if (!Notifications) {
    console.warn('[notificações] não foi possível enviar notificação local (módulo indisponível)');
    return;
  }

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `🚨 Alerta ResQ: ${title}`,
        body: body,
      },
      trigger: null, // Dispara imediatamente
    });
  } catch (e) {
    console.error('[notificações] erro ao agendar notificação local:', e);
  }
}

// Dedup helper: evita enviar notificações idênticas repetidas vezes em curto período.
const DEDUP_WINDOW_MS = 60 * 1000; // 1 minuto
const STORAGE_PREFIX = '@resq:recentNotification:';

async function getLastNotificationTime(dedupKey: string): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_PREFIX + dedupKey);
    if (!raw) return 0;
    const n = parseInt(raw, 10);
    return isNaN(n) ? 0 : n;
  } catch (e) {
    return 0;
  }
}

async function setLastNotificationTime(dedupKey: string, ts: number) {
  try {
    await AsyncStorage.setItem(STORAGE_PREFIX + dedupKey, String(ts));
  } catch (e) {
    // ignora
  }
}

export async function sendLocalNotificationUnique(title: string, body: string, key?: string) {
  try {
    const dedupKey = (key || `${title}::${body}`).replace(/\s+/g, '_').slice(0, 200);
    const now = Date.now();
    const last = await getLastNotificationTime(dedupKey);
    if (now - last < DEDUP_WINDOW_MS) {
      // Já enviamos recentemente
      console.info('[notificações] notificação duplicada suprimida:', title);
      return;
    }

    await sendLocalNotification(title, body);
    await setLastNotificationTime(dedupKey, now);
  } catch (e) {
    console.warn('[notificações] falha em sendLocalNotificationUnique:', e);
  }
}

// 3. Função segura para registrar token de push remoto.
// Retorna o token Expo push (string) quando disponível, ou null quando
// rodando no Expo Go (onde push remotos não funcionam).
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  // Se estivermos no Expo Go, não tentamos obter o token remoto.
  try {
    if (Constants.appOwnership === 'expo') {
      console.info('[notificações] Pulando registro de push (Expo Go detectado).');
      return null;
    }
  } catch (e) {
    // se Constants não estiver disponível, seguimos tentando
  }

  // Pedir permissão primeiro
  const permissionGranted = await requestNotificationPermissions();
  if (!permissionGranted) return null;
  const Notifications = await getNotificationsModule();
  if (!Notifications) {
    return null;
  }

  try {
    const tokenResponse = await Notifications.getExpoPushTokenAsync();
    // tokenResponse tem forma { data: string }
    // @ts-ignore - runtime shape
    return tokenResponse.data || null;
  } catch (error) {
    console.error('[notificações] Erro ao obter Expo push token:', error);
    return null;
  }
}