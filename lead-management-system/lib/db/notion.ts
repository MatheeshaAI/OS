import { Client } from '@notionhq/client'
import type { Lead, Conversation, ApprovalRequest } from '@/types'

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
})

const LEADS_DB_ID = process.env.NOTION_LEADS_DB_ID || ''
const CONVERSATIONS_DB_ID = process.env.NOTION_CONVERSATIONS_DB_ID || ''
const APPROVALS_DB_ID = process.env.NOTION_APPROVALS_DB_ID || ''

// Lead operations
export async function createLead(lead: Partial<Lead>): Promise<string> {
  try {
    const response = await notion.pages.create({
      parent: { database_id: LEADS_DB_ID },
      properties: {
        'Reference Number': {
          title: [{ text: { content: lead.referenceNumber || '' } }],
        },
        'Client Name': {
          rich_text: [{ text: { content: lead.clientName || '' } }],
        },
        'Phone': {
          phone_number: lead.phone || null,
        },
        'Email': {
          email: lead.email || null,
        },
        'Insurance Type': {
          select: { name: lead.insuranceType || 'Health' },
        },
        'Status': {
          select: { name: lead.status || 'New' },
        },
        'Lead Source': {
          select: { name: lead.leadSource || 'Email Auto' },
        },
        'Advisor': {
          select: { name: lead.advisor || '' },
        },
        'Quote Amount': {
          number: lead.quoteAmount || null,
        },
        'Date Created': {
          date: { start: lead.dateCreated || new Date().toISOString() },
        },
        'Approval Status': {
          select: { name: lead.approvalStatus || 'Pending' },
        },
        'AI Enabled': {
          checkbox: lead.aiEnabled ?? false,
        },
        'Conversation Count': {
          number: lead.conversationCount || 0,
        },
      },
    })

    return response.id
  } catch (error) {
    console.error('Error creating lead in Notion:', error)
    throw error
  }
}

export async function updateLead(
  leadId: string,
  updates: Partial<Lead>
): Promise<void> {
  try {
    const properties: any = {}

    if (updates.status) {
      properties['Status'] = { select: { name: updates.status } }
    }
    if (updates.phone) {
      properties['Phone'] = { phone_number: updates.phone }
    }
    if (updates.quoteAmount !== undefined) {
      properties['Quote Amount'] = { number: updates.quoteAmount }
    }
    if (updates.lastContact) {
      properties['Last Contact'] = {
        date: { start: updates.lastContact },
      }
    }
    if (updates.approvalStatus) {
      properties['Approval Status'] = {
        select: { name: updates.approvalStatus },
      }
    }
    if (updates.conversationCount !== undefined) {
      properties['Conversation Count'] = {
        number: updates.conversationCount,
      }
    }
    if (updates.notes) {
      properties['Notes'] = {
        rich_text: [{ text: { content: updates.notes } }],
      }
    }

    await notion.pages.update({
      page_id: leadId,
      properties,
    })
  } catch (error) {
    console.error('Error updating lead in Notion:', error)
    throw error
  }
}

export async function getLeadByReference(
  referenceNumber: string
): Promise<Lead | null> {
  try {
    const response = await notion.databases.query({
      database_id: LEADS_DB_ID,
      filter: {
        property: 'Reference Number',
        title: {
          equals: referenceNumber,
        },
      },
    })

    if (response.results.length === 0) return null

    const page: any = response.results[0]
    return parseNotionLead(page)
  } catch (error) {
    console.error('Error getting lead from Notion:', error)
    throw error
  }
}

export async function getLeadByPhone(phone: string): Promise<Lead | null> {
  try {
    const response = await notion.databases.query({
      database_id: LEADS_DB_ID,
      filter: {
        property: 'Phone',
        phone_number: {
          equals: phone,
        },
      },
    })

    if (response.results.length === 0) return null

    const page: any = response.results[0]
    return parseNotionLead(page)
  } catch (error) {
    console.error('Error getting lead by phone from Notion:', error)
    throw error
  }
}

export async function getAllLeads(
  filters?: {
    status?: string
    insuranceType?: string
    leadSource?: string
  }
): Promise<Lead[]> {
  try {
    const filterConditions: any[] = []

    if (filters?.status) {
      filterConditions.push({
        property: 'Status',
        select: { equals: filters.status },
      })
    }
    if (filters?.insuranceType) {
      filterConditions.push({
        property: 'Insurance Type',
        select: { equals: filters.insuranceType },
      })
    }
    if (filters?.leadSource) {
      filterConditions.push({
        property: 'Lead Source',
        select: { equals: filters.leadSource },
      })
    }

    const response = await notion.databases.query({
      database_id: LEADS_DB_ID,
      filter: filterConditions.length > 0
        ? { and: filterConditions }
        : undefined,
      sorts: [{ property: 'Date Created', direction: 'descending' }],
    })

    return response.results.map((page: any) => parseNotionLead(page))
  } catch (error) {
    console.error('Error getting leads from Notion:', error)
    throw error
  }
}

