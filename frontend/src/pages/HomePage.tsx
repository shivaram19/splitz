import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bell, Search, Wallet, Send, Receipt, Users, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/hooks/useAuth';
import { formatCurrency, cn } from '@/utils';
import type { FriendBalance, Expense } from '@/types';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function HomePage() {
  const { user } = useAuthStore();
  const [friends] = useState<FriendBalance[]>([
    { friendId: '1', friendName: 'Priya', friendAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=priya', balance: 450 },
    { friendId: '2', friendName: 'Rahul', friendAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rahul', balance: -1200 },
    { friendId: '3', friendName: 'Sneha', friendAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sneha', balance: 850 },
    { friendId: '4', friendName: 'Vikram', friendAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=vikram', balance: -320 },
    { friendId: '5', friendName: 'Ananya', friendAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ananya', balance: 1500 },
  ]);

  const [activities] = useState([
    { id: '1', user: 'Priya', action: 'paid you', amount: 450, emoji: '🍕', desc: 'Dinner at Toit', time: '2h ago', type: 'received' },
    { id: '2', user: 'You', action: 'added', amount: 850, emoji: '🚗', desc: 'Uber to Airport', time: '5h ago', type: 'expense' },
    { id: '3', user: 'Rahul', action: 'owes you', amount: 1200, emoji: '🎬', desc: 'Movie tickets', time: '1d ago', type: 'pending' },
    { id: '4', user: 'Sneha', action: 'settled up', amount: 320, emoji: '🛒', desc: 'Groceries', time: '2d ago', type: 'settled' },
  ]);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen"
    >
      {/* Header */}
      <Header />

      {/* Stories / Friends with balances */}
      <StoriesSection friends={friends} />

      {/* Quick Actions */}
      <QuickActions />

      {/* Balance Card */}
      <motion.div variants={itemVariants} className="px-5 mb-6">
        <BalanceCard
          totalOwed={user?.totalOwed || 2450}
          totalOwing={user?.totalOwing || 1520}
        />
      </motion.div>

      {/* Activity Feed */}
      <motion.div variants={itemVariants} className="px-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-semibold">Recent Activity</h2>
          <button className="text-accent-purple text-sm font-medium flex items-center gap-1">
            See all <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <ActivityFeed activities={activities} />
      </motion.div>
    </motion.div>
  );
}

function Header() {
  return (
    <motion.header
      variants={itemVariants}
      className="sticky top-0 z-40 px-5 py-4 bg-background-primary/80 backdrop-blur-xl
                 border-b border-glass-border"
    >
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-extrabold gradient-text tracking-tight">
          splitz
        </h1>
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2.5 rounded-full glass"
          >
            <Search className="w-5 h-5" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-2.5 rounded-full glass relative"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-danger rounded-full" />
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
}

function StoriesSection({ friends }: { friends: FriendBalance[] }) {
  return (
    <motion.div variants={itemVariants} className="py-4 border-b border-glass-border">
      <div className="flex gap-4 px-5 overflow-x-auto hide-scrollbar">
        {/* Add new */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex flex-col items-center gap-2 flex-shrink-0"
        >
          <div className="w-[68px] h-[68px] rounded-full border-2 border-dashed border-gray-600 
                          flex items-center justify-center bg-background-card">
            <span className="text-2xl">+</span>
          </div>
          <span className="text-xs text-gray-500">Add</span>
        </motion.button>

        {/* Friends */}
        {friends.map((friend, index) => (
          <motion.button
            key={friend.friendId}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex flex-col items-center gap-2 flex-shrink-0"
          >
            <div className={cn(
              'p-[3px] rounded-full',
              friend.balance > 0 
                ? 'bg-gradient-to-r from-success to-emerald-400' 
                : friend.balance < 0 
                  ? 'bg-gradient-to-r from-warning to-orange-400'
                  : 'bg-glass-border'
            )}>
              <div className="w-[62px] h-[62px] rounded-full bg-background-primary p-[3px]">
                <img
                  src={friend.friendAvatar}
                  alt={friend.friendName}
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>
            <span className="text-xs text-gray-400 max-w-[68px] truncate">
              {friend.friendName}
            </span>
            <span className={cn(
              'text-[10px] font-semibold',
              friend.balance > 0 ? 'text-success' : friend.balance < 0 ? 'text-warning' : 'text-gray-500'
            )}>
              {friend.balance > 0 ? `+${formatCurrency(friend.balance)}` : 
               friend.balance < 0 ? formatCurrency(friend.balance) : 'settled'}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

function QuickActions() {
  const actions = [
    { icon: Receipt, label: 'Split', gradient: 'from-accent-purple to-accent-violet' },
    { icon: Send, label: 'Request', gradient: 'from-accent-pink to-rose-500' },
    { icon: Wallet, label: 'Pay', gradient: 'from-success to-emerald-400' },
    { icon: Users, label: 'Group', gradient: 'from-warning to-orange-400' },
  ];

  return (
    <motion.div variants={itemVariants} className="px-5 py-6">
      <div className="grid grid-cols-4 gap-3">
        {actions.map((action, index) => (
          <motion.button
            key={action.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.05 }}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            className="flex flex-col items-center gap-2.5 p-4 rounded-2xl glass"
          >
            <div className={cn(
              'w-11 h-11 rounded-xl flex items-center justify-center bg-gradient-to-br',
              action.gradient
            )}>
              <action.icon className="w-5 h-5 text-white" />
            </div>
            <span className="text-xs text-gray-400 font-medium">{action.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

function BalanceCard({ totalOwed, totalOwing }: { totalOwed: number; totalOwing: number }) {
  const netBalance = totalOwed - totalOwing;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-accent-purple via-accent-violet to-accent-pink"
    >
      {/* Decorative circles */}
      <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-white/10" />
      <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/5" />

      <div className="relative z-10">
        <p className="text-white/70 text-sm mb-1">Net Balance</p>
        <h2 className="font-display text-4xl font-bold text-white mb-6 tracking-tight">
          {netBalance >= 0 ? '+' : ''}{formatCurrency(netBalance)}
        </h2>

        <div className="flex gap-8">
          <div>
            <p className="text-white/60 text-xs mb-1">You're owed</p>
            <p className="text-lg font-semibold text-success flex items-center gap-1">
              ↑ {formatCurrency(totalOwed)}
            </p>
          </div>
          <div>
            <p className="text-white/60 text-xs mb-1">You owe</p>
            <p className="text-lg font-semibold text-warning flex items-center gap-1">
              ↓ {formatCurrency(totalOwing)}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ActivityFeed({ activities }: { activities: any[] }) {
  return (
    <div className="flex flex-col gap-3">
      {activities.map((activity, index) => (
        <motion.div
          key={activity.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 + index * 0.05 }}
          whileHover={{ x: 4 }}
          className="relative flex items-center gap-4 p-4 rounded-2xl glass cursor-pointer
                     overflow-hidden group"
        >
          {/* Left accent line */}
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-accent-purple to-accent-pink
                          opacity-0 group-hover:opacity-100 transition-opacity" />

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
            <p className={cn(
              'font-semibold',
              activity.type === 'received' ? 'text-success' :
              activity.type === 'pending' ? 'text-warning' :
              'text-white'
            )}>
              {activity.type === 'received' ? '+' : ''}{formatCurrency(activity.amount)}
            </p>
            <p className="text-xs text-gray-600">{activity.time}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
