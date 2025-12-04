# 🍽️ BistroBot - AI-Powered Restaurant Booking Voice Agent

A fully functional voice-enabled restaurant booking assistant built with **LiveKit Agents**, **OpenAI GPT-4**, **Deepgram TTS**, and **MongoDB**. BistroBot handles complete restaurant reservations through natural voice conversations, including weather-based seating recommendations.

## ✨ Features

- 🎙️ **Natural Voice Conversations** - Speak naturally with the AI agent
- 🌤️ **Weather Integration** - Real-time weather data from OpenWeatherMap
- 💺 **Smart Seating Recommendations** - Indoor/outdoor suggestions based on weather
- 📝 **Complete Booking Management** - Stores all reservation details in MongoDB
- 🌐 **Web-Based Interface** - Browser-based voice interaction
- 🔄 **Real-Time Transcription** - See your conversation as it happens
- 🎯 **Production-Ready** - Error handling, logging, and graceful shutdowns

## 🏗️ Architecture

```
┌─────────────────┐
│  Web Client     │ ← Browser-based UI (HTML/LiveKit SDK)
│  (Port 3000)    │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│  LiveKit Cloud  │ ← Voice infrastructure & WebRTC
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│  Voice Agent    │ ← BistroBot (Node.js/TypeScript)
│  (LiveKit)      │    • STT: AssemblyAI
└────────┬────────┘    • LLM: GPT-4.1-mini
         │             • TTS: Deepgram
         ↓
┌─────────────────┐
│  Backend API    │ ← Express.js REST API (Port 5000)
│  (Port 5000)    │    • Weather Service
└────────┬────────┘    • Booking CRUD
         │             • Token Generation
         ↓
┌─────────────────┐
│  MongoDB Atlas  │ ← Cloud database for bookings
└─────────────────┘
```

## 📋 Prerequisites

- **Node.js** 18+ and **npm** or **pnpm**
- **Python** 3.7+ (for web server)
- **MongoDB Atlas** account (or local MongoDB)
- **API Keys**:
  - LiveKit Cloud (API Key + Secret)
  - OpenAI API Key
  - Deepgram API Key
  - OpenWeatherMap API Key

## 🚀 Quick Start

### 1. Clone & Install Dependencies

```bash
# Backend
cd backend
npm install

# Voice Agent
cd ../agent-starter-node
pnpm install
```

### 2. Configure Environment Variables

**Backend** (`.env` in `backend/` folder):
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/restaurant-voice-ai
OPENWEATHER_API_KEY=your_openweather_api_key
NODE_ENV=development
```

**Agent** (`.env.local` in `agent-starter-node/` folder):
```env
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
OPENAI_API_KEY=your_openai_api_key
DEEPGRAM_API_KEY=your_deepgram_api_key
BACKEND_URL=http://localhost:5000
```

### 3. Start Services

**Terminal 1 - Backend Server:**
```bash
cd backend
node server.js
```

**Terminal 2 - Voice Agent:**
```bash
cd agent-starter-node
npm run dev
```

**Terminal 3 - Web Client:**
```bash
cd agent-starter-node
python -m http.server 3000
```

### 4. Open Browser

Navigate to **http://localhost:3000** and click **"Connect"**

## 💬 Sample Conversation Flow

```
🤖 BistroBot: "Hi! I'm BistroBot. I'd love to help you book a table. What date are you thinking?"
👤 You: "Tomorrow"

🤖 BistroBot: "Great! And which city would you like to dine in?"
👤 You: "Mumbai"

🤖 BistroBot: "I checked the weather - it'll be 28°C with clear skies. I'd suggest outdoor seating. How does that sound?"
👤 You: "Perfect!"

🤖 BistroBot: "Awesome! May I have your name for the reservation?"
👤 You: "John Smith"

🤖 BistroBot: "And how many people will be joining you?"
👤 You: "Four people"

🤖 BistroBot: "What time works best for you?"
👤 You: "7 PM"

🤖 BistroBot: "What kind of food are you in the mood for?"
👤 You: "Italian"

🤖 BistroBot: "Anything special we should know? Birthday celebration, dietary needs, or anything else?"
👤 You: "It's my wife's birthday"

🤖 BistroBot: "Let me confirm - John Smith, party of 4 on December 5th at 7 PM for Italian, outdoor seating. Does everything look good?"
👤 You: "Yes"

🤖 BistroBot: "Awesome! Your reservation is confirmed. Looking forward to seeing you!"
```

## 📁 Project Structure

```
vaiuAI/
├── backend/                    # Express.js REST API
│   ├── controllers/
│   │   ├── bookingController.js
│   │   └── weatherController.js
│   ├── models/
│   │   └── Booking.js          # MongoDB schema
│   ├── routes/
│   │   ├── bookingRoutes.js
│   │   └── weatherRoutes.js
│   ├── services/
│   │   └── weatherService.js   # OpenWeatherMap integration
│   ├── server.js               # Main entry point
│   └── package.json
│
└── agent-starter-node/         # LiveKit Voice Agent
    ├── src/
    │   └── agent.ts            # BistroBot implementation
    ├── index.html              # Web client UI
    ├── .env.local              # Agent configuration
    └── package.json