// Conversation operations
export async function createConversation(
  conversation: Partial<Conversation>
): Promise<string> {
  try {
    const response = await notion.pages.create({
      parent: { database_id: CONVERSATIONS_DB_ID },
      properties: {
        'Message ID': {
          title: [{ text: { content: conversation.id || '' } }],
        },
        'Lead': {
          relation: [{ id: conversation.leadId || '' }],
        },
        'Timestamp': {
          date: { start: conversation.timestamp || new Date().toISOString() },
        },
        'Direction': {
          select: { name: conversation.direction || 'Inbound' },
        },
        'Sender': {
          select: { name: conversation.sender || 'Client' },
        },
        'Message': {
          rich_text: [{ text: { content: conversation.message || '' } }],
        },
        'Status': {
          select: { name: conversation.status || 'Sent' },
        },
      },
    })

    return response.id
  } catch (error) {
    console.error('Error creating conversation in Notion:', error)
    throw error
  }
}

// Approval operations
export async function createApprovalRequest(
  approval: Partial<ApprovalRequest>
): Promise<string> {
  try {
    const response = await notion.pages.create({
      parent: { database_id: APPROVALS_DB_ID },
      properties: {
        'Queue ID': {
          title: [{ text: { content: approval.id || '' } }],
        },
        'Lead': {
          relation: [{ id: approval.leadId || '' }],
        },
        'Proposed Message': {
          rich_text: [{ text: { content: approval.proposedMessage || '' } }],
        },
        'Status': {
          select: { name: approval.status || 'Pending' },
        },
        'Requested At': {
          date: { start: approval.requestedAt || new Date().toISOString() },
        },
      },
    })

    return response.id
  } catch (error) {
    console.error('Error creating approval request in Notion:', error)
    throw error
  }
}

export async function getPendingApprovals(): Promise<ApprovalRequest[]> {
  try {
    const response = await notion.databases.query({
      database_id: APPROVALS_DB_ID,
      filter: {
        property: 'Status',
        select: { equals: 'Pending' },
      },
      sorts: [{ property: 'Requested At', direction: 'ascending' }],
    })

    return response.results.map((page: any) => parseNotionApproval(page))
  } catch (error) {
    console.error('Error getting pending approvals from Notion:', error)
    throw error
  }
}

// Helper functions
function parseNotionLead(page: any): Lead {
  const props = page.properties

  return {
    id: page.id,
    referenceNumber: props['Reference Number']?.title?.[0]?.text?.content || '',
    clientName: props['Client Name']?.rich_text?.[0]?.text?.content || '',
    phone: props['Phone']?.phone_number || '',
    email: props['Email']?.email || '',
    insuranceType: props['Insurance Type']?.select?.name || 'Health',
    status: props['Status']?.select?.name || 'New',
    leadSource: props['Lead Source']?.select?.name || 'Email Auto',
    advisor: props['Advisor']?.select?.name || '',
    quoteAmount: props['Quote Amount']?.number || undefined,
    vehicleMake: props['Vehicle Make']?.rich_text?.[0]?.text?.content || undefined,
    vehicleModel: props['Vehicle Model']?.rich_text?.[0]?.text?.content || undefined,
    vehicleYear: props['Vehicle Year']?.number || undefined,
    dateCreated: props['Date Created']?.date?.start || '',
    lastContact: props['Last Contact']?.date?.start || undefined,
    nextFollowUp: props['Next Follow-up']?.date?.start || undefined,
    approvalStatus: props['Approval Status']?.select?.name || 'Pending',
    aiEnabled: props['AI Enabled']?.checkbox || false,
    conversationCount: props['Conversation Count']?.number || 0,
    notes: props['Notes']?.rich_text?.[0]?.text?.content || undefined,
    whatsappThreadUrl: props['WhatsApp Thread']?.url || undefined,
    crmLink: props['CRM Link']?.url || undefined,
    tags: props['Tags']?.multi_select?.map((t: any) => t.name) || [],
    fullAddress: props['Address']?.rich_text?.[0]?.text?.content || undefined,
  }
}

function parseNotionApproval(page: any): ApprovalRequest {
  const props = page.properties

  return {
    id: props['Queue ID']?.title?.[0]?.text?.content || '',
    leadId: props['Lead']?.relation?.[0]?.id || '',
    lead: {} as Lead, // Will be populated separately
    proposedMessage: props['Proposed Message']?.rich_text?.[0]?.text?.content || '',
    status: props['Status']?.select?.name || 'Pending',
    requestedAt: props['Requested At']?.date?.start || '',
    resolvedAt: props['Resolved At']?.date?.start || undefined,
    resolvedBy: props['Resolved By']?.rich_text?.[0]?.text?.content || undefined,
    aiConfidence: 0, // Not stored in Notion
  }
}

export { notion }
