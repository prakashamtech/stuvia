# CreatorVerse AI Chatbot Setup Guide

## Overview
A modern AI chatbot powered by Groq API integrated into your ShareFlow/CreatorVerse application with glassmorphism design and smooth animations.

## Features
- 🤖 **AI Assistant**: Powered by Groq's Llama 3.3 70B model with fallback to Llama 3 8B
- 💬 **Modern UI**: Glassmorphism design with gradient colors and smooth animations
- 📱 **Mobile Responsive**: Works perfectly on all devices
- 💾 **Chat History**: Persistent conversation storage using localStorage
- 🎯 **Quick Actions**: Pre-defined prompts for common creator needs
- 🔄 **Real-time**: Typing indicators and loading states
- 📋 **Copy Responses**: Easy clipboard integration

## Setup Instructions

### 1. Environment Variables
Add your Groq API key to your `.env` file:

```bash
# Get your API key from: https://console.groq.com/keys
VITE_GROQ_API_KEY=your_groq_api_key_here
```

### 2. Dependencies
The following dependencies are already installed:
- `groq-sdk` - Groq API client
- `framer-motion` - Animations and transitions

### 3. File Structure
```
src/
├── components/
│   └── chat/
│       └── AIChatbot.tsx          # Main chatbot component
├── hooks/
│   └── useChatbot.ts              # Custom chatbot hook
├── services/
│   ├── api.ts                     # Secure API service
│   └── groq.ts                    # Groq service (backup)
└── App.tsx                        # Global integration
```

### 4. Security Features
- **Proxy Configuration**: API calls are proxied through Vite dev server
- **Environment Variables**: API key is never exposed in frontend code
- **Fallback Model**: Automatic fallback to smaller model if primary fails

## Usage

### Accessing the Chatbot
1. Start the development server: `npm run dev`
2. Navigate to any page in the application
3. Click the floating chat button in the bottom-right corner
4. The chatbot will open with a welcome message and quick action buttons

### Quick Actions
The chatbot includes pre-defined prompts for:
- **Generate YouTube Ideas**: Get viral video ideas
- **Generate Reel Ideas**: Create engaging Instagram content
- **Generate Hashtags**: Get trending hashtags
- **Suggest Templates**: Find the best website templates
- **Help Center**: Get platform support

### Chat Features
- **Message History**: Conversations are saved automatically
- **Copy Responses**: Click the copy icon to save AI responses
- **Clear Chat**: Remove all conversation history
- **Typing Indicator**: See when the AI is thinking
- **Auto-scroll**: Chat automatically scrolls to latest messages

## Customization

### Colors (Tailwind CSS)
```css
--tw-gradient-from: #6366F1  /* Primary - Indigo */
--tw-gradient-via: #8B5CF6  /* Secondary - Purple */
--tw-gradient-to: #06B6D4   /* Accent - Cyan */
```

### AI Personality
Edit the `SYSTEM_PROMPT` in `src/services/api.ts` to customize the AI's behavior and responses.

### Quick Prompts
Modify `quickPrompts` in `src/services/api.ts` to add or change quick action buttons.

## API Configuration

### Development
The Vite proxy handles API calls securely in development mode.

### Production
For production deployment, ensure:
1. Environment variables are properly set
2. CORS is configured for your domain
3. Rate limiting is implemented if needed

## Troubleshooting

### Common Issues

**"API Key Not Found"**
- Ensure `VITE_GROQ_API_KEY` is set in your `.env` file
- Restart the development server after adding the key

**"Permission Denied"**
- Verify your Groq API key is valid and active
- Check if you have sufficient API credits

**Chat Not Loading**
- Ensure all dependencies are installed
- Check browser console for errors
- Verify the API service is properly configured

**Proxy Issues**
- Make sure the Vite proxy configuration is correct
- Check that the API endpoint is accessible

### Debug Mode
Enable debug logging by checking the browser console for API responses and errors.

## Model Information

### Primary Model
- **Model**: `llama-3.3-70b-versatile`
- **Context**: 128K tokens
- **Speed**: Fast response times
- **Quality**: High-quality responses

### Fallback Model
- **Model**: `llama3-8b-8192`
- **Context**: 8K tokens
- **Speed**: Very fast responses
- **Quality**: Good for simple queries

## Performance Tips

1. **Message History**: Only last 10 messages are sent to API to reduce token usage
2. **Caching**: Responses are not cached to ensure fresh content
3. **Optimization**: Images and animations are optimized for smooth performance

## Future Enhancements

- 🎤 Voice input/output support
- 📊 Analytics and usage tracking
- 🌍 Multi-language support
- 🎨 Custom themes and colors
- 📝 Message export functionality
- 🔍 Advanced search in chat history

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the browser console for errors
3. Verify your Groq API configuration
4. Ensure all dependencies are properly installed

---

**Note**: This chatbot is designed specifically for content creators and integrates seamlessly with the CreatorVerse platform.
