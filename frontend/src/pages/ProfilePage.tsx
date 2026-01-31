import { motion } from 'framer-motion';
import { 
  Settings, Bell, HelpCircle, LogOut, ChevronRight, 
  Wallet, CreditCard, Shield, Moon, Share2 
} from 'lucide-react';
import { useAuthStore } from '@/hooks/useAuth';
import { formatCurrency, cn } from '@/utils';

const menuItems = [
  { icon: Wallet, label: 'Payment Methods', description: 'UPI, Cards, Bank', badge: '2' },
  { icon: CreditCard, label: 'Transaction History', description: 'All your payments' },
  { icon: Bell, label: 'Notifications', description: 'Manage alerts', badge: '3' },
  { icon: Shield, label: 'Privacy & Security', description: 'Password, 2FA' },
  { icon: Moon, label: 'Appearance', description: 'Dark mode, Theme' },
  { icon: Share2, label: 'Invite Friends', description: 'Get ₹100 each!' },
  { icon: HelpCircle, label: 'Help & Support', description: 'FAQs, Contact us' },
];

export default function ProfilePage() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen pb-8"
    >
      {/* Header */}
      <header className="px-5 py-4 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Profile</h1>
        <motion.button
          whileHover={{ scale: 1.05, rotate: 90 }}
          whileTap={{ scale: 0.95 }}
          className="p-2.5 rounded-full glass"
        >
          <Settings className="w-5 h-5" />
        </motion.button>
      </header>

      {/* Profile Card */}
      <div className="px-5 mb-6">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-background-card to-background-secondary
                     border border-glass-border"
        >
          {/* Decorative gradient */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent-purple/20 rounded-full blur-3xl" />

          <div className="relative z-10 flex items-center gap-4">
            {/* Avatar */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-20 h-20 rounded-full gradient-border p-[3px]"
            >
              <img
                src={user?.avatarUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.username || 'user'}`}
                alt={user?.displayName}
                className="w-full h-full rounded-full object-cover bg-background-primary"
              />
            </motion.div>

            {/* Info */}
            <div className="flex-1">
              <h2 className="font-display text-xl font-bold text-white">
                {user?.displayName || 'User'}
              </h2>
              <p className="text-gray-500">@{user?.username || 'username'}</p>
              <p className="text-sm text-gray-600 mt-1">{user?.phone}</p>
            </div>

            {/* Edit button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-4 py-2 rounded-xl glass text-sm font-medium"
            >
              Edit
            </motion.button>
          </div>

          {/* Stats */}
          <div className="relative z-10 grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-glass-border">
            <StatItem label="Groups" value="4" />
            <StatItem label="Friends" value="12" />
            <StatItem label="Total Split" value={formatCurrency(45230)} />
          </div>
        </motion.div>
      </div>

      {/* Balance Summary */}
      <div className="px-5 mb-6">
        <div className="grid grid-cols-2 gap-3">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="p-4 rounded-2xl bg-success/10 border border-success/20"
          >
            <p className="text-success/70 text-sm mb-1">You're owed</p>
            <p className="font-display text-2xl font-bold text-success">
              {formatCurrency(user?.totalOwed || 2450)}
            </p>
          </motion.div>
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="p-4 rounded-2xl bg-warning/10 border border-warning/20"
          >
            <p className="text-warning/70 text-sm mb-1">You owe</p>
            <p className="font-display text-2xl font-bold text-warning">
              {formatCurrency(user?.totalOwing || 1520)}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="px-5 space-y-2">
        {menuItems.map((item, index) => (
          <motion.button
            key={item.label}
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.2 + index * 0.03 }}
            whileHover={{ x: 4 }}
            whileTap={{ scale: 0.98 }}
            className="w-full flex items-center gap-4 p-4 rounded-2xl glass group"
          >
            <div className="w-10 h-10 rounded-xl bg-background-card flex items-center justify-center
                            group-hover:bg-accent-purple/20 transition-colors">
              <item.icon className="w-5 h-5 text-gray-400 group-hover:text-accent-purple transition-colors" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-medium text-white">{item.label}</p>
              <p className="text-sm text-gray-500">{item.description}</p>
            </div>
            {item.badge && (
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-accent-purple text-white">
                {item.badge}
              </span>
            )}
            <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-white transition-colors" />
          </motion.button>
        ))}

        {/* Logout */}
        <motion.button
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          whileHover={{ x: 4 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleLogout}
          className="w-full flex items-center gap-4 p-4 rounded-2xl glass group mt-4"
        >
          <div className="w-10 h-10 rounded-xl bg-danger/10 flex items-center justify-center">
            <LogOut className="w-5 h-5 text-danger" />
          </div>
          <span className="font-medium text-danger">Log Out</span>
        </motion.button>
      </div>

      {/* Version */}
      <p className="text-center text-gray-600 text-xs mt-8">
        splitz v1.0.0 · Made with 💜
      </p>
    </motion.div>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-center">
      <p className="font-display text-xl font-bold text-white">{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  );
}
