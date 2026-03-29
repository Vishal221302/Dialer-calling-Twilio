import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Phone, Clock, FileAudio, Settings, X, PhoneCall } from 'lucide-react';
import { cn } from '../../utils/helpers';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '../ui/Card';

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Phone, label: 'Dialer', path: '/dialer' },
  { icon: Clock, label: 'Call Logs', path: '/logs' },
  { icon: FileAudio, label: 'Recordings', path: '/recordings' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

export default function Sidebar({ isSidebarOpen, toggleSidebar }) {
  return (
    <>
      {/* Backdrop for mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
            onClick={toggleSidebar}
          />
        )}
      </AnimatePresence>

      {/* Sidebar - Fixed drawer on mobile, static on desktop */}
      <motion.aside
        initial={false}
        animate={{
          x: isSidebarOpen ? 0 : (window.innerWidth < 768 ? -280 : 0),
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className={cn(
          "fixed md:static inset-y-0 left-0 w-64 h-full z-50 md:z-auto flex flex-col transition-all duration-300",
          !isSidebarOpen && "md:translate-x-0" 
        )}
      >
        <Card glass className="h-[calc(100vh-2rem)] m-4 flex flex-col p-4 w-56 border-none shadow-2xl md:shadow-xl overflow-hidden">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-indigo-500/30">
                <PhoneCall className="w-5 h-5 text-white" />
              </div>
              <h1 className="font-bold text-xl text-gradient">TwilioDash</h1>
            </div>
            <button onClick={toggleSidebar} className="md:hidden p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto scrollbar-none">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => window.innerWidth < 768 && toggleSidebar()}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative group",
                    isActive 
                      ? "text-white shadow-md shadow-indigo-500/20"
                      : "text-gray-500 hover:text-indigo-600 dark:text-gray-400 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.div
                        layoutId="activeTabSide"
                        className="absolute inset-0 gradient-primary rounded-xl -z-10"
                        initial={false}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                    <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "group-hover:scale-110 transition-transform")} />
                    <span className="font-medium text-sm">{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 mt-auto">
            <div className="p-3 rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/10">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">System Live</span>
              </div>
            </div>
          </div>
        </Card>
      </motion.aside>
    </>
  );
}
