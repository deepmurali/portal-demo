/**
 * agents.js — Re-exports from the centralized mockData layer.
 * Kept for backward compatibility with agent portal components.
 */
export { AGENTS as AGENT_LIST, CLIENTS, TASKS, LEADS, TRAINING, MESSAGES } from './mockData'

// AGENT (singular) re-export — the logged-in agent is Marcus Webb (a-001)
export { AGENTS } from './mockData'
export const AGENT = {
  name: 'Marcus Webb',
  initials: 'MW',
  email: 'agent@visionaryfinancial.com',
  role: 'Financial Professional',
  phone: '(602) 555-0147',
  region: 'Phoenix, AZ',
}
