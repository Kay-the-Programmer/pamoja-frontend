export interface User {
  id: string;
  phone: string;
  name: string;
  language: string;
  isSuperAdmin?: boolean;
}

export type Role = 'ADMIN' | 'CO_ADMIN' | 'MEMBER';

export interface GroupSummary {
  id: string;
  name: string;
  currency: string;
  contributionAmount: string;
  frequency: string;
  status: string;
  role: Role;
  memberCount: number;
  nextDueDate: string | null;
  nextRecipientId: string | null;
}

export interface Member {
  id: string;
  userId: string;
  name: string;
  phone: string;
  role: Role;
  active: boolean;
  payoutPosition: number | null;
  joinedAt: string;
}

export interface GroupDetail {
  id: string;
  name: string;
  description: string | null;
  contributionAmount: string;
  currency: string;
  frequency: string;
  payoutMethod: 'FIXED' | 'RANDOM';
  gracePeriodDays: number;
  allowPartials: boolean;
  inviteCode: string;
  status: string;
  myRole: Role;
  myMemberId: string;
  members: Array<Member & { user?: User }>;
}

export interface Contribution {
  id: string;
  roundId: string;
  memberId: string;
  amount: string;
  status: 'PENDING' | 'AWAITING_APPROVAL' | 'PAID' | 'PARTIALLY_PAID' | 'DISPUTED' | 'CORRECTED' | 'REJECTED';
  evidenceUrl: string | null;
  recordedById: string;
  selfConfirmedAt: string | null;
  correctsId: string | null;
  claimedStatus: string | null;
  approvedById: string | null;
  approvedAt: string | null;
  createdAt: string;
  memberName?: string;
  recordedByName?: string;
}

export interface Payout {
  id: string;
  roundId: string;
  recipientId: string;
  amount: string;
  disbursedAt: string | null;
  confirmedAt: string | null;
  status: 'SCHEDULED' | 'DISBURSED' | 'CONFIRMED' | 'DISPUTED' | 'CORRECTED';
  correctsId: string | null;
  flaggedAt: string | null;
  createdAt: string;
  recipientName?: string;
}

export interface Round {
  id: string;
  cycleId: string;
  roundNo: number;
  recipientId: string;
  recipientName: string | null;
  dueDate: string;
  closedAt: string | null;
  isReadyForPayout: boolean;
  paidMemberIds: string[];
  missingMemberIds: string[];
  partialMemberIds: string[];
  activePayout?: Payout | null;
  contributions?: Contribution[];
}

export interface Cycle {
  id: string;
  groupId: string;
  startDate: string;
  roundLength: number;
  totalRounds: number;
  closedAt: string | null;
  rounds: Round[];
}

export interface RoundDetail extends Round {
  currency: string;
  contributionAmount: string;
  members: Array<{ id: string; name: string; userId: string }>;
  contributions: Contribution[];
}

export interface DisputeComment {
  authorId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface Dispute {
  id: string;
  groupId: string;
  relatedEntryType: 'contribution' | 'payout';
  relatedEntryId: string;
  raisedById: string;
  raisedByName?: string;
  reason: string;
  evidenceUrl: string | null;
  status: 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'ESCALATED';
  resolutionNote: string | null;
  comments: DisputeComment[];
  createdAt: string;
  resolvedAt: string | null;
}

export interface ActivityEntry {
  id: string;
  seq: number;
  action: string;
  entityType: string;
  entityId: string;
  actorName: string;
  metadata: Record<string, unknown> | null;
  hash: string;
  createdAt: string;
}

export interface IntegrityResult {
  valid: boolean;
  checked: number;
  brokenAtSeq: number | null;
  groupEntries: number;
}

export interface AdminStats {
  users: { total: number; newThisWeek: number; newThisMonth: number; activeToday: number };
  groups: { total: number; active: number; avgSize: number; activeCycles: number };
  memberships: { active: number };
  contributions: { total: number; settled: number; pendingApproval: number };
  payouts: { total: number; confirmed: number };
  disputes: { total: number; open: number };
  recentGroups: Array<{ id: string; name: string; status: string; memberCount: number; createdAt: string }>;
  generatedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'DUE_REMINDER' | 'PAYOUT_ALERT' | 'DISPUTE_UPDATE' | 'APPROVAL_REQUEST';
  channel: string;
  payload: { message?: string } | null;
  readAt: string | null;
  createdAt: string;
}
