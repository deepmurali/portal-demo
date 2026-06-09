/**
 * agents.js — Compatibility re-exports from the centralized mockData layer.
 */

export {
  ADMIN,
  AGENTS,
  CLIENTS,
  LEADS,
  MESSAGES,
  TASKS,
  TRAINING,
} from './mockData'

export { AGENTS as AGENT_LIST } from './mockData'

export const AGENT = {
  name: 'Marcus Webb',
  initials: 'MW',
  email: 'visionary.agent1@gmail.com',
  role: 'Financial Professional',
  phone: '(602) 555-0147',
  region: 'Phoenix, AZ',
}
