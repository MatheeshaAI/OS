# AI-Powered Lead Management & WhatsApp Automation System

A comprehensive web-based multi-agent system for automating lead capture, enrichment, and WhatsApp communication with AI assistance.

## 🚀 Overview

This system automates the entire lead management workflow:
- **Auto-captures** leads from email notifications
- **Auto-enriches** data via CRM web scraping
- **Auto-syncs** to Notion database
- **AI-powered** WhatsApp lead qualification with human approval
- **Admin control** via WhatsApp commands
- **Universal access** from any device via web interface

### Expected Outcomes
- **Time savings:** 2-3 hours/day (90+ hours/month)
- **Response time:** <5 minutes vs. current hours/days
- **Lead conversion:** +30% via faster engagement
- **Data accuracy:** 100% automated capture

## 📋 System Architecture

The system uses a multi-agent architecture with 6 specialized agents:

1. **Email Agent** - Monitors Gmail for lead notifications
2. **CRM Agent** - Scrapes lead details from CRM
3. **Notion Agent** - Maintains lead database
4. **WhatsApp AI Agent** - Intelligent lead engagement
5. **Admin Command Agent** - Processes admin commands
6. **Orchestration Agent** - Coordinates all agents

## 🛠️ Technology Stack

### Web Application
- **Framework:** Next.js 14 with TypeScript
- **Styling:** Tailwind CSS + shadcn/ui
- **Authentication:** NextAuth.js (Google OAuth)
- **Real-time:** WebSockets (Socket.io)

### Backend Services
- **Workflow:** n8n (self-hosted)
- **AI:** Claude 4 Sonnet API (Anthropic)
- **WhatsApp:** Evolution API
- **Database:** Notion API
- **Cache:** Redis
- **Scraping:** Playwright

## 📦 Installation

### Prerequisites

- Node.js 18+ and npm
- Redis server
- Notion account with API access
- Anthropic API key (Claude)
- Google Cloud Project (for OAuth)
- Evolution WhatsApp API setup
- n8n instance

### Step 1: Clone and Install

```bash
# Navigate to the project directory
cd lead-management-system

# Install dependencies
npm install --legacy-peer-deps
```

### Step 2: Environment Variables

Create a `.env.local` file in the `lead-management-system` directory:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials - see `.env.example` for all required variables.

### Step 3: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📚 Project Structure

```
OS/
└── lead-management-system/     # Next.js application
    ├── app/                    # Next.js app directory
    ├── components/             # React components
    ├── lib/                    # Libraries and utilities
    └── types/                  # TypeScript types
```

## 📖 Development Phases

### ✅ Phase 1: Foundation (COMPLETED)
- [x] Next.js 14 project setup
- [x] Project structure organization
- [x] Tailwind CSS and shadcn/ui components
- [x] NextAuth.js authentication
- [x] API routes for orchestration
- [x] Basic dashboard UI
- [x] Database client libraries (Notion, Redis)
- [x] Service integrations (Claude, WhatsApp, Orchestrator)

### 🔄 Phase 2-9: In Progress
See the PDD document for full details on upcoming phases.

## 🔒 Security

- Authentication via Google OAuth
- API endpoints protected with NextAuth
- Webhook endpoints secured with secrets
- Environment variables never committed
- Rate limiting on all endpoints

## 📝 License

This project is proprietary and confidential.

## 👤 Contact

**Client:** Matheesha Sarathchandra
**Organization:** InsuranceMarket.ae

---

**Version:** 1.0 (Phase 1 - Foundation)
**Last Updated:** January 2, 2026