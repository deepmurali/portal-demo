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
  email: 'Visionary.agent1@gmail.com',
  role: 'Financial Professional',
  phone: '(602) 555-0147',
  region: 'Phoenix, AZ',
}

export const CLIENTS = [
  {
    id: 'c-001',
    name: 'Sarah Chen',
    initials: 'SC',
    avatarColor: '#1A1A18',
    email: 'visionaryclient@gmail.com',
    phone: '(602) 555-0201',
    policyCount: 2,
    coverage: '$1,250,000',
    lastInteraction: 'May 14, 2026',
    status: 'Active',
    nextReview: 'Mar 12, 2027',
    policies: [
      { name: 'Term Life Insurance', id: 'TL-2022-0041', coverage: '$500,000', premium: '$142/mo', status: 'Active', badge: 'TERM', color: '#C47F5A' },
      { name: 'Index Universal Life', id: 'IUL-2023-0089', coverage: '$750,000', premium: '$310/mo', status: 'Active', badge: 'IUL', color: '#2D6A4F' },
    ],
  },
  {
    id: 'c-002',
    name: 'David Okonkwo',
    initials: 'DO',
    avatarColor: '#2D6A4F',
    email: 'visionaryclient@gmail.com',
    phone: '(602) 555-0342',
    policyCount: 1,
    coverage: '$500,000',
    lastInteraction: 'Apr 28, 2026',
    status: 'Active',
    nextReview: 'Sep 5, 2026',
    policies: [
      { name: 'Whole Life Insurance', id: 'WL-2021-0331', coverage: '$500,000', premium: '$220/mo', status: 'Active', badge: 'WHOLE', color: '#1A1A18' },
    ],
  },
  {
    id: 'c-003',
    name: 'Priya Nair',
    initials: 'PN',
    avatarColor: '#C47F5A',
    email: 'visionaryclient@gmail.com',
    phone: '(602) 555-0498',
    policyCount: 3,
    coverage: '$2,000,000',
    lastInteraction: 'May 2, 2026',
    status: 'Review Due',
    nextReview: 'Jun 15, 2026',
    policies: [
      { name: 'Term Life (20yr)', id: 'TL-2020-0177', coverage: '$1,000,000', premium: '$98/mo', status: 'Active', badge: 'TERM', color: '#C47F5A' },
      { name: 'Index Universal Life', id: 'IUL-2022-0054', coverage: '$750,000', premium: '$420/mo', status: 'Active', badge: 'IUL', color: '#2D6A4F' },
      { name: 'Fixed Annuity', id: 'ANN-2024-0012', coverage: '$250,000', premium: '$150/mo', status: 'Active', badge: 'ANN', color: '#6B6A63' },
    ],
  },
  {
    id: 'c-004',
    name: 'James Hartley',
    initials: 'JH',
    avatarColor: '#9B9A93',
    email: 'visionaryclient@gmail.com',
    phone: '(602) 555-0633',
    policyCount: 1,
    coverage: '$250,000',
    lastInteraction: 'Mar 20, 2026',
    status: 'At Risk',
    nextReview: 'Jul 1, 2026',
    policies: [
      { name: 'Term Life Insurance', id: 'TL-2023-0288', coverage: '$250,000', premium: '$67/mo', status: 'Grace Period', badge: 'TERM', color: '#D0342C' },
    ],
  },
  {
    id: 'c-005',
    name: 'Elena Vasquez',
    initials: 'EV',
    avatarColor: '#2D6A4F',
    email: 'visionaryclient@gmail.com',
    phone: '(602) 555-0711',
    policyCount: 2,
    coverage: '$1,000,000',
    lastInteraction: 'May 10, 2026',
    status: 'Active',
    nextReview: 'Nov 20, 2026',
    policies: [
      { name: 'Whole Life Insurance', id: 'WL-2020-0099', coverage: '$500,000', premium: '$310/mo', status: 'Active', badge: 'WHOLE', color: '#1A1A18' },
      { name: 'Term Life Insurance', id: 'TL-2024-0401', coverage: '$500,000', premium: '$52/mo', status: 'Active', badge: 'TERM', color: '#C47F5A' },
    ],
  },
]

