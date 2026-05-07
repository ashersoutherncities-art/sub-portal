export type NavKey = 'dashboard' | 'projects' | 'opportunities' | 'messages' | 'files' | 'bids' | 'invoices' | 'compliance' | 'profile'

export const navItems: { key: NavKey; label: string }[] = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'projects', label: 'Projects' },
  { key: 'opportunities', label: 'Opportunities' },
  { key: 'messages', label: 'Messages' },
  { key: 'files', label: 'Files' },
  { key: 'bids', label: 'Bids & Change Orders' },
  { key: 'invoices', label: 'Invoices' },
  { key: 'compliance', label: 'Compliance' },
  { key: 'profile', label: 'Profile' },
]

export const vendorProfile = {
  company: 'Delta Siteworks LLC',
  trade: 'Site utilities and earthwork',
  contact: 'Maya Bennett',
  rating: 4.8,
  serviceArea: ['Charleston', 'Summerville', 'Goose Creek', 'Mount Pleasant'],
  bonding: '$2.5M single / $6M aggregate',
  insurance: 'Valid through Dec 31, 2026',
  workforce: '28 field staff, 4 PMs',
  safety: '287 days without recordable incident',
  paymentTerms: 'Net 21 ACH',
  diversity: 'WBE pending annual renewal',
}

export const dashboardStats = [
  { label: 'Active projects', value: '4', note: '2 mobilized this week' },
  { label: 'Open action items', value: '11', note: '3 due in 48 hours' },
  { label: 'Pending pay apps', value: '$184k', note: 'Next release May 15' },
  { label: 'Compliance health', value: '91%', note: '1 expiring document' },
]

export const projects = [
  {
    id: 'harbor',
    name: 'Harbor Row Townhomes',
    code: 'SCC-2417',
    location: 'North Charleston, SC',
    stage: 'Active construction',
    trade: 'Storm / sanitary package',
    superintendent: 'Eli Porter',
    nextMilestone: 'Underground rough inspection, May 12',
    completion: 72,
    status: 'At risk',
    health: 'Awaiting revised lift station submittal',
    tasks: [
      { title: 'Respond to RFI-028 grading tie-in', owner: 'Delta Siteworks', due: 'Today', state: 'Needs response' },
      { title: 'Upload as-built for Area C trenching', owner: 'Field engineer', due: 'May 9', state: 'In review' },
      { title: 'Confirm crew availability for paving prep', owner: 'Scheduler', due: 'May 10', state: 'Blocked' },
    ],
    files: [
      { folder: '01 Contracts', items: 6, updated: 'CO-004 signed yesterday' },
      { folder: '02 Drawings & Specs', items: 18, updated: 'Civil rev 7 posted' },
      { folder: '03 RFIs / Submittals', items: 22, updated: 'RFI-028 awaiting response' },
      { folder: '04 Daily Reports & Photos', items: 41, updated: 'Drone walk uploaded 8:14 AM' },
    ],
    rfi: [
      { id: 'RFI-028', subject: 'North drive grading tie-in at retaining wall', due: 'May 8', priority: 'High', status: 'Vendor response due' },
      { id: 'RFI-024', subject: 'Duct bank depth conflict at lot 14', due: 'Closed', priority: 'Medium', status: 'Answered' },
    ],
    notes: 'Internal-only note: strong production pace, but needs tighter documentation follow-through on closeout uploads.',
  },
  {
    id: 'riverside',
    name: 'Riverside Medical Office',
    code: 'SCC-2432',
    location: 'Summerville, SC',
    stage: 'Preconstruction',
    trade: 'Site demo and utilities',
    superintendent: 'Noah Briggs',
    nextMilestone: 'GMP scope alignment meeting, May 13',
    completion: 24,
    status: 'On track',
    health: 'Awaiting final alternates pricing',
    tasks: [
      { title: 'Submit VE alternate for ductile iron piping', owner: 'Estimator', due: 'May 9', state: 'In progress' },
      { title: 'Review temporary haul route exhibit', owner: 'PM', due: 'May 12', state: 'Queued' },
    ],
    files: [
      { folder: '01 Bid Documents', items: 12, updated: 'Addendum 03 synced' },
      { folder: '02 Scope Sheets', items: 5, updated: 'Clarified erosion controls' },
      { folder: '03 Procurement', items: 4, updated: 'Long-lead vendor matrix' },
    ],
    rfi: [{ id: 'PRFI-011', subject: 'Owner gas service tap responsibility', due: 'May 11', priority: 'Low', status: 'Open' }],
    notes: 'Internal-only note: excellent precon partner, frequently wins negotiated follow-on scopes.',
  },
  {
    id: 'magnolia',
    name: 'Magnolia Commons',
    code: 'SCC-2398',
    location: 'Goose Creek, SC',
    stage: 'Closeout',
    trade: 'Fine grading and punch',
    superintendent: 'Ava Campbell',
    nextMilestone: 'Owner punch verification, May 16',
    completion: 93,
    status: 'Closeout',
    health: 'Waiting on final COI renewal',
    tasks: [{ title: 'Upload final lien waiver package', owner: 'Accounting', due: 'May 14', state: 'Needs upload' }],
    files: [
      { folder: '01 Punch Lists', items: 9, updated: 'Area D reinspection passed' },
      { folder: '02 Warranty & Closeout', items: 7, updated: 'Warranty letter draft added' },
    ],
    rfi: [],
    notes: 'Internal-only note: reliable closer, good client communication, recommend for repeat occupied-site work.',
  },
]

