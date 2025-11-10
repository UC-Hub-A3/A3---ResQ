import { DisasterAlert, AlertSeverity } from '../types/AlertTypes';

interface OpenMeteoAlert {
  start_time: string[];
  end_time: string[];
  alert_type: string[];
  severity: string[];
  description: string[];
}

interface OpenMeteoResponse {
  elevation: number;
  generationtime_ms: number;
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  alerts?: OpenMeteoAlert;
}

const OPEN_METEO_URL = 'https://api.open-meteo.com/v1';

const getWeatherDescription = (weatherCode: number): string => {
  // WMO Weather interpretation codes (WW)
  // https://open-meteo.com/en/docs
  const weatherCodes: { [key: number]: string } = {
    0: 'Clear',
    1: 'Partly Cloudy',
    2: 'Cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Depositing Rime Fog',
    51: 'Light Drizzle',
    53: 'Moderate Drizzle',
    55: 'Dense Drizzle',
    56: 'Light Freezing Drizzle',
    57: 'Dense Freezing Drizzle',
    61: 'Light Rain',
    63: 'Moderate Rain',
    65: 'Heavy Rain',
    66: 'Light Freezing Rain',
    67: 'Heavy Freezing Rain',
    71: 'Light Snow',
    73: 'Moderate Snow',
    75: 'Heavy Snow',
    77: 'Snow Grains',
    80: 'Light Rain Showers',
    81: 'Moderate Rain Showers',
    82: 'Violent Rain Showers',
    85: 'Light Snow Showers',
    86: 'Heavy Snow Showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with Light Hail',
    99: 'Thunderstorm with Heavy Hail'
  };
  
  return weatherCodes[weatherCode] || 'Unknown';
};

const mapSeverity = (severity: string): AlertSeverity => {
  switch (severity.toLowerCase()) {
    case 'extreme':
      return 'critical';
    case 'severe':
      return 'high';
    case 'moderate':
      return 'medium';
    default:
      return 'low';
  }
};

const getRecommendations = (alertType: string): string[] => {
  const recommendations: Record<string, string[]> = {
    'rain_flood': [
      'Evite áreas sujeitas a alagamentos',
      'Não atravesse ruas alagadas',
      'Mantenha-se em local seguro',
      'Fique atento aos alertas da Defesa Civil'
    ],
    'thunderstorm': [
      'Evite áreas abertas',
      'Mantenha distância de objetos metálicos',
      'Desligue aparelhos elétricos',
      'Procure abrigo em local seguro'
    ],
    'wind': [
      'Evite áreas com árvores ou estruturas soltas',
      'Mantenha-se em local abrigado',
      'Verifique a fixação de objetos externos',
      'Esteja preparado para possíveis quedas de energia'
    ],
    'heat': [
      'Mantenha-se hidratado',
      'Evite exposição ao sol nas horas mais quentes',
      'Use protetor solar',
      'Procure ambientes frescos e ventilados'
    ],
    'cold': [
      'Vista-se adequadamente',
      'Evite exposição prolongada ao frio',
      'Mantenha-se aquecido',
      'Proteja as extremidades do corpo'
    ]
  };

  // Tenta encontrar recomendações específicas ou retorna recomendações genéricas
  return recommendations[alertType.toLowerCase()] || [
    'Fique atento às atualizações meteorológicas',
    'Siga as orientações da Defesa Civil',
    'Mantenha-se em local seguro',
    'Prepare-se para possíveis emergências'
  ];
};

export interface WeatherData {
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
  precipitationProbability: number;
}

export const getCurrentWeather = async (latitude: number, longitude: number): Promise<WeatherData> => {
  try {
    const url = `${OPEN_METEO_URL}/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,precipitation_probability,windspeed_10m`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Erro na API Open-Meteo: ${response.status}`);
    }

    const data = await response.json();
    
    // Pega o índice da hora atual
    const currentHour = new Date().getHours();
    
    return {
      temperature: Math.round(data.current_weather.temperature),
      description: getWeatherDescription(data.current_weather.weathercode),
      humidity: data.hourly.relativehumidity_2m[currentHour],
      windSpeed: Math.round(data.current_weather.windspeed),
      precipitationProbability: data.hourly.precipitation_probability[currentHour]
    };
  } catch (error) {
    console.error('Erro ao buscar dados meteorológicos:', error);
    throw error;
  }
};

export const getWeatherAlerts = async (latitude: number, longitude: number): Promise<DisasterAlert[]> => {
  try {
    const url = `${OPEN_METEO_URL}/forecast?latitude=${latitude}&longitude=${longitude}&daily=weathercode&timezone=auto&forecast_days=1&current_weather=true&past_days=0&alerts=1`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Erro na API Open-Meteo: ${response.status}`);
    }

    const data: OpenMeteoResponse = await response.json();
    
    if (!data.alerts || !Array.isArray(data.alerts.alert_type) || !data.alerts.alert_type.length) {
      return [];
    }

    return data.alerts.alert_type.map((type, index) => ({
      id: `openmeteo_${new Date(data.alerts!.start_time[index]).getTime()}`,
      type: type,
      severity: mapSeverity(data.alerts!.severity[index]),
      title: type.replace('_', ' ').toUpperCase(),
      description: data.alerts!.description[index],
      location: {
        lat: data.latitude,
        lon: data.longitude,
        name: data.timezone
      },
      timestamp: new Date(data.alerts!.start_time[index]),
      expiresAt: new Date(data.alerts!.end_time[index]),
      source: 'OPENWEATHER',
      recommendations: getRecommendations(type)
    }));

  } catch (error) {
    console.error('Erro ao buscar alertas do Open-Meteo:', error);
    return [];
  }
};