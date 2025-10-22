'use client';

import { useState, useEffect, useCallback } from 'react';
import { Destination, WeatherWindow, DailyWeather } from '@/lib/types';
import { fetchWeather, analyzeWeatherWindows } from '@/lib/weather-service';
import { streamLLMResponse, buildMessages, SYSTEM_PROMPT } from '@/lib/llm-service';
import Button from '@/components/Button';
import StreamingText from '@/components/StreamingText';

interface DateStepProps {
  destination: Destination;
  onComplete: (dates: { start: string; end: string; custom: boolean }) => void;
  initialValue?: { start: string; end: string; custom: boolean };
}

export default function DateStep({ destination, onComplete, initialValue }: DateStepProps) {
  const [weatherData, setWeatherData] = useState<DailyWeather[]>([]);
  const [suggestedWindows, setSuggestedWindows] = useState<any[]>([]);
  const [llmResponse, setLlmResponse] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState('');
  const [customMode, setCustomMode] = useState(false);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const loadWeatherAndSuggest = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Fetch 6 months of weather forecast data
      const today = new Date();
      const sixMonthsLater = new Date(today);
      sixMonthsLater.setMonth(sixMonthsLater.getMonth() + 6);

      const weather = await fetchWeather({
        lat: destination.lat,
        lon: destination.lon,
        start: today.toISOString().split('T')[0],
        end: sixMonthsLater.toISOString().split('T')[0],
      });

      setWeatherData(weather);

      // Analyze windows
      const windows = analyzeWeatherWindows(weather, 7);
      setSuggestedWindows(windows.slice(0, 3));

      // Get LLM recommendation
      setIsStreaming(true);
      const messages = buildMessages(
        SYSTEM_PROMPT,
        `Destination: ${destination.normalizedName}`,
        `Based on the weather data for ${destination.normalizedName}, suggest the best travel windows. Here are the top 3 weather windows by comfort score: ${JSON.stringify(windows.slice(0, 3), null, 2)}. Explain why each window is good or what tradeoffs exist.`,
        { weather: windows.slice(0, 3) }
      );

      let fullResponse = '';
      await streamLLMResponse(
        messages,
        (chunk) => {
          fullResponse += chunk;
          setLlmResponse(fullResponse);
        },
        () => {
          setIsStreaming(false);
          setIsLoading(false);
        },
        (err) => {
          setError(err.message);
          setIsStreaming(false);
          setIsLoading(false);
        }
      );
    } catch (err: any) {
      setError(err.message);
      setIsLoading(false);
    }
  }, [destination]);

  useEffect(() => {
    loadWeatherAndSuggest();
  }, [loadWeatherAndSuggest]);

  const handleSelectWindow = (window: any) => {
    onComplete({
      start: window.start,
      end: window.end,
      custom: false,
    });
  };

  const handleCustomSubmit = () => {
    if (!customStart || !customEnd) return;
    onComplete({
      start: customStart,
      end: customEnd,
      custom: true,
    });
  };

  if (isLoading && !llmResponse) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">
          Analyzing weather patterns for {destination.normalizedName}...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
        When should you visit {destination.normalizedName}?
      </h2>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        Based on weather patterns, here are the best times to travel.
      </p>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 mb-4">
          {error}
        </div>
      )}

      {llmResponse && (
        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4 mb-6 border border-purple-200 dark:border-purple-800">
          <StreamingText 
            content={llmResponse} 
            isStreaming={isStreaming} 
            className="text-gray-800 dark:text-gray-200 text-sm"
          />
        </div>
      )}

      {!customMode && suggestedWindows.length > 0 && (
        <div className="space-y-4 mb-6">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Suggested travel windows:
          </h3>
          {suggestedWindows.map((window, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectWindow(window)}
              className="w-full p-4 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-400 rounded-lg text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600"
            >
              <div className="flex justify-between items-start mb-2">
                <div className="font-semibold text-gray-900 dark:text-white">
                  Option {idx + 1}: {new Date(window.start).toLocaleDateString()} - {new Date(window.end).toLocaleDateString()}
                </div>
                <div className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded text-xs font-medium">
                  {window.avgScore.toFixed(0)}% comfort
                </div>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Avg temp: {window.avgTemp.toFixed(1)}°C • Rain chance: {window.precipProb.toFixed(0)}%
              </div>
            </button>
          ))}
        </div>
      )}

      {customMode && (
        <div className="space-y-4 mb-6">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Choose your own dates:
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:border-purple-500 focus:outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                End Date
              </label>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:border-purple-500 focus:outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
          </div>
          <Button onClick={handleCustomSubmit} disabled={!customStart || !customEnd} className="w-full">
            Continue with Custom Dates
          </Button>
        </div>
      )}

      <button
        onClick={() => setCustomMode(!customMode)}
        className="text-purple-600 dark:text-purple-400 hover:underline text-sm"
      >
        {customMode ? '← Back to suggestions' : 'Or choose custom dates →'}
      </button>
    </div>
  );
}
