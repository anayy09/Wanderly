// Session state types
export interface Destination {
  name: string;
  normalizedName: string;
  lat: number;
  lon: number;
  type: 'city' | 'country' | 'region' | 'island';
  alternatives?: string[];
}

export interface WeatherWindow {
  startDate: string;
  endDate: string;
  avgTemp: number;
  precipProb: number;
  comfortScore: number;
  reasoning?: string;
}

export interface DailyWeather {
  date: string;
  tmin: number;
  tmax: number;
  precipProb: number;
  wind: number;
  comfortScore: number;
}

export type BudgetMode = 'backpacking' | 'balanced' | 'luxury' | 'business';

export interface BudgetConstraints {
  lodging: string;
  transit: string;
  activities: string;
}

export interface UserPreferences {
  pace?: 'relaxed' | 'moderate' | 'packed';
  interests?: 'nightlife' | 'culture' | 'balanced';
  activities?: 'outdoors' | 'food' | 'mixed';
  photoSpots?: boolean;
  accessibility?: string[];
  mustAvoid?: string[];
}

export interface TrendData {
  enabled: boolean;
  highlights?: string[];
  risingInterests?: Array<{ keyword: string; value: number }>;
}

export interface SessionState {
  destination?: Destination;
  suggestedWindows?: WeatherWindow[];
  chosenDates?: {
    start: string;
    end: string;
    custom: boolean;
  };
  budgetMode?: BudgetMode;
  budgetConstraints?: BudgetConstraints;
  preferences?: UserPreferences;
  trends?: TrendData;
  compactProfile?: string;
  currentStep: number;
}

// LLM types
export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMRequest {
  messages: LLMMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

export interface LLMConfig {
  apiUrl: string;
  modelName: string;
}

// Itinerary types
export interface TimeBlock {
  time: string;
  activity: string;
  location: string;
  duration: string;
  reasoning: string;
  alternatives?: string[];
  backupPlan?: string;
  bookingInfo?: {
    name: string;
    area: string;
    id?: string;
    requiresVerification: boolean;
  };
}

export interface DayPlan {
  day: number;
  date: string;
  theme?: string;
  timeBlocks: TimeBlock[];
  weatherConsiderations?: string;
  alternates?: string[];
}

export interface Itinerary {
  destination: string;
  dates: string;
  budget: BudgetMode;
  days: DayPlan[];
  generalNotes?: string[];
}

// Weather API types
export interface WeatherFetchParams {
  lat: number;
  lon: number;
  start: string;
  end: string;
}

export interface WeatherResponse {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    windspeed_10m_max: number[];
  };
}

// Trends API types (stub for future)
export interface TrendsFetchParams {
  keywords: string[];
  region?: string;
  timeframe?: string;
}

export interface TrendsResponse {
  trends: Array<{
    keyword: string;
    normalizedValue: number;
    rising: boolean;
  }>;
}
