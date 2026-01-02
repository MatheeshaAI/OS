import type { Task, AgentType, Lead } from '@/types'
import { generateTaskId } from '@/lib/utils'
import { enqueueTask, updateAgentState, getAgentState } from '@/lib/db/redis'

export class Orchestrator {
  private static instance: Orchestrator

  static getInstance(): Orchestrator {
    if (!Orchestrator.instance) {
      Orchestrator.instance = new Orchestrator()
    }
    return Orchestrator.instance
  }

  async routeTask(
    sourceAgent: AgentType,
    targetAgent: AgentType,
    action: string,
    payload: any,
    priority: 'high' | 'medium' | 'low' = 'medium'
  ): Promise<string> {
    const task: Task = {
      task_id: generateTaskId(),
      timestamp: new Date().toISOString(),
      source_agent: sourceAgent,
      target_agent: targetAgent,
      priority,
      action,
      payload,
      metadata: {
        retry_count: 0,
        max_retries: 3,
      },
    }

    await enqueueTask(task)
    console.log(`Task ${task.task_id} routed from ${sourceAgent} to ${targetAgent}`)

    return task.task_id
  }

  async handleEmailCaptured(emailData: {
    referenceNumber: string
    clientName: string
    clientEmail?: string
    insuranceType: string
    advisor: string
  }): Promise<void> {
    // Route to CRM agent for data enrichment
    await this.routeTask(
      'email_agent',
      'crm_agent',
      'scrape_crm',
      emailData,
      'high'
    )
  }

  async handleCRMScraped(crmData: {
    referenceNumber: string
    phone?: string
    fullAddress?: string
    quotedPrice?: number
    vehicleMake?: string
    vehicleModel?: string
    vehicleYear?: number
  }): Promise<void> {
    // Route to Notion agent to create/update lead
    await this.routeTask(
      'crm_agent',
      'notion_agent',
      'create_lead',
      crmData,
      'high'
    )
  }

  async handleLeadCreated(lead: Lead): Promise<void> {
    // Route to WhatsApp agent to send greeting (if phone available)
    if (lead.phone) {
      await this.routeTask(
        'notion_agent',
        'whatsapp_agent',
        'send_greeting',
        { lead },
        'medium'
      )
    }
  }

  async handleWhatsAppMessage(message: {
    from: string
    message: string
    timestamp: string
  }): Promise<void> {
    // Route to WhatsApp AI agent for response generation
    await this.routeTask(
      'whatsapp_agent',
      'whatsapp_agent',
      'generate_response',
      message,
      'high'
    )
  }

  async handleApprovalNeeded(approval: {
    leadId: string
    proposedMessage: string
    confidence: number
  }): Promise<void> {
    // Route to admin for approval (via WhatsApp notification)
    await this.routeTask(
      'whatsapp_agent',
      'admin_agent',
      'request_approval',
      approval,
      'high'
    )
  }

  async handleApprovalGranted(approval: {
    approvalId: string
    message: string
    to: string
  }): Promise<void> {
    // Route back to WhatsApp agent to send message
    await this.routeTask(
      'admin_agent',
      'whatsapp_agent',
      'send_approved_message',
      approval,
      'high'
    )
  }

  async handleAdminCommand(command: {
    command: string
    args: string[]
    executedBy: string
  }): Promise<void> {
    // Route to admin agent for processing
    await this.routeTask(
      'admin_agent',
      'admin_agent',
      'process_command',
      command,
      'high'
    )
  }

  async updateAgentStatus(
    agentName: AgentType,
    status: 'active' | 'idle' | 'error' | 'offline',
    lastTask?: string
  ): Promise<void> {
    const currentState = await getAgentState(agentName)

    await updateAgentState({
      name: agentName,
      status,
      lastTask,
      lastTaskTime: new Date().toISOString(),
      errorCount: status === 'error' ? (currentState?.errorCount || 0) + 1 : 0,
    })
  }

  async handleError(
    agentName: AgentType,
    error: Error,
    task?: Task
  ): Promise<void> {
    console.error(`Error in ${agentName}:`, error)

    await this.updateAgentStatus(agentName, 'error', task?.action)

    // Retry logic
    if (task && task.metadata.retry_count < task.metadata.max_retries) {
      task.metadata.retry_count++
      await enqueueTask(task)
      console.log(`Retrying task ${task.task_id} (attempt ${task.metadata.retry_count})`)
    } else {
      // Max retries reached, notify admin
      await this.routeTask(
        agentName,
        'admin_agent',
        'error_notification',
        {
          agent: agentName,
          error: error.message,
          task: task?.action,
        },
        'high'
      )
    }
  }

  // Workflow orchestration methods
  async executeEmailToNotionWorkflow(emailData: {
    referenceNumber: string
    clientName: string
    clientEmail?: string
    insuranceType: string
    advisor: string
  }): Promise<void> {
    try {
      // Step 1: Mark email agent as active
      await this.updateAgentStatus('email_agent', 'active', 'Processing email')

      // Step 2: Trigger CRM scraping
      await this.handleEmailCaptured(emailData)
      await this.updateAgentStatus('email_agent', 'idle')
    } catch (error) {
      await this.handleError('email_agent', error as Error)
    }
  }

  async executeWhatsAppResponseWorkflow(message: {
    from: string
    message: string
    timestamp: string
  }): Promise<void> {
    try {
      await this.updateAgentStatus('whatsapp_agent', 'active', 'Processing message')
      await this.handleWhatsAppMessage(message)
    } catch (error) {
      await this.handleError('whatsapp_agent', error as Error)
    }
  }
}

export const orchestrator = Orchestrator.getInstance()
