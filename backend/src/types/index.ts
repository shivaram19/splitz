import { Request } from 'express';
import { SplitType, TransactionStatus, PaymentMethod, NotificationType } from '@prisma/client';

// ============== API Response Types ==============
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    hasMore?: boolean;
  };
}

// ============== Auth Types ==============
export interface JWTPayload {
  userId: string;
  phone: string;
}

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

// ============== User Types ==============
export interface CreateUserDTO {
  phone: string;
  email?: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  upiId?: string;
}

export interface UpdateUserDTO {
  displayName?: string;
  avatarUrl?: string;
  upiId?: string;
  email?: string;
}

// ============== Group Types ==============
export interface CreateGroupDTO {
  name: string;
  description?: string;
  emoji?: string;
  memberIds: string[];
}

export interface UpdateGroupDTO {
  name?: string;
  description?: string;
  emoji?: string;
  simplifyDebts?: boolean;
}

// ============== Expense Types ==============
export interface CreateExpenseDTO {
  description: string;
  amount: number;
  category?: string;
  emoji?: string;
  notes?: string;
  splitType: SplitType;
  payerId: string;
  groupId?: string;
  splits: SplitInput[];
}

export interface SplitInput {
  userId: string;
  amount?: number;
  percentage?: number;
  shares?: number;
}

export interface UpdateExpenseDTO {
  description?: string;
  amount?: number;
  category?: string;
  notes?: string;
}

// ============== Transaction Types ==============
export interface CreateTransactionDTO {
  receiverId: string;
  amount: number;
  method?: PaymentMethod;
  note?: string;
}

export interface SettleTransactionDTO {
  referenceId?: string;
}

// ============== Notification Types ==============
export interface CreateNotificationDTO {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, unknown>;
}

// ============== Query Types ==============
export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface ExpenseFilters extends PaginationQuery {
  groupId?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  status?: TransactionStatus;
}

// ============== Balance Types ==============
export interface BalanceSummary {
  totalOwed: number;
  totalOwing: number;
  netBalance: number;
}

export interface FriendBalance {
  friendId: string;
  friendName: string;
  friendAvatar?: string;
  balance: number; // Positive = they owe you, Negative = you owe them
}

export interface GroupBalance {
  groupId: string;
  groupName: string;
  groupEmoji: string;
  balance: number;
}

// Re-export Prisma enums for convenience
export { SplitType, TransactionStatus, PaymentMethod, NotificationType };
