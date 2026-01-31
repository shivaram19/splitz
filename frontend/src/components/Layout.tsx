import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Users, Clock, User, Plus } from 'lucide-react';
import { cn } from '@/utils';
import { AmbientBackground } from './AmbientBackground';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/groups', icon: Users, label: 'Groups' },
  { path: '/activity', icon: Clock, label: 'Activity' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export function Layout() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background-primary relative">
      <AmbientBackground />
      
      {/* Main Content */}
      <main className="relative z-10 max-w-[430px] mx-auto min-h-screen pb-24">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] 
                      bg-background-secondary/95 backdrop-blur-xl border-t border-glass-border
                      px-4 pt-2 pb-6 z-50 safe-bottom">
        <div className="flex items-center justify-around">
          {navItems.slice(0, 2).map((item) => (
            <NavItem key={item.path} {...item} />
          ))}
          
          {/* Center Add Button */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="w-14 h-14 -mt-8 rounded-full btn-gradient flex items-center justify-center
                       shadow-glow"
          >
            <Plus className="w-7 h-7 text-white" />
          </motion.button>

          {navItems.slice(2).map((item) => (
            <NavItem key={item.path} {...item} />
          ))}
        </div>
      </nav>
    </div>
  );
}

function NavItem({ path, icon: Icon, label }: { path: string; icon: any; label: string }) {
  return (
    <NavLink to={path}>
      {({ isActive }) => (
        <motion.div
          whileTap={{ scale: 0.9 }}
          className={cn(
            'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-colors',
            isActive ? 'text-white' : 'text-gray-500'
          )}
        >
          <Icon className="w-6 h-6" />
          <span className="text-xs font-medium">{label}</span>
          {isActive && (
            <motion.div
              layoutId="nav-indicator"
              className="absolute -bottom-1 w-1 h-1 rounded-full bg-accent-purple"
            />
          )}
        </motion.div>
      )}
    </NavLink>
  );
}
