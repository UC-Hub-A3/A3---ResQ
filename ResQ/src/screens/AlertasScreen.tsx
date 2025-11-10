import React, { useContext, useEffect, useState, useRef } from 'react';
import * as Location from 'expo-location';
import { StyleSheet, View, Text, ScrollView, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5 } from '@expo/vector-icons';
import { AlertContext } from '../context/AlertContext';
import { LocationContext } from '../context/LocationContext';
import { getCurrentWeather, getWeatherAlerts } from '../api/OpenMeteoService';
import type { WeatherData } from '../api/OpenMeteoService';
import type { DisasterAlert } from '../types/AlertTypes';
import { useFocusEffect } from '@react-navigation/native';
import { requestNotificationPermissions, sendLocalNotificationUnique } from '../services/NotificationService';

// Flag em nível de módulo: enviar resumo apenas uma vez por execução do app
let appLaunchSummarySent = false;

export default function AlertasScreen() {
  const alertContext = useContext(AlertContext);
  const locationContext = useContext(LocationContext);
  const scrollViewRef = useRef<ScrollView>(null);

  const [loadingLocal, setLoadingLocal] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [localAlerts, setLocalAlerts] = useState<DisasterAlert[]>([]);
  const sentNotificationRef = useRef(false);

  const fetchLocalWeather = async () => {
    if (!locationContext?.location) return;
    try {
      const { coords } = locationContext.location;
      const [weather, alerts] = await Promise.all([
        getCurrentWeather(coords.latitude, coords.longitude),
        getWeatherAlerts(coords.latitude, coords.longitude)
      ]);
      setWeatherData(weather);
      setLocalAlerts(alerts);
    } catch (error) {
      console.error('Erro ao buscar dados locais do Open-Meteo:', error);
    } finally {
      setLoadingLocal(false);
      setRefreshing(false);
    }
  };

  const translateWeather = (desc: string) => {
    if (!desc) return '';
    const d = desc.toLowerCase();
    if (d.includes('clear')) return 'Céu limpo';
    if (d.includes('partly') || d.includes('partly cloudy')) return 'Parcialmente nublado';
    if (d.includes('cloud') && d.includes('scattered')) return 'Nuvens dispersas';
    if (d.includes('cloud') && !d.includes('scattered')) return 'Nublado';
    if (d.includes('overcast')) return 'Encoberto';
    if (d.includes('fog') || d.includes('mist')) return 'Neblina';
    if (d.includes('drizzle')) return 'Chuvisco';
    if (d.includes('rain')) return 'Chuva';
    if (d.includes('snow')) return 'Neve';
    if (d.includes('thunder')) return 'Trovoada';
    return desc;
  };

  const isPositiveWeather = (desc: string) => {
    if (!desc) return false;
    const d = desc.toLowerCase();
    // Positivo quando o céu está limpo, parcialmente nublado ou com nuvens dispersas.
    return d.includes('clear') || d.includes('partly') || d.includes('scattered') || d.includes('few');
  };

  useEffect(() => {
    fetchLocalWeather();
  }, [locationContext?.location]);

  // Mantém o comportamento original de rolar para o topo quando a tela recebe foco,
  // mas NÃO dispara o resumo de notificação a cada foco.
  useFocusEffect(
    React.useCallback(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      return () => {};
    }, [])
  );

  // Envia um único resumo em notificação uma vez por execução do app quando os dados estiverem disponíveis.
  useEffect(() => {
    const sendOnceIfNeeded = async () => {
      try {
        if (appLaunchSummarySent) return;
        if (alertContext?.loading || loadingLocal) return; // aguarde até que os dados estejam prontos

        // Crie conteúdo de notificações com base em alertas e informações meteorológicas.
        let title = 'Status da Região';
        let body = 'Nenhum alerta ativo no momento.';

        const alerts = Array.isArray(alertContext?.alerts) ? alertContext!.alerts : [];
        if (alerts.length > 0) {
          const top = alerts[0];
          const severityMap: Record<string, string> = {
            critical: '⚠️ Crítico',
            high: '🚨 Alto',
            medium: '⚡ Moderado',
            low: 'ℹ️ Baixo'
          };
          const sevLabel = top.severity ? (severityMap[String(top.severity)] || String(top.severity)) : '';
          title = `${alerts.length} alerta(s) ativos — ${top.title || 'Alerta'}`;
          body = `${sevLabel ? `${sevLabel} — ` : ''}${(top.description || '').slice(0, 220)}`;
        } else if (weatherData) {
          if (!isPositiveWeather(weatherData.description)) {
            title = 'Condições desfavoráveis';
            body = `${translateWeather(weatherData.description)} • ${Math.round(weatherData.temperature)}°C • Vento ${weatherData.windSpeed} km/h • Chuva ${weatherData.precipitationProbability}%`;
          } else {
            title = 'Condições estáveis';
            body = `${translateWeather(weatherData.description)} • ${Math.round(weatherData.temperature)}°C`;
          }
        }

        // Adicionar nome da localidade por meio de geocodificação reversa quando disponível
        let locality = '';
        try {
          const loc = locationContext?.location;
          if (loc) {
            const place = (await Location.reverseGeocodeAsync({ latitude: loc.coords.latitude, longitude: loc.coords.longitude }))[0];
            if (place) {
              locality = place.city || place.region || place.name || place.subregion || '';
            }
          }
        } catch (e) {
          // ignora falhas de geocodificação reversa
        }

        if (locality) {
          body = `${locality} — ${body}`;
        }

        await requestNotificationPermissions();
        const dedupKey = (alerts.length > 0 && alerts[0].id) ? `alert:${alerts[0].id}` : `summary:weather:${Math.round(weatherData?.temperature || 0)}:${translateWeather(weatherData?.description || '')}`;
        await sendLocalNotificationUnique(title, body, dedupKey);

        appLaunchSummarySent = true;
      } catch (e) {
        console.warn('[notificações] erro ao tentar enviar resumo de abertura:', e);
      }
    };

    sendOnceIfNeeded();
  // Queremos rodar quando esses dados estiverem disponíveis; o efeito pode ser executado várias vezes,
  // mas sendOnceIfNeeded fará early-return após enviar a notificação uma vez.
  }, [alertContext?.loading, loadingLocal, weatherData, alertContext?.alerts, locationContext?.location]);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    fetchLocalWeather();
  }, []);

  const renderContent = () => {
    if (alertContext?.loading || loadingLocal) {
      return (
        <Animatable.View animation="fadeIn" style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Animatable.Text animation="pulse" iterationCount="infinite" style={styles.loadingText}>
            Carregando informações...
          </Animatable.Text>
        </Animatable.View>
      );
    }

    if (alertContext?.error) {
      return (
        <Animatable.View animation="fadeIn" style={styles.errorContainer}>
          <FontAwesome5 name="exclamation-circle" size={50} color="#FF3B30" />
          <Text style={styles.errorText}>{alertContext.error}</Text>
        </Animatable.View>
      );
    }

  const alerts = Array.isArray(alertContext?.alerts) ? alertContext!.alerts : [];

  if (locationContext?.location && weatherData) {
      return (
        <View style={styles.contentContainer}>
          <Animatable.View animation="fadeInDown" delay={300}>
            <LinearGradient
              colors={isPositiveWeather(weatherData.description) ? ['#2ecc71', '#27ae60ff'] : ['#4c669f', '#3b5998', '#192f6a']}
              style={[styles.weatherContainer, isPositiveWeather(weatherData.description) ? styles.weatherPositive : styles.weatherAlert]}
            >
              <View style={styles.weatherHeaderRow}>
                <FontAwesome5 name={isPositiveWeather(weatherData.description) ? 'smile' : 'exclamation-triangle'} size={22} color="#fff" />
                <Text style={styles.weatherTitle}>Condições Atuais</Text>
              </View>
              <Text style={styles.weatherTemp}>{Math.round(weatherData.temperature)}°C</Text>
              <Text style={styles.weatherDesc}>{translateWeather(weatherData.description)}</Text>
              <View style={styles.weatherMetaRow}>
                <Text style={styles.weatherMeta}>Umidade: {weatherData.humidity}%</Text>
                <Text style={styles.weatherMeta}>Vento: {weatherData.windSpeed} km/h</Text>
                <Text style={styles.weatherMeta}>Chuva: {weatherData.precipitationProbability}%</Text>
              </View>
            </LinearGradient>
          </Animatable.View>

          <Animatable.View animation="fadeInUp" delay={400} style={styles.quickActionsRow}>
            <TouchableOpacity style={styles.quickAction}>
              <LinearGradient colors={['#ff9a9e', '#fecfef']} style={styles.quickActionCircle}>
                <FontAwesome5 name="share-alt" size={20} color="#8e44ad" />
              </LinearGradient>
              <Text style={styles.quickActionLabel}>Compartilhar localização</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickAction}>
              <LinearGradient colors={['#a1c4fd', '#c2e9fb']} style={styles.quickActionCircle}>
                <FontAwesome5 name="book-open" size={20} color="#2d6cdf" />
              </LinearGradient>
              <Text style={styles.quickActionLabel}>Guia rápido</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.quickAction}>
              <LinearGradient colors={['#f6d365', '#fda085']} style={styles.quickActionCircle}>
                <FontAwesome5 name="bell" size={20} color="#d35400" />
              </LinearGradient>
              <Text style={styles.quickActionLabel}>Enviar alerta</Text>
            </TouchableOpacity>
          </Animatable.View>

          <View style={styles.alertsContainer}>
            <Text style={styles.sectionTitle}>Alertas de Emergência</Text>
            {alerts.map((alert, index) => (
              <Animatable.View 
                key={index}
                animation="fadeInUp"
                delay={500 + (index * 150)}
                style={styles.alertCardWrapper}
              >
                <View style={styles.alertCardInner}>
                  <View style={[styles.alertSeverityPill, alert.severity === 'critical' ? styles.pillCritical : alert.severity === 'high' ? styles.pillHigh : styles.pillMedium]} />
                  <View style={styles.alertCardContent}>
                    <Text style={styles.alertCardTitle}>{alert.title || alert.description}</Text>
                    <Text style={styles.alertCardMeta}>{typeof alert.location === 'string' ? alert.location : 'Condição Atual'} • Agora</Text>
                    <Text numberOfLines={2} style={styles.alertCardDescription}>{alert.description}</Text>
                  </View>
                </View>
              </Animatable.View>
            ))}
            {(alerts.length === 0) && (
              <Animatable.View animation="fadeIn" delay={500} style={styles.noAlertsWrapper}>
                <FontAwesome5 name="check-circle" size={40} color="#00b894" />
                <Text style={styles.noAlertsMessage}>Nenhum alerta ativo no momento</Text>
                <Text style={styles.noAlertsSubMessage}>Sua região está segura</Text>
              </Animatable.View>
            )}

            {/* Novos cards de recursos abaixo dos alertas */}
            <View style={styles.resourcesContainer}>
              <Text style={styles.sectionTitle}>Recursos Úteis</Text>
              <View style={styles.resourceList}>
                <View style={styles.resourceCard}>
                  <FontAwesome5 name="route" size={20} color="#2ecc71" />
                  <Text style={styles.resourceTitle}>Plano de Evacuação</Text>
                </View>
                <View style={styles.resourceCard}>
                  <FontAwesome5 name="map-pin" size={20} color="#3498db" />
                  <Text style={styles.resourceTitle}>Abrigos Próximos</Text>
                </View>
                <View style={styles.resourceCard}>
                  <FontAwesome5 name="phone" size={20} color="#e74c3c" />
                  <Text style={styles.resourceTitle}>Contatos Úteis</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      );
    }

    return (
      <Animatable.View animation="fadeIn" style={styles.noAlertsContainer}>
        <FontAwesome5 name="cloud-sun" size={50} color="#8E8E93" />
        <Text style={styles.noAlertsText}>Não foi possível obter as condições do tempo.</Text>
      </Animatable.View>
    );
  };

  return (
    <ScrollView
      ref={scrollViewRef}
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <LinearGradient
        colors={['#13c8b5', '#13c8b5', '#6cf3d5']}
        style={styles.header}
      >
        <Animatable.Text animation="fadeInDown" style={styles.headerTitle}>
          Alertas Ativos
        </Animatable.Text>
      </LinearGradient>
      {renderContent()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa'
  },
  header: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center'
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 24
  },
  weatherContainer: {
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  weatherTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10
  },
  weatherTemp: {
    color: '#fff',
    fontSize: 48,
    fontWeight: 'bold',
    marginVertical: 5
  },
  weatherDesc: {
    color: '#fff',
    fontSize: 16,
    opacity: 0.9
  },
  quickActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingHorizontal: 4
  },
  actionCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 4,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d3436',
    marginTop: 8,
    textAlign: 'center'
  },
  actionSubtext: {
    fontSize: 12,
    color: '#636e72',
    textAlign: 'center',
    marginTop: 2
  },
  alertsContainer: {
    marginTop: 16,
    paddingHorizontal: 8
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2d3436',
    marginBottom: 16,
    marginLeft: 8
  },
  alertCardWrapper: {
    marginBottom: 12
  },
  noAlertsWrapper: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 24,
    marginTop: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22
  },
  noAlertsMessage: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2d3436',
    marginTop: 16,
    marginBottom: 8
  },
  noAlertsSubMessage: {
    fontSize: 14,
    color: '#636e72',
    textAlign: 'center'
  },
  alertCardInner: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 1.5
  },
  alertSeverityPill: {
    width: 8,
  },
  pillCritical: {
    backgroundColor: '#c0392b'
  },
  pillHigh: {
    backgroundColor: '#e67e22'
  },
  pillMedium: {
    backgroundColor: '#27ae60ff'
  },
  alertCardContent: {
    flex: 1,
    padding: 12
  },
  alertCardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2d3436'
  },
  alertCardMeta: {
    fontSize: 12,
    color: '#636e72',
    marginTop: 4
  },
  alertCardDescription: {
    fontSize: 14,
    color: '#444',
    marginTop: 6
  },
  resourcesContainer: {
    marginTop: 18,
    paddingHorizontal: 4
  },
  resourceList: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  resourceCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 6,
    alignItems: 'flex-start'
  },
  resourceTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2d3436',
    marginTop: 8
  },
  weatherPositive: {
    // additional tweaks for positive weather
  },
  weatherAlert: {
    // additional tweaks for alert weather
  },
  weatherHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6
  },
  weatherMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10
  },
  weatherMeta: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12
  },
  quickActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    marginTop: 6
  },
  quickAction: {
    flex: 1,
    alignItems: 'center'
  },
  quickActionCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center'
  },
  quickActionLabel: {
    fontSize: 12,
    color: '#2d3436',
    marginTop: 6,
    textAlign: 'center'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#007AFF'
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center'
  },
  noAlertsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50
  },
  noAlertsText: {
    marginTop: 10,
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center'
  }
});

