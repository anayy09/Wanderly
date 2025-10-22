'use client';

import { useState } from 'react';
import { Destination } from '@/lib/types';
import { streamLLMResponse, buildMessages, SYSTEM_PROMPT } from '@/lib/llm-service';
import Button from '@/components/Button';
import StreamingText from '@/components/StreamingText';

interface DestinationStepProps {
  onComplete: (destination: Destination) => void;
  initialValue?: Destination;
}

export default function DestinationStep({ onComplete, initialValue }: DestinationStepProps) {
  const [input, setInput] = useState(initialValue?.name || '');
  const [response, setResponse] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState<Destination[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsLoading(true);
    setIsStreaming(true);
    setError('');
    setResponse('');
    setSuggestions([]);

    const messages = buildMessages(
      SYSTEM_PROMPT,
      '',
      `The user wants to travel to: "${input}". Please normalize this destination, provide its type (city/country/region/island), estimated coordinates, and suggest 1-2 alternatives if applicable. Respond in JSON format: {"name": "...", "normalizedName": "...", "lat": 0, "lon": 0, "type": "city|country|region|island", "alternatives": ["..."]}`
    );

    let fullResponse = '';

    await streamLLMResponse(
      messages,
      (chunk) => {
        fullResponse += chunk;
        setResponse(fullResponse);
      },
      () => {
        setIsStreaming(false);
        setIsLoading(false);
        
        // Try to parse the JSON response
        try {
          const jsonMatch = fullResponse.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            const destination: Destination = {
              name: input,
              normalizedName: parsed.normalizedName || parsed.name,
              lat: parsed.lat || 0,
              lon: parsed.lon || 0,
              type: parsed.type || 'city',
              alternatives: parsed.alternatives || [],
            };
            setSuggestions([destination]);
          }
        } catch (e) {
          console.error('Failed to parse destination response:', e);
          setError('Could not parse destination. Please try again.');
        }
      },
      (err) => {
        setIsStreaming(false);
        setIsLoading(false);
        setError(err.message);
      }
    );
  };

  const handleSelectDestination = (dest: Destination) => {
    onComplete(dest);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
        Where do you want to go?
      </h2>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        Enter a city, country, region, or island. We&apos;ll help you refine it.
      </p>

      <form onSubmit={handleSubmit} className="mb-6">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g., Tokyo, Bali, Iceland, Greek Islands..."
            className="flex-1 px-4 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg focus:border-purple-500 focus:outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            disabled={isLoading}
            aria-label="Destination input"
          />
          <Button type="submit" isLoading={isLoading} disabled={!input.trim()}>
            Find
          </Button>
        </div>
      </form>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 mb-4">
          {error}
        </div>
      )}

      {response && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4">
          <StreamingText content={response} isStreaming={isStreaming} className="text-gray-800 dark:text-gray-200 text-sm" />
        </div>
      )}

      {suggestions.length > 0 && !isStreaming && (
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
            Select your destination:
          </h3>
          {suggestions.map((dest, idx) => (
            <button
              key={idx}
              onClick={() => handleSelectDestination(dest)}
              className="w-full p-4 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 hover:border-purple-500 dark:hover:border-purple-400 rounded-lg text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-purple-600"
            >
              <div className="font-semibold text-gray-900 dark:text-white">
                {dest.normalizedName}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Type: {dest.type} • Coordinates: {dest.lat.toFixed(2)}, {dest.lon.toFixed(2)}
              </div>
              {dest.alternatives && dest.alternatives.length > 0 && (
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  Similar: {dest.alternatives.join(', ')}
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
