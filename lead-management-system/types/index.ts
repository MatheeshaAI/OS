// Lead types
export interface Lead {
  id: string
  referenceNumber: string
  clientName: string
  phone: string
  email: string
  insuranceType: 'Health' | 'Motor' | 'Travel' | 'Life' | 'Home'
  status: 'New' | 'Contacted' | 'Qualified' | 'Quoted' | 'Won' | 'Lost' | 'On Hold'
  leadSource: 'Email Auto' | 'WhatsApp' | 'Website' | 'Referral' | 'Walk-in'
  advisor: string
  quoteAmount?: number
  vehicleMake?: string
  vehicleModel?: string
  vehicleYear?: number
  dateCreated: string
  lastContact?: string
  nextFollowUp?: string
  approvalStatus: 'Pending' | 'Approved' | 'Blocked'
  aiEnabled: boolean
  conversationCount: number
  notes?: string
  whatsappThreadUrl?: string
  crmLink?: string
  tags?: string[]
  fullAddress?: string
}

// Conversation types
export interface Conversation {
  id: string
  leadId: string
  timestamp: string
  direction: 'Inbound' | 'Outbound'
  sender: 'Client' | 'AI' | 'Human'
  message: string
  status: 'Pending' | 'Approved' | 'Sent' | 'Delivered' | 'Read' | 'Rejected'
  aiConfidence?: number
}

// Approval Queue types
export interface ApprovalRequest {
  id: string
  leadId: string
  lead: Lead
  proposedMessage: string
  status: 'Pending' | 'Approved' | 'Rejected' | 'Edited'
  requestedAt: string
  resolvedAt?: string
  resolvedBy?: string
  aiConfidence: number
  reasoning?: string
}

// Agent types
export type AgentType =
  | 'email_agent'
  | 'crm_agent'
  | 'notion_agent'
  | 'whatsapp_agent'
  | 'admin_agent'
  | 'orchestrator'

export type AgentStatus = 'active' | 'idle' | 'error' | 'offline'

export interface Agent {
  name: AgentType
  status: AgentStatus
  lastTask?: string
  lastTaskTime?: string
  errorCount: number
}

// Task types
export interface Task {
  task_id: string
  timestamp: string
  source_agent: AgentType
  target_agent: AgentType
  priority: 'high' | 'medium' | 'low'
  action: string
  payload: any
  metadata: {
    retry_count: number
    max_retries: number
  }
}

// Email parsing types
export interface ParsedEmail {
  clientName: string
  insuranceType: string
  advisor: string
  referenceNumber: string
  clientEmail?: string
}

// CRM scraping types
export interface CRMData {
  phone?: string
  fullAddress?: string
  quotedPrice?: number
  vehicleMake?: string
  vehicleModel?: string
  vehicleYear?: number
}

// WhatsApp types
export interface WhatsAppMessage {
  from: string
  message: string
  timestamp: string
  messageId: string
}

export interface WhatsAppResponse {
  to: string
  message: string
  needsApproval: boolean
  confidence: number
}

// Admin command types
export interface AdminCommand {
  command: string
  args: string[]
  executedAt: string
  executedBy: string
  result?: any
}

// Analytics types
export interface Analytics {
  leadsToday: number
  avgResponseTime: number
  conversionRate: number
  aiAutoRate: number
  leadsBySource: Record<string, number>
  leadsByStatus: Record<string, number>
  leadsByType: Record<string, number>
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Notion database types
export interface NotionPage {
  id: string
  properties: Record<string, any>
  created_time: string
  last_edited_time: string
}

// Redis cache types
export interface CacheEntry<T = any> {
  key: string
  value: T
  ttl?: number
}

// WebSocket event types
export type WebSocketEvent =
  | 'new_lead'
  | 'approval_needed'
  | 'agent_status_change'
  | 'whatsapp_message'
  | 'lead_updated'

export interface WebSocketMessage {
  event: WebSocketEvent
  data: any
  timestamp: string
}

// System health types
export interface SystemHealth {
  uptime: number
  agents: Agent[]
  errorRate: number
  lastError?: string
  lastErrorTime?: string
}

// Configuration types
export interface Config {
  notion: {
    apiKey: string
    leadsDbId: string
    conversationsDbId: string
    approvalsDbId: string
  }
  anthropic: {
    apiKey: string
    model: string
  }
  evolution: {
    apiUrl: string
    apiKey: string
    instance: string
  }
  redis: {
    url: string
  }
  admin: {
    email: string
    phone: string
  }
}
