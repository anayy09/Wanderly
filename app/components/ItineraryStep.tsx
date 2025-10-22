'use client';

import { useState, useEffect, useCallback } from 'react';
import { SessionState, Itinerary, DayPlan } from '@/lib/types';
import { streamLLMResponse, buildMessages, SYSTEM_PROMPT, compactProfileSummary } from '@/lib/llm-service';
import Button from '@/components/Button';
import StreamingText from '@/components/StreamingText';

interface ItineraryStepProps {
  session: SessionState;
}

export default function ItineraryStep({ session }: ItineraryStepProps) {
  const [response, setResponse] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const generateItinerary = useCallback(async () => {
    setIsLoading(true);
    setIsStreaming(true);
    setError('');
    setResponse('');

    const profileSummary = compactProfileSummary(
      session.destination,
      session.chosenDates,
      session.budgetMode,
      session.preferences,
      session.trends
    );

    const tripDays = calculateDays(session.chosenDates?.start || '', session.chosenDates?.end || '');

    const messages = buildMessages(
      SYSTEM_PROMPT,
      profileSummary,
      `Generate a detailed ${tripDays}-day itinerary for this trip. For each day, provide:
      - A daily theme
      - 3-5 time blocks with specific activities, locations, and durations
      - Rationale for each choice
      - 1-2 alternatives per time block
      - Weather backup plans
      - Any bookable venues (mark as "requires verification")
      
      Format as a clear, readable day-by-day plan with headings and bullet points.`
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
      },
      (err) => {
        setError(err.message);
        setIsStreaming(false);
        setIsLoading(false);
      },
      { maxTokens: 3000 }
    );
  }, [session]);

  useEffect(() => {
    generateItinerary();
  }, [generateItinerary]);

  const handleCopy = () => {
    navigator.clipboard.writeText(response);
    alert('Itinerary copied to clipboard!');
  };

  const handleExport = () => {
    const blob = new Blob([response], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wanderly-itinerary-${session.destination?.normalizedName?.replace(/\s+/g, '-').toLowerCase()}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">
        Your Custom Itinerary
      </h2>
      <p className="text-gray-600 dark:text-gray-400 mb-6">
        {session.destination?.normalizedName} • {session.chosenDates && formatDateRange(session.chosenDates.start, session.chosenDates.end)}
      </p>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 mb-4">
          {error}
        </div>
      )}

      {isLoading && !response && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Crafting your personalized itinerary...
          </p>
        </div>
      )}

      {response && (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md mb-6 border border-gray-200 dark:border-gray-700">
            <StreamingText 
              content={response} 
              isStreaming={isStreaming} 
              className="prose prose-purple dark:prose-invert max-w-none text-gray-800 dark:text-gray-200"
            />
          </div>

          {!isStreaming && (
            <div className="flex gap-3 justify-center">
              <Button onClick={handleCopy} variant="outline">
                📋 Copy to Clipboard
              </Button>
              <Button onClick={handleExport} variant="secondary">
                💾 Export as Markdown
              </Button>
              <Button onClick={generateItinerary} variant="ghost">
                🔄 Regenerate
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function calculateDays(start: string, end: string): number {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diff = endDate.getTime() - startDate.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
}

function formatDateRange(start: string, end: string): string {
  const startDate = new Date(start);
  const endDate = new Date(end);
  return `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
}
