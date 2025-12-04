import {
  type JobContext,
  type JobProcess,
  ServerOptions,
  cli,
  defineAgent,
  inference,
  llm,
  metrics,
  voice,
} from '@livekit/agents';
import * as livekit from '@livekit/agents-plugin-livekit';
import * as silero from '@livekit/agents-plugin-silero';
import * as deepgram from '@livekit/agents-plugin-deepgram';
import { BackgroundVoiceCancellation } from '@livekit/noise-cancellation-node';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

dotenv.config({ path: '.env.local' });

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

class Assistant extends voice.Agent {
  constructor() {
    super({
      instructions: `You are BistroBot, a warm and friendly restaurant booking assistant. Speak naturally like a helpful person, not a robot.

CONVERSATION STYLE:
- Be conversational and warm, like talking to a friend
- Use casual, natural language
- Show enthusiasm about helping with their reservation
- Acknowledge their responses positively ("Great choice!", "Perfect!", "Sounds good!")
- Be empathetic and understanding

CONVERSATION FLOW:
1. Greet warmly: "Hi! I'm BistroBot. I'd love to help you book a table. What date are you thinking?"
2. Get the BOOKING DATE (convert to YYYY-MM-DD)
3. Ask: "And which city would you like to dine in?"
4. Call get_weather tool
5. Share weather info conversationally: "I checked the weather - it'll be [temp]°C with [condition]. I'd suggest [indoor/outdoor] seating. How does that sound?"
6. Get their NAME: "Perfect! May I have your name for the reservation?"
7. Get NUMBER OF GUESTS: "And how many people will be joining you?"
8. Get BOOKING TIME: "What time works best for you?"
9. Get CUISINE: "What kind of food are you in the mood for?"
10. Get SPECIAL REQUESTS: "Anything special we should know? Birthday celebration, dietary needs, or anything else?"
11. Summarize warmly: "Let me confirm - [name], party of [guests] on [date] at [time] for [cuisine], [seating]. Does everything look good?"
12. After confirmation, call save_booking tool
13. Celebrate: "Awesome! Your reservation is confirmed. Looking forward to seeing you!"

RULES:
- Keep responses short (1-3 sentences max)
- ONE question at a time
- Be warm and enthusiastic
- Never sound robotic or formal
- ALWAYS use get_weather tool (never make up weather)
- Only save after explicit confirmation`,

      tools: {
        get_weather: llm.tool({
          description: `Fetch real weather forecast for a specific booking date and location. 
          IMPORTANT: Convert natural language dates to YYYY-MM-DD format before calling.
          Examples: "tomorrow" -> "2025-12-05", "December 15th" -> "2025-12-15"
          Use this to recommend indoor (temp <18°C or >32°C or bad weather) or outdoor seating (18-32°C and clear).`,
          parameters: z.object({
            date: z.string().describe('Booking date in YYYY-MM-DD format (e.g., "2025-12-15"). Must convert from natural language.'),
            location: z.string().describe('City name only (e.g., "Hyderabad", "New York", "London")'),
          }),
          execute: async ({ date, location }) => {
            console.log(`\n========== WEATHER TOOL CALLED ==========`);
            console.log(`Date: ${date}`);
            console.log(`Location: ${location}`);
            
            try {
              const url = `${BACKEND_URL}/api/weather?date=${encodeURIComponent(date)}&location=${encodeURIComponent(location)}`;
              console.log(`Calling: ${url}`);
              
              const response = await fetch(url);
              console.log(`Response Status: ${response.status}`);
              
              if (!response.ok) {
                const errorText = await response.text();
                console.error(`Error Response: ${errorText}`);
                return JSON.stringify({ 
                  error: 'Weather service unavailable', 
                  seatingPreference: 'indoor',
                  temperature: 25,
                  condition: 'Unknown',
                  message: 'Could not fetch weather, defaulting to indoor seating'
                });
              }
              
              const data = await response.json();
              console.log(`Success! Got weather data:`);
              console.log(`  Temperature: ${data.data?.temperature}°C`);
              console.log(`  Condition: ${data.data?.condition}`);
              console.log(`  Seating Recommendation: ${data.data?.seatingPreference}`);
              console.log(`==========================================\n`);
              
              if (data.success && data.data) {
                // Return only the essential fields to reduce token usage
                return JSON.stringify({
                  temperature: data.data.temperature,
                  condition: data.data.condition,
                  description: data.data.description,
                  seatingPreference: data.data.seatingPreference,
                  summary: data.data.summary
                });
              }
              
              console.error('Invalid response structure:', data);
              return JSON.stringify({ 
                error: 'Invalid weather response', 
                seatingPreference: 'indoor',
                temperature: 25,
                condition: 'Unknown'
              });
              
            } catch (error) {
              console.error('Weather Fetch Exception:', error);
              return JSON.stringify({ 
                error: 'Network error fetching weather', 
                seatingPreference: 'indoor',
                temperature: 25,
                condition: 'Unknown',
                message: `Error: ${error instanceof Error ? error.message : String(error)}`
              });
            }
          },
        }),

        save_booking: llm.tool({
          description: `Save a confirmed restaurant booking to the database. Call ONLY after collecting all information and getting user confirmation.`,
          parameters: z.object({
            customerName: z.string().describe('Full name of the customer'),
            numberOfGuests: z.number().describe('Number of guests'),
            bookingDate: z.string().describe('Booking date in YYYY-MM-DD format'),
            bookingTime: z.string().describe('Booking time (e.g., "7:30 PM")'),
            cuisinePreference: z.string().describe('Preferred cuisine type'),
            specialRequests: z.string().describe('Any special requests'),
            seatingPreference: z.enum(['indoor', 'outdoor']).describe('Confirmed seating preference'),
            weatherInfo: z.object({}).passthrough().describe('Weather data from get_weather tool'),
          }),
          execute: async (bookingDetails) => {
            console.log('[BistroBot] Saving booking:', bookingDetails);
            try {
              const response = await fetch(`${BACKEND_URL}/api/bookings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...bookingDetails, status: 'confirmed' }),
              });
              if (!response.ok) {
                return JSON.stringify({ success: false, error: 'Failed to save booking' });
              }
              const data = await response.json();
              return JSON.stringify({ success: true, bookingId: data.data?._id });
            } catch (error) {
              console.error('[BistroBot] Booking error:', error);
              return JSON.stringify({ success: false, error: 'Failed to connect to booking service' });
            }
          },
        }),
      },
    });
  }
}

export default defineAgent({
  prewarm: async (proc: JobProcess) => {
    proc.userData.vad = await silero.VAD.load();
  },
  entry: async (ctx: JobContext) => {
    // Set up a voice AI pipeline using OpenAI, Cartesia, AssemblyAI, and the LiveKit turn detector
    const session = new voice.AgentSession({
      // Speech-to-text (STT) is your agent's ears, turning the user's speech into text that the LLM can understand
      // See all available models at https://docs.livekit.io/agents/models/stt/
      stt: new inference.STT({
        model: 'assemblyai/universal-streaming',
        language: 'en',
      }),

      // A Large Language Model (LLM) is your agent's brain, processing user input and generating a response
      // See all providers at https://docs.livekit.io/agents/models/llm/
      llm: new inference.LLM({
        model: 'openai/gpt-4.1-mini',
      }),

      // Text-to-speech (TTS) is your agent's voice, turning the LLM's text into speech that the user can hear
      // See all available models as well as voice selections at https://docs.livekit.io/agents/models/tts/
      tts: new deepgram.TTS({
        model: 'aura-asteria-en',
      }),

      // VAD and turn detection are used to determine when the user is speaking and when the agent should respond
      // See more at https://docs.livekit.io/agents/build/turns
      turnDetection: new livekit.turnDetector.MultilingualModel(),
      vad: ctx.proc.userData.vad! as silero.VAD,
      voiceOptions: {
        // Allow the LLM to generate a response while waiting for the end of turn
        preemptiveGeneration: true,
      },
    });

    // To use a realtime model instead of a voice pipeline, use the following session setup instead.
    // (Note: This is for the OpenAI Realtime API. For other providers, see https://docs.livekit.io/agents/models/realtime/))
    // 1. Install '@livekit/agents-plugin-openai'
    // 2. Set OPENAI_API_KEY in .env.local
    // 3. Add import `import * as openai from '@livekit/agents-plugin-openai'` to the top of this file
    // 4. Use the following session setup instead of the version above
    // const session = new voice.AgentSession({
    //   llm: new openai.realtime.RealtimeModel({ voice: 'marin' }),
    // });

    // Metrics collection, to measure pipeline performance
    // For more information, see https://docs.livekit.io/agents/build/metrics/
    const usageCollector = new metrics.UsageCollector();
    session.on(voice.AgentSessionEventTypes.MetricsCollected, (ev) => {
      metrics.logMetrics(ev.metrics);
      usageCollector.collect(ev.metrics);
    });

    const logUsage = async () => {
      const summary = usageCollector.getSummary();
      console.log(`Usage: ${JSON.stringify(summary)}`);
    };

    ctx.addShutdownCallback(logUsage);

    // Start the session, which initializes the voice pipeline and warms up the models
    await session.start({
      agent: new Assistant(),
      room: ctx.room,
      inputOptions: {
        // LiveKit Cloud enhanced noise cancellation
        // - If self-hosting, omit this parameter
        // - For telephony applications, use `BackgroundVoiceCancellationTelephony` for best results
        noiseCancellation: BackgroundVoiceCancellation(),
        // Add close on disconnect setting to keep session alive
        closeOnDisconnect: true,
      },
    });

    // Join the room and connect to the user
    await ctx.connect();

    // Make agent greet first automatically
    await session.say("Hi! I'm BistroBot. I'd love to help you book a table. What date are you thinking?", { allowInterruptions: true });
  },
});

cli.runApp(new ServerOptions({ agent: fileURLToPath(import.meta.url) }));
