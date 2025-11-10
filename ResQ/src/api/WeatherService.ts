import { OPENWEATHER_API_KEY } from '@env';
import { DisasterAlert, AlertSeverity } from '../types/AlertTypes';

const OPENWEATHER_URL = 'https://api.openweathermap.org/data/2.5';

interface WeatherCache {
  data: DisasterAlert[];
  timestamp: number;
}

const cache: Record<string, WeatherCache> = {};
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

interface WeatherCondition {
  id: number;
  main: string;
  description: string;
  icon: string;
}

const mapSeverity = (weatherId: number): AlertSeverity => {
  // Mapeia códigos de condição do OpenWeather para uma severidade simplificada
  if (weatherId >= 200 && weatherId < 300) return 'high'; // Trovoada
  if (weatherId >= 300 && weatherId < 400) return 'low';  // Garoa
  if (weatherId >= 500 && weatherId < 600) return 'medium'; // Chuva
  if (weatherId >= 600 && weatherId < 700) return 'medium'; // Neve
  if (weatherId >= 700 && weatherId < 800) return 'high'; // Fenômenos atmosféricos (neblina, poeira...)
  if (weatherId === 800) return 'low'; // Céu limpo
  if (weatherId > 800) return 'low'; // Nuvens
  return 'medium';
};

const translateMainToPortuguese = (main: string): string => {
  if (!main) return main;
  const m = main.toLowerCase();
  if (m.includes('clear')) return 'Céu limpo';
  if (m.includes('cloud')) return 'Nublado';
  if (m.includes('rain')) return 'Chuva';
  if (m.includes('drizzle')) return 'Chuvisco';
  if (m.includes('thunder')) return 'Trovoada';
  if (m.includes('snow')) return 'Neve';
  if (m.includes('mist') || m.includes('fog')) return 'Neblina';
  if (m.includes('haze') || m.includes('smoke')) return 'Neblina/Poluição';
  return main;
};

const getWeatherRecommendations = (weatherId: number): string[] => {
  if (weatherId >= 200 && weatherId < 300) return [
    'Evite áreas abertas',
    'Mantenha distância de objetos metálicos',
    'Desligue aparelhos elétricos',
    'Procure abrigo em local seguro'
  ];
  if (weatherId >= 500 && weatherId < 600) return [
    'Evite áreas sujeitas a alagamentos',
    'Dirija com cautela',
    'Mantenha distância de encostas'
  ];
  if (weatherId >= 600 && weatherId < 700) return [
    'Vista-se adequadamente',
    'Evite exposição prolongada ao frio',
    'Dirija com extrema cautela'
  ];
  if (weatherId >= 700 && weatherId < 800) return [
    'Evite atividades ao ar livre',
    'Use máscara se necessário',
    'Mantenha-se hidratado'
  ];
  return [];
};

export const getWeatherByCoords = async (lat: number, lon: number): Promise<DisasterAlert[]> => {
  try {
    const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)}`;
    
    // Verifica o cache
    if (cache[cacheKey] && Date.now() - cache[cacheKey].timestamp < CACHE_DURATION) {
      return cache[cacheKey].data;
    }

    const url = `${OPENWEATHER_URL}/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&lang=pt_br&units=metric`;
    const response = await fetch(url);
    
    if (!response.ok) {
      const errorData = await response.json();
      console.error('Erro da API OpenWeather:', errorData);
      throw new Error(`Falha na API: ${response.status} - ${errorData.message}`);
    }
    
    const data = await response.json();
    
    // Transforma os dados do OpenWeather no formato DisasterAlert
  const alerts: DisasterAlert[] = Array.isArray(data.weather)
    ? data.weather.map((condition: WeatherCondition) => ({
        id: `${data.id}_${condition.id}`,
        type: condition.main,
        severity: mapSeverity(condition.id),
        // Usa título em português quando possível para evitar mostrar 'Clouds', 'Clear', etc.
        title: translateMainToPortuguese(condition.main),
        description: condition.description,
        location: {
          lat: data.coord.lat,
          lon: data.coord.lon,
          name: data.name
        },
        timestamp: new Date(),
        source: 'OPENWEATHER',
        recommendations: getWeatherRecommendations(condition.id)
      }))
    : [];

    // Atualiza o cache
    cache[cacheKey] = {
      data: alerts,
      timestamp: Date.now()
    };

    return Array.isArray(alerts) ? alerts : [];
  } catch (error) {
    console.error("Erro ao buscar dados do tempo:", error);
    throw error;
  }
};