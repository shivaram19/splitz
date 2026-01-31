// ============== User Types ==============
export interface User {
  id: string;
  phone: string;
  email?: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  upiId?: string;
  totalOwed: number;
  totalOwing: number;
  createdAt: string;
}

export interface FriendBalance {
  friendId: string;
  friendName: string;
  friendAvatar?: string;
  balance: number;
}

// ============== Group Types ==============
export interface Group {
  id: string;
  name: string;
  description?: string;
  emoji: string;
  creatorId: string;
  members?: GroupMember[];
  _count?: {
    members: number;
    expenses: number;
  };
  userBalance?: number;
  isAdmin?: boolean;
}

export interface GroupMember {
  id: string;
  userId: string;
  balance: number;
  isAdmin: boolean;
  user: {
    id: string;
    displayName: string;
    username: string;
    avatarUrl?: string;
  };
}

// ============== Expense Types ==============
export type SplitType = 'EQUAL' | 'PERCENTAGE' | 'EXACT' | 'SHARES';
export type TransactionStatus = 'PENDING' | 'SETTLED' | 'CANCELLED' | 'DECLINED';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  emoji: string;
  notes?: string;
  splitType: SplitType;
  creatorId: string;
  payerId: string;
  groupId?: string;
  createdAt: string;
  payer?: {
    id: string;
    displayName: string;
    avatarUrl?: string;
  };
  group?: {
    id: string;
    name: string;
    emoji: string;
  };
  splits?: Split[];
}

export interface Split {
  id: string;
  expenseId: string;
  userId: string;
  amount: number;
  status: TransactionStatus;
  user?: {
    id: string;
    displayName: string;
    username: string;
    avatarUrl?: string;
  };
}

// ============== Transaction Types ==============
export type PaymentMethod = 'UPI' | 'BANK_TRANSFER' | 'WALLET' | 'CASH';

export interface Transaction {
  id: string;
  senderId: string;
  receiverId: string;
  amount: number;
  method: PaymentMethod;
  status: TransactionStatus;
  note?: string;
  referenceId?: string;
  createdAt: string;
  settledAt?: string;
  direction?: 'sent' | 'received';
  sender?: {
    id: string;
    displayName: string;
    username: string;
    avatarUrl?: string;
  };
  receiver?: {
    id: string;
    displayName: string;
    username: string;
    avatarUrl?: string;
  };
  otherUser?: {
    id: string;
    displayName: string;
    username: string;
    avatarUrl?: string;
  };
}

// ============== Activity Types ==============
export interface Activity {
  id: string;
  userId: string;
  action: string;
  description: string;
  expenseId?: string;
  groupId?: string;
  createdAt: string;
}

// ============== API Types ==============
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: PaginationMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  hasMore: boolean;
  totalPages?: number;
}

// ============== Form Types ==============
export interface CreateExpenseForm {
  description: string;
  amount: number;
  category: string;
  emoji: string;
  splitType: SplitType;
  groupId?: string;
  splitWith: string[];
}

export interface CreateGroupForm {
  name: string;
  description?: string;
  emoji: string;
  memberIds: string[];
}

// ============== Notification Types ==============
export type NotificationType = 
  | 'SPLIT_REQUEST'
  | 'PAYMENT_RECEIVED'
  | 'PAYMENT_REMINDER'
  | 'GROUP_INVITE'
  | 'SETTLEMENT';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  data?: Record<string, unknown>;
}
