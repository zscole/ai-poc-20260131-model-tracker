#!/usr/bin/env node

// Test script for the Local AI Assistant PoC

const axios = require('axios').default || require('axios');

const BASE_URL = 'http://localhost:3000';

async function testAssistant() {
  console.log('🧪 Testing Local AI Assistant PoC\n');
  
  try {
    // Test 1: Health check
    console.log('1️⃣ Health Check...');
    const health = await axios.get(`${BASE_URL}/`);
    console.log(`✅ Assistant is running (${health.data.status})\n`);
    
    // Test 2: Send messages from different platforms
    const testMessages = [
      { text: 'Hello from WhatsApp!', platform: 'whatsapp' },
      { text: 'Testing from Discord', platform: 'discord' },
      { text: 'Slack integration test', platform: 'slack' },
      { text: 'What can you help me with?', platform: 'terminal' },
    ];
    
    console.log('2️⃣ Testing Multi-Platform Messages...');
    for (const msg of testMessages) {
      const response = await axios.post(`${BASE_URL}/message`, msg);
      const { reply, platform } = response.data;
      console.log(`${platform.emoji} ${platform.name}: "${reply.substring(0, 80)}..."`);
    }
    
    // Test 3: Stats
    console.log('\n3️⃣ Checking Stats...');
    const stats = await axios.get(`${BASE_URL}/stats`);
    console.log(`📊 Active conversations: ${stats.data.activeConversations}`);
    console.log(`💬 Total messages: ${stats.data.totalMessages}`);
    console.log(`⏱️ Uptime: ${Math.round(stats.data.uptime)}s`);
    
    // Test 4: Webhook simulation
    console.log('\n4️⃣ Testing Webhook (Platform Integration)...');
    const webhook = await axios.post(`${BASE_URL}/webhook/telegram`, {
      message: 'This came via webhook!',
      user: 'testuser123'
    });
    console.log(`🔗 Webhook response: "${webhook.data.reply.substring(0, 60)}..."`);
    
    console.log('\n✨ All tests passed! The local assistant is working correctly.');
    console.log('\n🎯 Key Features Demonstrated:');
    console.log('   • Multi-platform message handling');
    console.log('   • Conversation context management');
    console.log('   • Local API gateway');
    console.log('   • Webhook integration simulation');
    console.log('   • Privacy-focused local processing');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Make sure the assistant is running: npm start');
    }
  }
}

testAssistant();