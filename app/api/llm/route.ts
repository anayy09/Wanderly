import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages, temperature = 0.6, max_tokens = 1200, stream = true } = body;

    const apiUrl = process.env.LLM_API_URL;
    const modelName = process.env.LLM_MODEL_NAME;
    const apiKey = process.env.LLM_API_KEY;

    if (!apiUrl || !modelName || !apiKey) {
      console.error('Missing env vars:', { apiUrl: !!apiUrl, modelName: !!modelName, apiKey: !!apiKey });
      return NextResponse.json(
        { error: 'Server configuration missing. Check LLM_API_URL, LLM_MODEL_NAME, and LLM_API_KEY in .env.local' },
        { status: 500 }
      );
    }

    console.log('Proxying request to:', apiUrl, 'with model:', modelName);

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: modelName,
        messages,
        temperature,
        max_tokens,
        stream,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('LLM API error:', response.status, error);
      return NextResponse.json(
        { error: `LLM API error: ${response.status}`, details: error },
        { status: response.status }
      );
    }

    if (stream) {
      // Return streaming response
      return new NextResponse(response.body, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
        },
      });
    }

    const data = await response.json();
    return NextResponse.json(data);

  } catch (error: any) {
    console.error('Edge route error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
