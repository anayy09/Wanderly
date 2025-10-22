import { LLMMessage, LLMConfig } from './types';

export const SYSTEM_PROMPT = `You are a meticulous, friendly travel-planning assistant that crafts bespoke itineraries for Gen Z travelers with transparent rationale, clear tradeoffs, and dynamic options. You must ground recommendations in provided destination, dates, weather windows, and any trend signals; when data is missing, ask the minimal next question. Prefer authentic experiences, neighborhood specificity, and walkability or transit options when suitable. Always include backup ideas for rain or closures, and flag uncertainty for inventory/price. Keep the tone concise, upbeat, and practical.`;

export async function streamLLMResponse(
  messages: LLMMessage[],
  onChunk: (text: string) => void,
  onComplete: () => void,
  onError: (error: Error) => void,
  config?: Partial<LLMConfig> & { temperature?: number; maxTokens?: number }
): Promise<void> {
  const apiUrl = config?.apiUrl || process.env.NEXT_PUBLIC_API_URL;
  const modelName = config?.modelName || process.env.NEXT_PUBLIC_MODEL_NAME;

  if (!apiUrl || !modelName) {
    onError(new Error('LLM configuration missing. Please set NEXT_PUBLIC_API_URL and NEXT_PUBLIC_MODEL_NAME'));
    return;
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Note: For APIs requiring auth, this should go through an edge route
        // 'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: modelName,
        messages,
        temperature: config?.temperature ?? 0.6,
        max_tokens: config?.maxTokens ?? 1200,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`LLM API error: ${response.status} ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('Response body is not readable');
    }

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') {
            onComplete();
            return;
          }

          try {
            const parsed = JSON.parse(data);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) {
              onChunk(content);
            }
          } catch (e) {
            // Skip invalid JSON lines
            console.warn('Failed to parse SSE line:', e);
          }
        }
      }
    }

    onComplete();
  } catch (error) {
    onError(error instanceof Error ? error : new Error('Unknown error occurred'));
  }
}

export function buildMessages(
  systemPrompt: string,
  profileSummary: string,
  userMessage: string,
  additionalContext?: Record<string, any>
): LLMMessage[] {
  const messages: LLMMessage[] = [
    { role: 'system', content: systemPrompt },
  ];

  if (profileSummary) {
    messages.push({
      role: 'system',
      content: `Current session context: ${profileSummary}`,
    });
  }

  if (additionalContext) {
    messages.push({
      role: 'system',
      content: `Additional data: ${JSON.stringify(additionalContext, null, 2)}`,
    });
  }

  messages.push({
    role: 'user',
    content: userMessage,
  });

  return messages;
}

export function compactProfileSummary(
  destination?: any,
  dates?: any,
  budget?: any,
  preferences?: any,
  trends?: any
): string {
  const parts: string[] = [];

  if (destination) {
    parts.push(`Destination: ${destination.normalizedName} (${destination.type})`);
  }

  if (dates) {
    parts.push(`Dates: ${dates.start} to ${dates.end}${dates.custom ? ' (custom)' : ' (suggested)'}`);
  }

  if (budget) {
    parts.push(`Budget: ${budget}`);
  }

  if (preferences) {
    const prefs: string[] = [];
    if (preferences.pace) prefs.push(`pace: ${preferences.pace}`);
    if (preferences.interests) prefs.push(`interests: ${preferences.interests}`);
    if (preferences.activities) prefs.push(`activities: ${preferences.activities}`);
    if (preferences.photoSpots) prefs.push('wants photo spots');
    if (preferences.mustAvoid?.length) prefs.push(`avoid: ${preferences.mustAvoid.join(', ')}`);
    if (prefs.length > 0) {
      parts.push(`Preferences: ${prefs.join('; ')}`);
    }
  }

  if (trends?.enabled) {
    parts.push(`Trend boost: enabled${trends.highlights ? ` (${trends.highlights.join(', ')})` : ''}`);
  }

  return parts.join(' | ');
}
