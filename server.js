const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.static('public'));
app.use(express.json());

// Simplified world generation algorithm inspired by Project Genie
class WorldGenerator {
  constructor() {
    this.worldCache = new Map();
    this.terrainTypes = {
      'forest': { baseColor: '#2d5016', objects: ['tree', 'mushroom', 'rock'] },
      'desert': { baseColor: '#c2b280', objects: ['cactus', 'rock', 'dune'] },
      'city': { baseColor: '#666666', objects: ['building', 'street', 'car'] },
      'ocean': { baseColor: '#006994', objects: ['wave', 'coral', 'fish'] },
      'mountain': { baseColor: '#8b7765', objects: ['peak', 'snow', 'cliff'] }
    };
  }

  generateChunk(prompt, chunkX, chunkZ, playerPosition) {
    const chunkKey = `${chunkX},${chunkZ}`;
    
    if (this.worldCache.has(chunkKey)) {
      return this.worldCache.get(chunkKey);
    }

    // Analyze prompt to determine world type
    const worldType = this.analyzePrompt(prompt);
    const terrain = this.terrainTypes[worldType];

    // Generate procedural content based on prompt + position
    const chunk = {
      x: chunkX,
      z: chunkZ,
      terrain: worldType,
      baseColor: terrain.baseColor,
      objects: this.generateObjects(terrain.objects, chunkX, chunkZ, prompt),
      heightMap: this.generateHeightMap(chunkX, chunkZ),
      timestamp: Date.now()
    };

    this.worldCache.set(chunkKey, chunk);
    return chunk;
  }

  analyzePrompt(prompt) {
    const lower = prompt.toLowerCase();
    if (lower.includes('forest') || lower.includes('tree') || lower.includes('mushroom')) return 'forest';
    if (lower.includes('desert') || lower.includes('sand') || lower.includes('dune')) return 'desert';
    if (lower.includes('city') || lower.includes('building') || lower.includes('urban')) return 'city';
    if (lower.includes('ocean') || lower.includes('water') || lower.includes('sea')) return 'ocean';
    if (lower.includes('mountain') || lower.includes('peak') || lower.includes('cliff')) return 'mountain';
    return 'forest'; // default
  }

  generateObjects(objectTypes, chunkX, chunkZ, prompt) {
    const objects = [];
    const density = this.calculateDensity(prompt);
    
    for (let i = 0; i < density; i++) {
      const x = chunkX * 16 + Math.random() * 16;
      const z = chunkZ * 16 + Math.random() * 16;
      const type = objectTypes[Math.floor(Math.random() * objectTypes.length)];
      
      objects.push({
        type,
        x,
        y: this.getHeightAt(x, z),
        z,
        rotation: Math.random() * Math.PI * 2,
        scale: 0.8 + Math.random() * 0.4
      });
    }
    
    return objects;
  }

  calculateDensity(prompt) {
    const lower = prompt.toLowerCase();
    if (lower.includes('dense') || lower.includes('crowded') || lower.includes('busy')) return 8;
    if (lower.includes('sparse') || lower.includes('empty') || lower.includes('minimal')) return 2;
    return 5; // default
  }

  generateHeightMap(chunkX, chunkZ) {
    const heightMap = [];
    for (let x = 0; x < 17; x++) {
      heightMap[x] = [];
      for (let z = 0; z < 17; z++) {
        const worldX = chunkX * 16 + x;
        const worldZ = chunkZ * 16 + z;
        heightMap[x][z] = this.getHeightAt(worldX, worldZ);
      }
    }
    return heightMap;
  }

  getHeightAt(x, z) {
    // Simple noise function for terrain height
    const noise1 = Math.sin(x * 0.01) * Math.cos(z * 0.01) * 10;
    const noise2 = Math.sin(x * 0.03) * Math.cos(z * 0.03) * 5;
    return noise1 + noise2;
  }
}

const worldGenerator = new WorldGenerator();

// Real-time world expansion endpoint
app.post('/api/generate-world', (req, res) => {
  const { prompt, playerPosition } = req.body;
  
  if (!prompt) {
    return res.status(400).json({ error: 'Prompt required' });
  }

  // Generate initial chunks around player
  const chunks = [];
  const chunkRadius = 2;
  
  for (let x = -chunkRadius; x <= chunkRadius; x++) {
    for (let z = -chunkRadius; z <= chunkRadius; z++) {
      const chunk = worldGenerator.generateChunk(prompt, x, z, playerPosition);
      chunks.push(chunk);
    }
  }

  res.json({
    success: true,
    world: {
      prompt,
      chunks,
      playerSpawn: { x: 0, y: 10, z: 0 },
      generatedAt: new Date().toISOString()
    }
  });
});

// Socket connection for real-time world expansion
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('requestChunk', (data) => {
    const { prompt, chunkX, chunkZ, playerPosition } = data;
    
    try {
      const chunk = worldGenerator.generateChunk(prompt, chunkX, chunkZ, playerPosition);
      socket.emit('chunkGenerated', {
        chunk,
        requestId: data.requestId
      });
    } catch (error) {
      socket.emit('chunkError', {
        error: error.message,
        requestId: data.requestId
      });
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 AI World Generator PoC running on port ${PORT}`);
  console.log(`📱 Open http://localhost:${PORT} to try it out!`);
  console.log(`🎮 Project Genie inspired demo - Real-time world generation`);
});