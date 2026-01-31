import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Merge Tailwind classes
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format currency (INR)
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Format relative time
export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const then = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - then.getTime()) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  
  return then.toLocaleDateString('en-IN', { 
    day: 'numeric', 
    month: 'short' 
  });
}

// Truncate text
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length) + '...';
}

// Get initials from name
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

// Generate avatar URL
export function getAvatarUrl(seed: string): string {
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
}

// Expense categories with emojis
export const EXPENSE_CATEGORIES = [
  { id: 'food', name: 'Food', emoji: '🍕' },
  { id: 'drinks', name: 'Drinks', emoji: '🍻' },
  { id: 'transport', name: 'Transport', emoji: '🚗' },
  { id: 'groceries', name: 'Groceries', emoji: '🛒' },
  { id: 'rent', name: 'Rent', emoji: '🏠' },
  { id: 'utilities', name: 'Utilities', emoji: '💡' },
  { id: 'entertainment', name: 'Entertainment', emoji: '🎬' },
  { id: 'shopping', name: 'Shopping', emoji: '🛍️' },
  { id: 'travel', name: 'Travel', emoji: '✈️' },
  { id: 'general', name: 'General', emoji: '💸' },
] as const;

// Get category by ID
export function getCategory(id: string) {
  return EXPENSE_CATEGORIES.find((c) => c.id === id) || EXPENSE_CATEGORIES[9];
}

// Group emojis
export const GROUP_EMOJIS = [
  '👥', '🏠', '🍕', '✈️', '🎉', '💼', '🎮', '🏖️', 
  '🍱', '🚗', '🎬', '💪', '📚', '🎵', '⚽', '🛒'
];