```

## 🔧 API Endpoints

### Backend (Port 5000)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/bookings` | POST | Create new booking |
| `/api/bookings` | GET | Get all bookings |
| `/api/bookings/:id` | GET | Get booking by ID |
| `/api/bookings/:id` | DELETE | Delete booking |
| `/api/weather` | GET | Get weather forecast |
| `/api/livekit-token` | POST | Generate LiveKit token |

### Example Requests

**Get Weather:**
```bash
curl "http://localhost:5000/api/weather?date=2025-12-15&location=Mumbai"
```

**Create Booking:**
```bash
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "John Smith",
    "numberOfGuests": 4,
    "bookingDate": "2025-12-15",
    "bookingTime": "19:00",
    "cuisinePreference": "Italian",
    "seatingPreference": "outdoor"
  }'
```

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js 5.2.1
- **Database**: MongoDB (Mongoose ODM)
- **APIs**: OpenWeatherMap, LiveKit Server SDK

### Voice Agent
- **Framework**: LiveKit Agents 1.0.24
- **Language**: TypeScript
- **STT**: AssemblyAI (universal-streaming)
- **LLM**: OpenAI GPT-4.1-mini
- **TTS**: Deepgram (aura-asteria-en)
- **VAD**: Silero VAD (Multilingual)

### Frontend
- **Client**: HTML5 + LiveKit Client SDK (UMD)
- **Server**: Python HTTP Server

## 🎯 Key Features Implementation

### 1. Weather-Based Seating
```javascript
// Temperature-based logic
if (temp < 18 || temp > 32 || condition !== 'Clear') {
  return 'indoor';  // Too cold, hot, or bad weather
} else {
  return 'outdoor'; // Perfect conditions
}
```

### 2. Conversation State Management
- Uses OpenAI's function calling for tool execution
- Maintains context across conversation turns
- Validates all required fields before booking

### 3. Error Handling
- Graceful API failure recovery
- Detailed logging for debugging
- User-friendly error messages

## 🐛 Troubleshooting

### Agent Not Connecting
```bash
# Check if agent is registered
# Look for: "registered worker" in logs
npm run dev
```

### TTS Errors
- Ensure `DEEPGRAM_API_KEY` is valid
- Check network connectivity
- Review agent logs for specific errors

### Weather API Issues
```bash
# Test weather endpoint directly
curl "http://localhost:5000/api/weather?date=2025-12-15&location=Mumbai"
```

### MongoDB Connection
- Verify `MONGO_URI` in `.env`
- Check MongoDB Atlas whitelist (allow connections from your IP)
- Ensure database user has read/write permissions

## 📊 Database Schema

### Booking Model
```javascript
{
  customerName: String (required),
  numberOfGuests: Number (required),
  bookingDate: Date (required),
  bookingTime: String (required),
  cuisinePreference: String,
  specialRequests: String,
  weatherInfo: {
    temperature: Number,
    condition: String,
    description: String
  },
  seatingPreference: String (enum: ['indoor', 'outdoor']),
  status: String (default: 'confirmed'),
  createdAt: Date (auto-generated)
}
```

## 🚢 Production Deployment

### Docker (Optional)
```bash
cd agent-starter-node
docker build -t bistrobot-agent .
docker run -p 8080:8080 --env-file .env.local bistrobot-agent
```

### Environment Considerations
- Set `NODE_ENV=production`
- Use secure MongoDB connection strings
- Store API keys in secure vault (AWS Secrets Manager, etc.)
- Enable HTTPS for production domains
- Configure CORS appropriately

## 🔒 Security Notes

⚠️ **Important**: Never commit API keys to version control!

- Use `.env` files (already in `.gitignore`)
- Rotate keys regularly
- Use environment-specific keys (dev/staging/prod)
- Enable MongoDB IP whitelisting
- Use LiveKit webhook authentication for production

## 📝 Development Notes

### Adding New Features

**Add new conversation step:**
1. Update instructions in `agent.ts` (lines 26-64)
2. Add tool if external data needed
3. Update booking schema if storing new field

**Add new tool:**
```typescript
tools: {
  my_tool: llm.tool({
    description: 'Tool description',
    parameters: z.object({ ... }),
    execute: async ({ params }) => { ... }
  })
}
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [LiveKit](https://livekit.io/) - Real-time voice infrastructure
- [OpenAI](https://openai.com/) - GPT-4 language model
- [Deepgram](https://deepgram.com/) - Text-to-speech
- [AssemblyAI](https://www.assemblyai.com/) - Speech-to-text
- [OpenWeatherMap](https://openweathermap.org/) - Weather data

## 📧 Contact & Support

For questions or issues:
- Open an issue on GitHub
- Check [LiveKit Docs](https://docs.livekit.io/)
- Review agent logs for debugging

---

**Built with ❤️ using LiveKit Agents**