export const opportunities = [
  { name: 'Kings Grant Apartments', fit: 'Recommended', due: 'May 20', package: 'Underground utilities', value: '$410k to $480k', action: 'Accept invite to bid' },
  { name: 'West Ashley Fire Station', fit: 'Match 89%', due: 'May 23', package: 'Site clearing and pad prep', value: '$190k to $250k', action: 'Request documents' },
  { name: 'Cane Bay Retail Phase II', fit: 'Invited', due: 'May 29', package: 'Earthwork and asphalt prep', value: '$540k to $620k', action: 'Submit intent to bid' },
]

export const messages = [
  {
    thread: 'Harbor Row, weekly coordination',
    from: 'Eli Porter',
    preview: 'Need your revised crew loading plan before tomorrow’s owner walk.',
    unread: 2,
    category: 'Project team',
  },
  {
    thread: 'AP, Magnolia Commons pay app 08',
    from: 'Southern Cities Accounting',
    preview: 'ACH advice posted. Final waiver is the last release condition.',
    unread: 0,
    category: 'Accounting',
  },
  {
    thread: 'Bid desk, Riverside alternates',
    from: 'Precon Desk',
    preview: 'Can you break out the rock allowance separately by 2 PM?',
    unread: 1,
    category: 'Preconstruction',
  },
]

export const bidItems = {
  bids: [
    { project: 'Riverside Medical Office', status: 'Pricing in progress', due: 'May 17, 2:00 PM', estimator: 'J. Morales', next: 'Upload clarifications and exclusions' },
    { project: 'Kings Grant Apartments', status: 'Intent received', due: 'May 20, 3:00 PM', estimator: 'L. Patel', next: 'Download bid set and scope sheet' },
  ],
  changeOrders: [
    { id: 'PCO-017', project: 'Harbor Row Townhomes', amount: '$18,420', reason: 'Additional unsuitable soils haul-off', status: 'Pending owner approval' },
    { id: 'PCO-014', project: 'Magnolia Commons', amount: '$6,880', reason: 'Concrete collar revision at MH-4', status: 'Approved, awaiting billing' },
  ],
}

export const invoices = [
  { id: 'APP-08', project: 'Harbor Row Townhomes', amount: '$96,400', status: 'Scheduled for payment', release: 'May 15 ACH batch', retainage: '$9,640 held' },
  { id: 'APP-04', project: 'Magnolia Commons', amount: '$41,860', status: 'Needs waiver', release: 'Blocked pending final unconditional', retainage: '$0 remaining' },
  { id: 'APP-02', project: 'Riverside Medical Office', amount: '$0', status: 'Draft shell created', release: 'Use for mobilization when awarded', retainage: '10% contract retainage' },
]

export const compliance = [
  { item: 'General liability COI', status: 'Current', detail: 'Expires Dec 31, 2026' },
  { item: 'Auto liability COI', status: 'Current', detail: 'Verified against contract minimums' },
  { item: 'W-9', status: 'Current', detail: 'Signed Jan 2026' },
  { item: 'EMR letter', status: 'Review soon', detail: 'Renewal due in 18 days' },
  { item: 'Trade license', status: 'Missing for one county', detail: 'Berkeley county license upload requested' },
]

export const onboarding = [
  'Master subcontract agreement and exhibits',
  'Safety manual acknowledgement',
  'ACH / vendor setup packet',
  'Preferred contacts and emergency roster',
  'Equipment list and mobilization checklist',
]

export const availability = [
  { week: 'May 12', crews: '2 pipe crews, 1 grading crew', status: 'Committed' },
  { week: 'May 19', crews: '1 pipe crew, 1 utility foreman', status: 'Limited capacity' },
  { week: 'May 26', crews: '2 grading crews', status: 'Open for recommendation feed' },
]
