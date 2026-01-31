// User Types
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
}

export interface FriendBalance {
  friendId: string;
  friendName: string;
  friendAvatar?: string;
  balance: number;
}

// Group Types
export interface Group {
  id: string;
  name: string;
  description?: string;
  emoji: string;
  memberCount?: number;
  expenseCount?: number;
  balance?: number;
}

// Expense Types
export type SplitType = 'EQUAL' | 'PERCENTAGE' | 'EXACT' | 'SHARES';
export type TransactionStatus = 'PENDING' | 'SETTLED' | 'CANCELLED';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  emoji: string;
  status: TransactionStatus;
  createdAt: string;
  payer?: {
    displayName: string;
    avatarUrl?: string;
  };
}

// Activity Types
export interface Activity {
  id: string;
  type: 'expense' | 'payment' | 'settlement' | 'group';
  user: string;
  action: string;
  desc: string;
  amount: number;
  emoji: string;
  status: 'pending' | 'settled';
  createdAt: string;
}

// Navigation Types
export type RootStackParamList = {
  Main: undefined;
  Login: undefined;
  ExpenseDetail: { id: string };
  GroupDetail: { id: string };
  AddExpense: { groupId?: string };
  CreateGroup: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Groups: undefined;
  Activity: undefined;
  Profile: undefined;
};
