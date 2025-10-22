import { TrendsFetchParams, TrendsResponse } from './types';

// TODO: Integrate with actual trends API (Google Trends, social media APIs, etc.)
// For MVP, this is a stub that returns mock data

export async function fetchTrends(params: TrendsFetchParams): Promise<TrendsResponse> {
  // Stub implementation - returns mock trending data
  console.log('Trends fetch stubbed for:', params);

  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Mock response
  return {
    trends: [
      { keyword: 'sustainable travel', normalizedValue: 85, rising: true },
      { keyword: 'local cuisine tours', normalizedValue: 72, rising: true },
      { keyword: 'hiking trails', normalizedValue: 68, rising: false },
    ],
  };
}

export function isTrendsAvailable(): boolean {
  // Return false for MVP, true when real integration is added
  return false;
}