export const TASKS = [
  { id: 't-001', clientId: 'c-003', clientName: 'Priya Nair', description: 'Send annual review summary and schedule follow-up call', dueDate: 'Jun 15, 2026', completed: false, priority: 'Urgent' },
  { id: 't-002', clientId: 'c-004', clientName: 'James Hartley', description: 'Follow up on missed premium — discuss grace period options', dueDate: 'Jun 10, 2026', completed: false, priority: 'Urgent' },
  { id: 't-003', clientId: 'c-001', clientName: 'Sarah Chen', description: 'Prepare IUL cash value projection for Q3 review', dueDate: 'Jun 20, 2026', completed: false, priority: 'Normal' },
  { id: 't-004', clientId: 'c-002', clientName: 'David Okonkwo', description: 'Discuss whole life conversion options — client expressed interest', dueDate: 'Jun 18, 2026', completed: false, priority: 'Normal' },
  { id: 't-005', clientId: null, clientName: null, description: 'Submit CE credits for Arizona license renewal', dueDate: 'Jun 30, 2026', completed: false, priority: 'High' },
  { id: 't-006', clientId: 'c-005', clientName: 'Elena Vasquez', description: 'Deliver birthday card and quarterly account update', dueDate: 'May 28, 2026', completed: true, priority: 'Normal' },
  { id: 't-007', clientId: 'c-001', clientName: 'Sarah Chen', description: 'Confirm beneficiary update form received by carrier', dueDate: 'May 20, 2026', completed: true, priority: 'High' },
  { id: 't-008', clientId: 'c-003', clientName: 'Priya Nair', description: 'Send fixed annuity illustration for consideration', dueDate: 'May 10, 2026', completed: true, priority: 'Normal' },
]

export const LEADS = [
  { id: 'l-001', name: 'Ramon Delgado', email: 'ramon.delgado@email.com', phone: '(480) 555-0182', status: 'New', date: 'Jun 5, 2026', source: 'Referral', notes: 'Mortgage protection, 2 kids, homeowner. Interested in 20yr term.' },
  { id: 'l-002', name: 'Tiffany Brooks', email: 'tiffany.brooks@email.com', phone: '(602) 555-0294', status: 'Contacted', date: 'Jun 1, 2026', source: 'Website', notes: 'Self-employed, age 42, retirement planning. Left 2 voicemails.' },
  { id: 'l-003', name: 'Omar Khalil', email: 'omar.khalil@email.com', phone: '(623) 555-0447', status: 'In Progress', date: 'May 20, 2026', source: 'LinkedIn', notes: 'Business owner, key-person policy. Discovery call completed May 25.' },
  { id: 'l-004', name: 'Cynthia Torres', email: 'cynthia.torres@email.com', phone: '(480) 555-0561', status: 'In Progress', date: 'May 12, 2026', source: 'Seminar', notes: 'Attended Phoenix Retirement Expo. Wants IUL proposal — income replacement strategy.' },
  { id: 'l-005', name: 'Brian Nakamura', email: 'brian.nakamura@email.com', phone: '(602) 555-0683', status: 'Converted', date: 'Apr 28, 2026', source: 'Referral', notes: 'Signed TL-2026-0512 on Jun 2. Referred by David Okonkwo.' },
  { id: 'l-006', name: 'Aaliyah Johnson', email: 'aaliyah.j@email.com', phone: '(602) 555-0722', status: 'New', date: 'Jun 6, 2026', source: 'Cold Outreach', notes: 'HR Director at local firm. Potential group benefits opportunity. No contact yet.' },
]

