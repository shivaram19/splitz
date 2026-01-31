import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Check, Clock, X } from 'lucide-react';
import { formatCurrency, formatRelativeTime, cn } from '@/utils';

type FilterType = 'all' | 'pending' | 'settled';

const mockActivities = [
  { id: '1', type: 'expense', user: 'Priya', action: 'added', desc: 'Dinner at Toit', amount: 4500, emoji: '🍕', status: 'pending', createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: '2', type: 'payment', user: 'You', action: 'paid', desc: 'to Rahul', amount: 1200, emoji: '💸', status: 'settled', createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: '3', type: 'expense', user: 'Vikram', action: 'added', desc: 'Uber to Airport', amount: 850, emoji: '🚗', status: 'pending', createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: '4', type: 'settlement', user: 'Sneha', action: 'settled', desc: 'Groceries split', amount: 650, emoji: '✅', status: 'settled', createdAt: new Date(Date.now() - 172800000).toISOString() },
  { id: '5', type: 'expense', user: 'Ananya', action: 'added', desc: 'Movie tickets', amount: 1800, emoji: '🎬', status: 'pending', createdAt: new Date(Date.now() - 259200000).toISOString() },
  { id: '6', type: 'group', user: 'Rahul', action: 'created', desc: 'Goa Trip 2024', amount: 0, emoji: '🏖️', status: 'settled', createdAt: new Date(Date.now() - 345600000).toISOString() },
];

export default function ActivityPage() {
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredActivities = mockActivities.filter((a) => {
    if (filter === 'all') return true;
    return a.status === filter;
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen"
    >
      {/* Header */}
      <header className="sticky top-0 z-40 px-5 py-4 bg-background-primary/80 backdrop-blur-xl
                         border-b border-glass-border">
        <h1 className="font-display text-2xl font-bold mb-4">Activity</h1>

        {/* Filter tabs */}
        <div className="flex gap-2">
          {(['all', 'pending', 'settled'] as FilterType[]).map((f) => (
            <motion.button
              key={f}
              whileTap={{ scale: 0.95 }}
              onClick={() => setFilter(f)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium capitalize transition-all',
                filter === f
                  ? 'bg-accent-purple text-white'
                  : 'bg-background-card text-gray-400 hover:text-white'
              )}
            >
              {f === 'pending' && <Clock className="w-4 h-4 inline mr-1" />}
              {f === 'settled' && <Check className="w-4 h-4 inline mr-1" />}
              {f}
            </motion.button>
          ))}
        </div>
      </header>

      {/* Activity List */}
      <div className="px-5 py-4">
        <AnimatePresence mode="popLayout">
          {filteredActivities.map((activity, index) => (
            <motion.div
              key={activity.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: index * 0.03 }}
              className="mb-3"
            >
              <ActivityItem activity={activity} />
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredActivities.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <Filter className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-500">No {filter} activities</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function ActivityItem({ activity }: { activity: typeof mockActivities[0] }) {
  const isPending = activity.status === 'pending';

  return (
    <motion.div
      whileHover={{ x: 4 }}
      className={cn(
        'relative flex items-center gap-4 p-4 rounded-2xl glass cursor-pointer overflow-hidden',
        isPending && 'border-l-2 border-warning'
      )}
    >
      {/* Emoji */}
      <div className="w-12 h-12 rounded-full bg-background-card flex items-center justify-center
                      text-2xl flex-shrink-0">
        {activity.emoji}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm">
          <span className="text-white">{activity.user}</span>
          <span className="text-gray-500"> {activity.action}</span>
        </p>
        <p className="text-gray-500 text-sm truncate">{activity.desc}</p>
      </div>

      {/* Amount & Time */}
      <div className="text-right flex-shrink-0">
        {activity.amount > 0 && (
          <p className={cn(
            'font-semibold',
            activity.type === 'payment' ? 'text-danger' :
            activity.status === 'settled' ? 'text-success' : 'text-white'
          )}>
            {activity.type === 'payment' ? '-' : ''}{formatCurrency(activity.amount)}
          </p>
        )}
        <p className="text-xs text-gray-600">{formatRelativeTime(activity.createdAt)}</p>
      </div>

      {/* Status badge */}
      {isPending && (
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-medium
                     bg-warning/20 text-warning"
        >
          pending
        </motion.span>
      )}
    </motion.div>
  );
}
