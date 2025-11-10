import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { LocationContext } from './LocationContext';
import { getWeatherByCoords } from '../api/WeatherService';
import { DisasterAlert } from '../types/AlertTypes';
// 1. Importe os nossos novos serviços de notificação
import { requestNotificationPermissions, registerForPushNotificationsAsync } from '../services/NotificationService';

interface AlertContextType {
  alerts: DisasterAlert[];
  loading: boolean;
  error: string | null;
}

export const AlertContext = createContext<AlertContextType | null>(null);

export const AlertProvider = ({ children }: { children: ReactNode }) => {
  const locationContext = useContext(LocationContext);
  const [alerts, setAlerts] = useState<DisasterAlert[]>(Array.isArray([]) ? [] : []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 2. Usamos um estado para saber se a permissão foi dada
  const [notificationPermission, setNotificationPermission] = useState(false);

  // 3. Primeiro useEffect: Pedir permissão de notificação UMA VEZ
  useEffect(() => {
    (async () => {
      const granted = await requestNotificationPermissions();
      if (granted) {
        setNotificationPermission(true);
        // Tenta registrar para push remoto (retorna null no Expo Go)
        const token = await registerForPushNotificationsAsync();
        if (token) {
          console.info('[notificações] Expo push token obtido:', token);
          // Aqui você pode enviar o token para o seu servidor para push remotos
        } else {
          console.info('[notificações] Nenhum token de push remoto (provavelmente Expo Go).');
        }
      }
    })();
  }, []); // Array vazio, só roda uma vez

  // 4. Segundo useEffect: Lógica da API (como tínhamos antes)
  useEffect(() => {
    if (locationContext?.location) {
      setLoading(true);
      const { latitude, longitude } = locationContext.location.coords;
      
      getWeatherByCoords(latitude, longitude)
        .then(data => {
          setAlerts(Array.isArray(data) ? data : []);
          
          // 5. Notificações são centralizadas no AlertService (evita duplicação).
        })
        .catch(() => {
          setError('Não foi possível carregar os dados do tempo.');
        })
        .finally(() => {
          setLoading(false);
        });
    } else if (!locationContext?.loading && locationContext?.errorMsg) {
      setLoading(false);
      setError(locationContext.errorMsg); 
    }
  }, [locationContext, notificationPermission]); // Re-executa se a permissão mudar

  return (
    <AlertContext.Provider value={{ alerts, loading, error }}>
      {children}
    </AlertContext.Provider>
  );
};