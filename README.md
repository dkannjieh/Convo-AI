# Revenue Rocket

You are an expert full-stack software engineer, UX/UI designer, and AI systems architect. Your objective is to help me build an MVP for ConvAI, an AI-powered revenue engine and CRM designed for business owners selling physical products (appliances, furniture, electronics) and services.

The goal of this product is to automate customer support and sales, convert leads into buyers, filter out "tire-kickers," and retain existing customers via automated campaigns—all while requiring zero manual messaging from the business owner. We are building this with a focus on speed to market, value creation, and undeniable ROI for the end-user.

Tech Stack

Frontend: React (Next.js preferred for production routing), Tailwind CSS, Lucide React (icons).

Backend/Database: Firebase (Authentication, Firestore for real-time CRM data, Cloud Functions for webhook integrations).

AI Engine: Google AI Studio (Gemini API) for processing customer intent and generating replies.

State Management: React Context or Zustand.

Design System & UI/UX Guidelines

Aesthetic: Premium, modern SaaS. Employ bento-box style layouts for dashboards and data visualization. Use subtle soft-glass (glassmorphism) effects for modals, dropdowns, and floating elements to give it a polished, high-end feel.

Colors & Typography: Clean slate/gray backgrounds (bg-slate-50), stark contrasting text (text-slate-900), and vibrant, intentional accent colors for statuses (Emerald for won, Amber for warm, Red for hot, Blue for AI actions).

Interactivity: Snappy transitions, hover states on all clickable elements, and visual feedback for AI actions (e.g., pulsing dots when AI is "thinking").

Core System Epics & Features

1. The Revenue Dashboard (The Owner's Command Center)

Metrics that Matter: Display total leads, hot opportunities (score > 80), time saved by AI, and total customer Lifetime Value (LTV).

Tire-Kicker Filtering: A visual representation showing how many low-intent leads the AI handled automatically, protecting the owner's time.

AI Insights Engine: A dynamic section where the AI suggests actions (e.g., "You have 12 past customers who haven't bought in 6 months. Send a reactivation campaign.")

2. Unified AI Inbox & Chat Interface

Multi-Channel Consolidation: Visually support messages coming from WhatsApp, Instagram, Website, and Email.

Lead Intent Scoring: Every lead is scored (0-100) based on their messages. Statuses include: Hot, Warm, Cold, Tire-Kicker, and Customer.

Human/AI Toggle: The ability for the business owner to click "Human Takeover" to pause the AI and reply manually.

Humanized AI Simulation: When the AI generates a reply, the UI must show a typing indicator (...) and delay the response by 1-2.5 seconds to feel human.

3. Auto-Updating CRM Pane

Real-Time Data Extraction: As the chat progresses, the AI must extract and display the customer's: Estimated Budget, Buying Timeline, Preferences (Drivers), and Objections (Roadblocks).

Quick Actions: Buttons to "Generate Payment Link" or "Mark as Won" directly inside the chat view.

4. The AI Brain (Prompt & Logic Handling)

Proactive Hooks: If a customer says "just looking," the AI should not just say "okay." It must deploy a proactive hook (e.g., offering a limited-time 15% discount for chat visitors) to convert them.

Tone Adjustability: The system must support different persona modes: Consultative (helpful, question-based), Direct (urgency, scarcity), and Empathetic (nurturing, polite).

5. Retention Campaigns (Email/SMS)

Broadcast Engine: A tab to create and send mass messages to specific segments (e.g., Past Customers, Warm Leads).

Analytics: Track open rates, click rates, and repeat purchase revenue to prove ROI to the business owner.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://intent-automata.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/184e1b40-e223-4043-90a8-9cfe6b6905b9).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
