import React, { createContext, useState, useEffect, ReactNode } from 'react';
import * as Location from 'expo-location';
import RiskZoneService from '../services/RiskZoneService';
import AlertService from '../services/AlertService';

// Define o formato dos dados que nosso contexto irá fornecer
interface LocationContextType {
  location: Location.LocationObject | null;
  errorMsg: string | null;
  loading: boolean;
}

// Cria o Contexto
export const LocationContext = createContext<LocationContextType | null>(null);

// Cria o "Provedor" do Contexto. Ele conterá toda a lógica.
export const LocationProvider = ({ children }: { children: ReactNode }) => {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Função anónima auto-executável para lidar com a lógica assíncrona
    (async () => {
      try {
        // 1. Pede permissão ao usuário para aceder à localização
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Permissão para aceder à localização foi negada.');
          setLoading(false);
          return;
        }

        // 2. Verifica se os serviços de localização estão habilitados
        const enabled = await Location.hasServicesEnabledAsync();
        if (!enabled) {
          setErrorMsg('Os serviços de localização estão desativados. Por favor, ative o GPS do seu dispositivo.');
          setLoading(false);
          return;
        }

        // 3. Obtém a localização atual do usuário
        let currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
          mayShowUserSettingsDialog: true
        });
        
        setLocation(currentLocation);

        // 4. Inicia o monitoramento de alertas
        await AlertService.startMonitoring(
          currentLocation.coords.latitude,
          currentLocation.coords.longitude
        );

        // 5. Solicita permissão de localização em background quando possível
        try {
          const bg = await Location.requestBackgroundPermissionsAsync();
          if (bg.status === 'granted') {
            // Define algumas zonas de risco iniciais próximas à localização atual (exemplo)
            const { latitude, longitude } = currentLocation.coords;
            const sampleZones = [
              {
                identifier: 'zona_local_1',
                latitude: latitude + 0.007,
                longitude: longitude + 0.007,
                radius: 800
              },
              {
                identifier: 'zona_local_2',
                latitude: latitude - 0.006,
                longitude: longitude - 0.004,
                radius: 600
              },
              {
                identifier: 'zona_local_3',
                latitude: latitude + 0.01,
                longitude: longitude - 0.005,
                radius: 1000
              }
            ];

            // start geofencing (TaskManager task defined in RiskZoneService)
            try {
              await RiskZoneService.startGeofencing(sampleZones);
            } catch (e) {
              console.warn('[location] não foi possível iniciar geofencing:', e);
            }
          } else {
            console.info('[location] permissão background não concedida; geofencing não iniciado.');
          }
        } catch (e) {
          console.warn('[location] falha ao solicitar permissão background:', e);
        }

      } catch (error) {
        console.error("Erro detalhado ao obter localização:", error);
        setErrorMsg('Não foi possível obter a localização. Verifique se o GPS está ativo e se você está em um local com boa cobertura.');
      } finally {
        setLoading(false);
      }
    })();
  }, []); // O array vazio [] garante que este efeito rode apenas uma vez

  const value = { location, errorMsg, loading };

  return (
    <LocationContext.Provider value={value}>
      {children}
    </LocationContext.Provider>
  );
};