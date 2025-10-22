# Wanderly - Gen Z Travel Advisor

A browser-based, Gen Z–styled travel advising web app that recommends destinations and produces fully custom itineraries via per-step LLM calls.

## Features

- **Step-by-step experience**: Destination → Suggested dates → Budget mode → Preferences → Trend boost → Custom itinerary
- **LLM-powered recommendations**: AI learns context at every step for personalized results
- **Weather-aware suggestions**: Integrates Open-Meteo API for optimal travel dates
- **Client-first architecture**: No traditional backend, all state persisted in browser storage
- **Streaming responses**: Fast, responsive UI with real-time LLM output
- **Accessible**: Keyboard navigation, focus states, reduced motion support

## Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: React 18 with Server & Client Components
- **Styling**: Tailwind CSS + Semantic UI utilities
- **LLM**: Messages-based API with streaming support
- **Weather**: Open-Meteo public API

## Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_API_URL=https://api.openai.com/v1/chat/completions
NEXT_PUBLIC_MODEL_NAME=gpt-4-turbo-preview
```

For providers requiring API keys, either:
1. Use a browser-safe endpoint
2. Create an edge route proxy (see `app/api/llm/route.ts` stub)

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
app/
├── (steps)/          # Step-by-step flow components
├── api/              # Optional edge routes for proxying
├── components/       # Reusable UI components
├── lib/              # Utilities, types, and services
└── page.tsx          # Landing page
```

## Usage

1. **Enter destination**: Type or select a city/region
2. **Choose dates**: Accept AI-suggested optimal dates or customize
3. **Select budget mode**: Backpacking, balanced, luxury, or business
4. **Set preferences**: Quick questions about pace, activities, priorities
5. **Toggle trends** (optional): Bias toward trending destinations/events
6. **Get itinerary**: Receive day-by-day plan with alternates and rationale

## Known Limitations

- Weather API has rate limits (Open-Meteo: 10,000 calls/day)
- Trend data requires additional API integration (currently stubbed)
- Booking inventory not yet integrated (MVP shows suggestions only)
- LLM responses depend on model quality and availability

## Accessibility

- Full keyboard navigation support
- ARIA labels and semantic HTML
- Reduced motion preferences respected
- High contrast mode compatible

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
