import Redis from 'ioredis'
import type { Lead, Conversation, Agent } from '@/types'

let redis: Redis | null = null

export function getRedisClient(): Redis {
  if (!redis) {
    redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        const delay = Math.min(times * 50, 2000)
        return delay
      },
      reconnectOnError(err) {
        const targetError = 'READONLY'
        if (err.message.includes(targetError)) {
          return true
        }
        return false
      },
    })

    redis.on('error', (err) => {
      console.error('Redis error:', err)
    })

    redis.on('connect', () => {
      console.log('Redis connected')
    })
  }

  return redis
}

// Lead cache operations
export async function cacheLead(lead: Lead, ttl: number = 86400): Promise<void> {
  const client = getRedisClient()
  const key = `lead:${lead.referenceNumber}`
  await client.setex(key, ttl, JSON.stringify(lead))
}

export async function getCachedLead(referenceNumber: string): Promise<Lead | null> {
  const client = getRedisClient()
  const key = `lead:${referenceNumber}`
  const data = await client.get(key)
  return data ? JSON.parse(data) : null
}

export async function getCachedLeadByPhone(phone: string): Promise<Lead | null> {
  const client = getRedisClient()
  const key = `lead:phone:${phone}`
  const data = await client.get(key)
  return data ? JSON.parse(data) : null
}

export async function cacheLeadByPhone(phone: string, lead: Lead, ttl: number = 86400): Promise<void> {
  const client = getRedisClient()
  const key = `lead:phone:${phone}`
  await client.setex(key, ttl, JSON.stringify(lead))
}

export async function deleteCachedLead(referenceNumber: string): Promise<void> {
  const client = getRedisClient()
  const key = `lead:${referenceNumber}`
  await client.del(key)
}

// Conversation cache operations
export async function cacheConversation(
  phone: string,
  conversation: Conversation,
  maxLength: number = 50
): Promise<void> {
  const client = getRedisClient()
  const key = `conversation:${phone}`

  // Add to list
  await client.lpush(key, JSON.stringify(conversation))

  // Trim to max length
  await client.ltrim(key, 0, maxLength - 1)

  // Set TTL
  await client.expire(key, 604800) // 7 days
}

export async function getCachedConversations(
  phone: string,
  limit: number = 10
): Promise<Conversation[]> {
  const client = getRedisClient()
  const key = `conversation:${phone}`
  const data = await client.lrange(key, 0, limit - 1)
  return data.map((item) => JSON.parse(item))
}

// Approval queue cache operations
export async function cacheApprovalRequest(
  approvalId: string,
  approval: any,
  ttl: number = 7200
): Promise<void> {
  const client = getRedisClient()
  const key = `approval_queue:${approvalId}`
  await client.setex(key, ttl, JSON.stringify(approval))
}

export async function getCachedApprovalRequest(approvalId: string): Promise<any | null> {
  const client = getRedisClient()
  const key = `approval_queue:${approvalId}`
  const data = await client.get(key)
  return data ? JSON.parse(data) : null
}

export async function deleteApprovalRequest(approvalId: string): Promise<void> {
  const client = getRedisClient()
  const key = `approval_queue:${approvalId}`
  await client.del(key)
}

// Agent state operations
export async function updateAgentState(agent: Agent): Promise<void> {
  const client = getRedisClient()
  const key = `agent_state:${agent.name}`
  await client.set(key, JSON.stringify(agent))
}

export async function getAgentState(agentName: string): Promise<Agent | null> {
  const client = getRedisClient()
  const key = `agent_state:${agentName}`
  const data = await client.get(key)
  return data ? JSON.parse(data) : null
}

export async function getAllAgentStates(): Promise<Agent[]> {
  const client = getRedisClient()
  const keys = await client.keys('agent_state:*')

  if (keys.length === 0) return []

  const values = await client.mget(...keys)
  return values
    .filter((v): v is string => v !== null)
    .map((v) => JSON.parse(v))
}

// Task queue operations
export async function enqueueTask(task: any): Promise<void> {
  const client = getRedisClient()
  const queue = `task_queue:${task.priority || 'medium'}`
  await client.lpush(queue, JSON.stringify(task))
}

export async function dequeueTask(priority: 'high' | 'medium' | 'low' = 'medium'): Promise<any | null> {
  const client = getRedisClient()
  const queue = `task_queue:${priority}`
  const data = await client.rpop(queue)
  return data ? JSON.parse(data) : null
}

// Stats and analytics
export async function incrementStat(key: string, value: number = 1): Promise<void> {
  const client = getRedisClient()
  await client.incrby(`stat:${key}`, value)
}

export async function getStat(key: string): Promise<number> {
  const client = getRedisClient()
  const value = await client.get(`stat:${key}`)
  return value ? parseInt(value, 10) : 0
}

export async function setTempValue(key: string, value: any, ttl: number): Promise<void> {
  const client = getRedisClient()
  await client.setex(`temp:${key}`, ttl, JSON.stringify(value))
}

export async function getTempValue(key: string): Promise<any | null> {
  const client = getRedisClient()
  const data = await client.get(`temp:${key}`)
  return data ? JSON.parse(data) : null
}

// Cleanup
export async function closeRedis(): Promise<void> {
  if (redis) {
    await redis.quit()
    redis = null
  }
}

export { redis }