export const TRAINING = {
  trainer: {
    name: 'Kassandra Talavera',
    initials: 'KT',
    role: 'Marketing Director & Sr. Financial Professional',
    email: 'kassandra@visionaryfinancial.com',
    phone: '(602) 919-9245',
  },
  myProgress: [
    { milestone: 'New Agent Orientation', completed: true, date: 'Jan 15, 2026' },
    { milestone: 'Product Knowledge: Term Life', completed: true, date: 'Feb 1, 2026' },
    { milestone: 'Product Knowledge: IUL & Whole Life', completed: true, date: 'Feb 20, 2026' },
    { milestone: 'First 5 Client Presentations', completed: true, date: 'Mar 10, 2026' },
    { milestone: 'Compliance & Ethics Certification', completed: true, date: 'Mar 28, 2026' },
    { milestone: 'First Closed Case', completed: true, date: 'Apr 5, 2026' },
    { milestone: 'Advanced IUL Concepts Workshop', completed: false, date: 'Jul 1, 2026' },
    { milestone: 'Leadership Track: Team Building', completed: false, date: 'Sep 1, 2026' },
  ],
  trainees: [
    {
      id: 'tr-001',
      name: 'Jordan Mills',
      initials: 'JM',
      avatarColor: '#2D6A4F',
      email: 'jordan.mills@visionaryfinancial.com',
      startDate: 'Apr 1, 2026',
      progress: 5,
      total: 8,
      nextMilestone: 'Compliance & Ethics Certification',
      status: 'On Track',
    },
    {
      id: 'tr-002',
      name: 'Anika Patel',
      initials: 'AP',
      avatarColor: '#C47F5A',
      email: 'anika.patel@visionaryfinancial.com',
      startDate: 'May 1, 2026',
      progress: 3,
      total: 8,
      nextMilestone: 'First 5 Client Presentations',
      status: 'On Track',
    },
    {
      id: 'tr-003',
      name: 'Deonte Williams',
      initials: 'DW',
      avatarColor: '#9B9A93',
      email: 'deonte.williams@visionaryfinancial.com',
      startDate: 'Mar 1, 2026',
      progress: 4,
      total: 8,
      nextMilestone: 'Compliance & Ethics Certification',
      status: 'Behind',
    },
  ],
}

export const MESSAGES = [
  {
    id: 'm-001',
    sender: 'Kassandra Talavera',
    initials: 'KT',
    avatarColor: '#C47F5A',
    subject: 'Q2 Production Update',
    preview: "Marcus, great work this quarter! You're ahead of your Q2 target by 12%. Let's connect Friday to discuss the leadership track.",
    date: 'Today · 10:24 AM',
    unread: true,
    thread: [
      { from: 'Kassandra Talavera', initials: 'KT', avatarColor: '#C47F5A', content: "Marcus, great work this quarter! You're ahead of your Q2 target by 12%. Let's connect Friday to discuss the leadership track.", timestamp: 'Jun 6, 2026 · 10:24 AM', mine: false },
    ],
  },
  {
    id: 'm-002',
    sender: 'Home Office',
    initials: 'HO',
    avatarColor: '#1A1A18',
    subject: 'New Product: Indexed Annuities',
    preview: 'Effective July 1, we are adding two new indexed annuity products to our portfolio. Please review the training materials before the June 12 team meeting.',
    date: 'Jun 5 · 2:15 PM',
    unread: true,
    thread: [
      { from: 'Home Office', initials: 'HO', avatarColor: '#1A1A18', content: 'Effective July 1, we are adding two new indexed annuity products to our portfolio. Please review the attached product training materials before the next team meeting on June 12.', timestamp: 'Jun 5, 2026 · 2:15 PM', mine: false },
    ],
  },
  {
    id: 'm-003',
    sender: 'Jordan Mills',
    initials: 'JM',
    avatarColor: '#2D6A4F',
    subject: 'Question on IUL illustration',
    preview: "Hi Marcus, I'm working on my first IUL illustration and had a question about the cap rate assumption. Do you have 15 minutes?",
    date: 'Jun 4 · 9:03 AM',
    unread: false,
    thread: [
      { from: 'Jordan Mills', initials: 'JM', avatarColor: '#2D6A4F', content: "Hi Marcus, I'm working on my first IUL illustration for a prospect and had a question about the cap rate assumption. Do you have 15 minutes this week to walk me through it?", timestamp: 'Jun 4, 2026 · 9:03 AM', mine: false },
      { from: 'Marcus Webb', initials: 'MW', avatarColor: '#C47F5A', content: 'Of course! Grab some time on Thursday afternoon. Happy to walk through the illustration together.', timestamp: 'Jun 4, 2026 · 11:42 AM', mine: true },
    ],
  },
  {
    id: 'm-004',
    sender: 'Compliance Team',
    initials: 'CT',
    avatarColor: '#6B6A63',
    subject: 'CE Credit Reminder',
    preview: 'This is a reminder that your continuing education credits for your Arizona license renewal are due by June 30, 2026.',
    date: 'Jun 2 · 8:00 AM',
    unread: false,
    thread: [
      { from: 'Compliance Team', initials: 'CT', avatarColor: '#6B6A63', content: 'This is a reminder that your continuing education credits for your Arizona license renewal are due by June 30, 2026. You currently have 14 of 24 required credits completed. Please log in to the training portal to complete your remaining credits.', timestamp: 'Jun 2, 2026 · 8:00 AM', mine: false },
    ],
  },
]
