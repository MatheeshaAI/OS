'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Lead, Agent } from '@/types'

export default function DashboardPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [stats, setStats] = useState({
    leadsToday: 0,
    avgResponseTime: '0 min',
    conversionRate: '0%',
    aiAutoRate: '0%',
  })
  const [agents, setAgents] = useState<Agent[]>([
    { name: 'email_agent', status: 'idle', errorCount: 0 },
    { name: 'crm_agent', status: 'idle', errorCount: 0 },
    { name: 'notion_agent', status: 'idle', errorCount: 0 },
    { name: 'whatsapp_agent', status: 'idle', errorCount: 0 },
  ])

  useEffect(() => {
    // Fetch leads and stats
    fetchLeads()
    // TODO: Set up WebSocket for real-time updates
  }, [])

  const fetchLeads = async () => {
    try {
      const response = await fetch('/api/leads')
      const data = await response.json()
      if (data.success) {
        setLeads(data.data || [])
        // Calculate stats
        const today = new Date().toISOString().split('T')[0]
        const leadsToday = (data.data || []).filter((lead: Lead) =>
          lead.dateCreated.startsWith(today)
        ).length
        setStats((prev) => ({ ...prev, leadsToday }))
      }
    } catch (error) {
      console.error('Error fetching leads:', error)
    }
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active':
        return 'success'
      case 'idle':
        return 'secondary'
      case 'error':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">
          {new Date().toLocaleDateString('en-AE', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leads Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.leadsToday}</div>
            <p className="text-xs text-muted-foreground">+20% from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgResponseTime}</div>
            <p className="text-xs text-muted-foreground">-40% from last week</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.conversionRate}</div>
            <p className="text-xs text-muted-foreground">+5% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Auto-Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.aiAutoRate}</div>
            <p className="text-xs text-muted-foreground">+10% from last week</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Leads */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Leads</CardTitle>
          <CardDescription>Latest leads captured by the system</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {leads.slice(0, 10).map((lead) => (
              <div
                key={lead.id}
                className="flex items-center justify-between border-b pb-4 last:border-0"
              >
                <div className="space-y-1">
                  <p className="font-medium">{lead.clientName}</p>
                  <p className="text-sm text-muted-foreground">
                    {lead.insuranceType} • {lead.referenceNumber}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={lead.status === 'New' ? 'default' : 'secondary'}>
                    {lead.status}
                  </Badge>
                  <p className="text-sm text-muted-foreground">
                    {new Date(lead.dateCreated).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {leads.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No leads yet. The system will capture leads automatically.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Agent Status */}
      <Card>
        <CardHeader>
          <CardTitle>System Agents</CardTitle>
          <CardDescription>Real-time status of all agents</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {agents.map((agent) => (
              <div key={agent.name} className="flex flex-col space-y-2 border rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium capitalize">
                    {agent.name.replace('_', ' ')}
                  </p>
                  <Badge variant={getStatusBadgeVariant(agent.status)}>
                    {agent.status}
                  </Badge>
                </div>
                {agent.lastTask && (
                  <p className="text-xs text-muted-foreground">{agent.lastTask}</p>
                )}
                {agent.lastTaskTime && (
                  <p className="text-xs text-muted-foreground">
                    {new Date(agent.lastTaskTime).toLocaleTimeString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
