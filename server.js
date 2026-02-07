const express = require('express');
const redis = require('redis');
const Ajv = require('ajv');
const crypto = require('crypto');
const schema = require('./schema.json');

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Redis client
const redisClient = redis.createClient({
  socket: {
    host: 'localhost',
    port: 6379
  }
});

redisClient.on('error', (err) => console.error('Redis Client Error', err));

// Connect to Redis
(async () => {
  try {
    await redisClient.connect();
    console.log('✓ Connected to Redis');
  } catch (err) {
    console.error('✗ Failed to connect to Redis:', err.message);
  }
})();

// Initialize AJV
const ajv = new Ajv();
const validate = ajv.compile(schema);

// Generate ETag
function generateETag(data) {
  return crypto.createHash('md5').update(JSON.stringify(data)).digest('hex');
}

// Store nested objects
async function storeNestedObject(obj, parentKey = '') {
  const objectId = obj.objectId;
  const key = parentKey ? `${parentKey}:${objectId}` : objectId;
  
  await redisClient.set(key, JSON.stringify(obj));
  
  if (obj.planCostShares) {
    await storeNestedObject(obj.planCostShares, key);
  }
  
  if (obj.linkedPlanServices && Array.isArray(obj.linkedPlanServices)) {
    for (let service of obj.linkedPlanServices) {
      await storeNestedObject(service, key);
      if (service.linkedService) {
        await storeNestedObject(service.linkedService, `${key}:${service.objectId}`);
      }
      if (service.planserviceCostShares) {
        await storeNestedObject(service.planserviceCostShares, `${key}:${service.objectId}`);
      }
    }
  }
  
  return key;
}

// Delete nested objects
async function deleteNestedObject(objectId) {
  const keys = await redisClient.keys(`*${objectId}*`);
  if (keys.length > 0) {
    for (let key of keys) {
      await redisClient.del(key);
    }
  }
}

// POST - Create plan
app.post('/v1/plan', async (req, res) => {
  try {
    const planData = req.body;
    
    const valid = validate(planData);
    if (!valid) {
      return res.status(400).json({
        error: 'Invalid JSON',
        details: validate.errors
      });
    }
    
    const objectId = planData.objectId;
    
    const existingPlan = await redisClient.get(objectId);
    if (existingPlan) {
      return res.status(409).json({
        error: 'Plan already exists',
        objectId: objectId
      });
    }
    
    await storeNestedObject(planData);
    
    const etag = generateETag(planData);
    await redisClient.set(`${objectId}:etag`, etag);
    
    res.status(201).json({
      message: 'Plan created successfully',
      objectId: objectId
    });
    
  } catch (error) {
    console.error('Error creating plan:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET - Read plan
app.get('/v1/plan/:objectId', async (req, res) => {
  try {
    const objectId = req.params.objectId;
    
    const planData = await redisClient.get(objectId);
    
    if (!planData) {
      return res.status(404).json({ error: 'Plan not found' });
    }
    
    const plan = JSON.parse(planData);
    const currentETag = generateETag(plan);
    
    const storedETag = await redisClient.get(`${objectId}:etag`);
    
    const clientETag = req.headers['if-none-match'];
    
    if (clientETag && clientETag === storedETag) {
      return res.status(304).end();
    }
    
    res.set('ETag', currentETag);
    res.status(200).json(plan);
    
  } catch (error) {
    console.error('Error reading plan:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE - Delete plan
app.delete('/v1/plan/:objectId', async (req, res) => {
  try {
    const objectId = req.params.objectId;
    
    const planData = await redisClient.get(objectId);
    
    if (!planData) {
      return res.status(404).json({ error: 'Plan not found' });
    }
    
    await deleteNestedObject(objectId);
    await redisClient.del(`${objectId}:etag`);
    
    res.status(204).end();
    
  } catch (error) {
    console.error('Error deleting plan:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`✓ Server is running on http://localhost:${PORT}`);
});
