#!/usr/bin/env node

const express = require('express');
const cors = require('cors');
const OpenAI = require('openai');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Middleware
app.use(cors());
app.use(express.json());

// In-memory conversation store (like OpenClaw's local storage)
const conversations = new Map();

// Simulated platform integrations (like OpenClaw's channels)
const platforms = {
  whatsapp: { name: '💚 WhatsApp', emoji: '📱' },
  telegram: { name: '💙 Telegram', emoji: '✈️' },
  discord: { name: '💜 Discord', emoji: '🎮' },
  slack: { name: '🟢 Slack', emoji: '💼' },
  terminal: { name: '⚫ Terminal', emoji: '💻' },
};

// Core AI Assistant Logic
class LocalAssistant {
  constructor() {
    this.personality = `You are a helpful local AI assistant running on the user's personal machine. 
You prioritize privacy and keep all conversations local. You're knowledgeable, concise, and friendly.
You understand that you're part of a self-hosted system that gives users control over their AI interactions.`;
  }

  async processMessage(text, platform = 'terminal', userId = 'default') {
    const conversationId = `${platform}-${userId}`;
    
    // Get or create conversation history
    if (!conversations.has(conversationId)) {
      conversations.set(conversationId, []);
    }
    
    const history = conversations.get(conversationId);
    history.push({ role: 'user', content: text });
    
    // Keep only last 10 messages for context
    if (history.length > 20) {
      history.splice(0, history.length - 20);
    }
    
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: this.personality },
          ...history
        ],
        max_tokens: 500,
        temperature: 0.7,
      });
      
      const reply = response.choices[0].message.content;
      history.push({ role: 'assistant', content: reply });
      
      return {
        success: true,
        reply,
        platform: platforms[platform] || platforms.terminal,
        conversationLength: history.length,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.error('AI Error:', error.message);
      return {
        success: false,
        error: 'Failed to process message',
        reply: 'Sorry, I encountered an error processing your request.',
      };
    }
  }
  
  getStats() {
    const stats = {
      activeConversations: conversations.size,
      totalMessages: 0,
      platforms: Object.keys(platforms),
      uptime: process.uptime(),
    };
    
    for (const history of conversations.values()) {
      stats.totalMessages += history.length;
    }
    
    return stats;
  }
}

const assistant = new LocalAssistant();

// API Routes
app.get('/', (req, res) => {
  res.json({
    name: 'Local AI Assistant PoC',
    description: 'OpenClaw-inspired local AI assistant with multi-platform support',
    version: '1.0.0',
    status: 'running',
    stats: assistant.getStats(),
  });
});

app.post('/message', async (req, res) => {
  const { text, platform = 'terminal', userId = 'default' } = req.body;
  
  if (!text) {
    return res.status(400).json({ error: 'Message text is required' });
  }
  
  console.log(`[${platform.toUpperCase()}] Received: "${text}"`);
  
  const result = await assistant.processMessage(text, platform, userId);
  
  if (result.success) {
    console.log(`[${platform.toUpperCase()}] Reply: "${result.reply}"`);
  }
  
  res.json(result);
});

app.get('/stats', (req, res) => {
  res.json(assistant.getStats());
});

app.get('/conversations', (req, res) => {
  const conversationList = [];
  for (const [id, history] of conversations.entries()) {
    conversationList.push({
      id,
      messageCount: history.length,
      lastMessage: history[history.length - 1]?.content.substring(0, 100) + '...',
    });
  }
  res.json(conversationList);
});

// Simulate platform webhooks (like OpenClaw's integrations)
app.post('/webhook/:platform', async (req, res) => {
  const platform = req.params.platform;
  const { message, user } = req.body;
  
  if (!platforms[platform]) {
    return res.status(404).json({ error: 'Platform not supported' });
  }
  
  const result = await assistant.processMessage(message, platform, user);
  
  // In a real implementation, this would send back to the platform
  console.log(`[WEBHOOK ${platform.toUpperCase()}] Would send: "${result.reply}"`);
  
  res.json({ 
    ...result, 
    webhook: true,
    note: 'In production, this would be sent back to the platform'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🦞 Local AI Assistant running on http://localhost:${PORT}`);
  console.log(`📚 Inspired by OpenClaw - the privacy-first AI assistant`);
  console.log(`🔑 Set OPENAI_API_KEY to enable AI responses`);
  console.log(`\n📱 Supported platforms: ${Object.keys(platforms).join(', ')}`);
  console.log(`\n💡 Try: curl -X POST http://localhost:${PORT}/message -H "Content-Type: application/json" -d '{"text": "Hello!", "platform": "terminal"}'`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down Local AI Assistant...');
  console.log(`📊 Final stats: ${JSON.stringify(assistant.getStats(), null, 2)}`);
  process.exit(0);
});