import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Users, ChevronRight, Search } from 'lucide-react';
import { formatCurrency, cn, GROUP_EMOJIS } from '@/utils';

const mockGroups = [
  { id: '1', name: 'Goa Trip 2024 🏖️', emoji: '🏖️', memberCount: 5, balance: 2450, expenseCount: 12 },
  { id: '2', name: 'Flat 302 Expenses', emoji: '🏠', memberCount: 3, balance: -1200, expenseCount: 45 },
  { id: '3', name: 'Weekend Foodies', emoji: '🍕', memberCount: 6, balance: 850, expenseCount: 28 },
  { id: '4', name: 'Office Lunch Gang', emoji: '🍱', memberCount: 8, balance: 0, expenseCount: 120 },
];

export default function GroupsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  const filteredGroups = mockGroups.filter((g) =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen"
    >
      {/* Header */}
      <header className="sticky top-0 z-40 px-5 py-4 bg-background-primary/80 backdrop-blur-xl
                         border-b border-glass-border">
        <div className="flex items-center justify-between mb-4">
          <h1 className="font-display text-2xl font-bold">Groups</h1>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreateModal(true)}
            className="p-2.5 rounded-full btn-gradient"
          >
            <Plus className="w-5 h-5" />
          </motion.button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search groups..."
            className="w-full pl-12 pr-4 py-3 bg-background-card rounded-xl border border-glass-border
                       text-white placeholder:text-gray-600 focus:border-accent-purple transition-colors"
          />
        </div>
      </header>

      {/* Groups List */}
      <div className="px-5 py-4 space-y-3">
        {filteredGroups.map((group, index) => (
          <motion.div
            key={group.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ x: 4 }}
            className="p-4 rounded-2xl glass cursor-pointer group"
          >
            <div className="flex items-center gap-4">
              {/* Emoji */}
              <div className="w-14 h-14 rounded-2xl bg-background-card flex items-center justify-center
                              text-3xl flex-shrink-0">
                {group.emoji}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white truncate">{group.name}</h3>
                <p className="text-sm text-gray-500">
                  {group.memberCount} members · {group.expenseCount} expenses
                </p>
              </div>

              {/* Balance & Arrow */}
              <div className="flex items-center gap-2">
                <div className="text-right">
                  <p className={cn(
                    'font-semibold text-sm',
                    group.balance > 0 ? 'text-success' :
                    group.balance < 0 ? 'text-warning' : 'text-gray-500'
                  )}>
                    {group.balance > 0 ? `+${formatCurrency(group.balance)}` :
                     group.balance < 0 ? formatCurrency(group.balance) : 'settled'}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
              </div>
            </div>
          </motion.div>
        ))}

        {filteredGroups.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-500">No groups found</p>
          </div>
        )}
      </div>

      {/* Create Group Modal */}
      {showCreateModal && (
        <CreateGroupModal onClose={() => setShowCreateModal(false)} />
      )}
    </motion.div>
  );
}

function CreateGroupModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('👥');

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[430px] bg-background-secondary rounded-t-3xl p-6 pb-10"
      >
        {/* Handle */}
        <div className="w-12 h-1.5 bg-gray-700 rounded-full mx-auto mb-6" />

        <h2 className="font-display text-xl font-bold mb-6">Create Group</h2>

        {/* Emoji picker */}
        <div className="mb-6">
          <label className="text-sm text-gray-500 mb-2 block">Choose icon</label>
          <div className="flex flex-wrap gap-2">
            {GROUP_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => setSelectedEmoji(emoji)}
                className={cn(
                  'w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all',
                  selectedEmoji === emoji
                    ? 'bg-accent-purple scale-110'
                    : 'bg-background-card hover:bg-background-card/80'
                )}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Name input */}
        <div className="mb-6">
          <label className="text-sm text-gray-500 mb-2 block">Group name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Weekend Foodies 🍕"
            className="w-full px-4 py-3 bg-background-card rounded-xl border border-glass-border
                       text-white placeholder:text-gray-600 focus:border-accent-purple transition-colors"
            autoFocus
          />
        </div>

        {/* Create button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          disabled={!name.trim()}
          className="w-full py-4 rounded-2xl font-semibold text-white btn-gradient
                     disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Create Group
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
