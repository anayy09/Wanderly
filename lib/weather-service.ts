import { WeatherFetchParams, WeatherResponse, DailyWeather } from './types';

const OPEN_METEO_BASE = 'https://api.open-meteo.com/v1/forecast';

export async function fetchWeather(params: WeatherFetchParams): Promise<DailyWeather[]> {
  const { lat, lon, start, end } = params;
  
  const url = new URL(OPEN_METEO_BASE);
  url.searchParams.set('latitude', lat.toString());
  url.searchParams.set('longitude', lon.toString());
  url.searchParams.set('start_date', start);
  url.searchParams.set('end_date', end);
  url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,precipitation_probability_max,windspeed_10m_max');
  url.searchParams.set('timezone', 'auto');

  try {
    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data: WeatherResponse = await response.json();
    
    return data.daily.time.map((date, index) => ({
      date,
      tmin: data.daily.temperature_2m_min[index],
      tmax: data.daily.temperature_2m_max[index],
      precipProb: data.daily.precipitation_probability_max[index] || 0,
      wind: data.daily.windspeed_10m_max[index],
      comfortScore: calculateComfortScore(
        data.daily.temperature_2m_min[index],
        data.daily.temperature_2m_max[index],
        data.daily.precipitation_probability_max[index] || 0,
        data.daily.windspeed_10m_max[index]
      ),
    }));
  } catch (error) {
    console.error('Failed to fetch weather:', error);
    throw error;
  }
}

function calculateComfortScore(
  tmin: number,
  tmax: number,
  precipProb: number,
  wind: number
): number {
  // Comfort scoring: 0-100
  let score = 100;

  const avgTemp = (tmin + tmax) / 2;
  
  // Temperature comfort (optimal: 18-25°C)
  if (avgTemp < 10 || avgTemp > 30) {
    score -= 30;
  } else if (avgTemp < 15 || avgTemp > 28) {
    score -= 15;
  } else if (avgTemp < 18 || avgTemp > 25) {
    score -= 5;
  }

  // Precipitation penalty
  if (precipProb > 70) {
    score -= 25;
  } else if (precipProb > 40) {
    score -= 15;
  } else if (precipProb > 20) {
    score -= 5;
  }

  // Wind penalty
  if (wind > 40) {
    score -= 20;
  } else if (wind > 25) {
    score -= 10;
  }

  return Math.max(0, Math.min(100, score));
}

export function analyzeWeatherWindows(
  dailyWeather: DailyWeather[],
  windowSizeDays: number = 7
): Array<{ start: string; end: string; avgScore: number; avgTemp: number; precipProb: number }> {
  const windows: Array<{ start: string; end: string; avgScore: number; avgTemp: number; precipProb: number }> = [];

  for (let i = 0; i <= dailyWeather.length - windowSizeDays; i++) {
    const window = dailyWeather.slice(i, i + windowSizeDays);
    const avgScore = window.reduce((sum, day) => sum + day.comfortScore, 0) / windowSizeDays;
    const avgTemp = window.reduce((sum, day) => sum + (day.tmin + day.tmax) / 2, 0) / windowSizeDays;
    const precipProb = window.reduce((sum, day) => sum + day.precipProb, 0) / windowSizeDays;

    windows.push({
      start: window[0].date,
      end: window[window.length - 1].date,
      avgScore,
      avgTemp,
      precipProb,
    });
  }

  return windows.sort((a, b) => b.avgScore - a.avgScore);
}
