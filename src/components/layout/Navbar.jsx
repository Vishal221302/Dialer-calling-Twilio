import React, { useState } from 'react';
import { Bell, Search, LogOut, Sun, Moon, PhoneOff, Menu, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../redux/auth/authActions';
import { useCallContext } from '../../context/CallContext';
import { Button } from '../ui/Button';
import { useLocation, useNavigate } from 'react-router-dom';
import { formatDuration, cn } from '../../utils/helpers';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function Navbar({ toggleTheme, isDark, toggleSidebar }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const logout = () => {
    dispatch(logoutUser());
    toast.success('Logged out successfully.');
    navigate('/login');
  };
  const { status, phoneNumber, callDuration, endCall, isMuted, toggleMute, isSpeaker, toggleSpeaker } = useCallContext();
  const location = useLocation();

  const [headerSearch, setHeaderSearch] = useState('');

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter' && headerSearch.trim()) {
      navigate(`/logs?q=${encodeURIComponent(headerSearch.trim())}`);
      setHeaderSearch('');
    }
  };

  const isCallActive = status === 'in-progress' || status === 'dialing' || status === 'ringing';
  // Show inline call controls in navbar when on another page
  const showCallControls = isCallActive && location.pathname !== '/dialer';

  return (
    <div className="sticky top-0 z-20 mx-4 mt-4">
      <motion.header
        animate={isCallActive
          ? { backgroundColor: 'rgba(16,185,129,0.92)', borderColor: 'rgba(16,185,129,0.3)' }
          : { backgroundColor: '', borderColor: '' }
        }
        transition={{ duration: 0.4 }}
        className="h-20 glass-panel border-b rounded-3xl flex items-center justify-between px-6 overflow-hidden relative"
        style={isCallActive ? { backdropFilter: 'blur(20px)' } : {}}
      >
        {/* Subtle moving gradient when call active */}
        {isCallActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-r from-emerald-500/80 via-teal-500/80 to-emerald-600/80 pointer-events-none"
          />
        )}

        {/* Left section: Search OR active call controls */}
        <div className="relative z-10 flex items-center gap-4 flex-1 min-w-0">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={toggleSidebar} 
            className={cn("md:hidden rounded-xl flex-shrink-0", isCallActive ? "text-white hover:bg-white/20" : "text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800")}
          >
            <Menu className="w-5 h-5" />
          </Button>

          <AnimatePresence mode="wait">
            {showCallControls ? (
              <motion.div
                key="call-controls"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center gap-3 flex-1 min-w-0"
              >
                {/* Pulsing dot */}
                <span className="relative flex h-3 w-3 flex-shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
                </span>

                {/* Number + duration */}
                <div className="min-w-0">
                  <p className="text-white font-bold text-sm truncate leading-none">{phoneNumber}</p>
                  <p className="text-emerald-100 text-[10px] mt-1 capitalize leading-none">
                    {status === 'in-progress' ? formatDuration(callDuration) : status + '...'}
                  </p>
                </div>

                {/* Separator */}
                <div className="h-8 w-px bg-white/30 mx-1 flex-shrink-0" />

                <div className="hidden sm:flex items-center gap-1.5">
                  {/* Speaker */}
                  <button
                    onClick={toggleSpeaker}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${isSpeaker ? 'bg-white text-emerald-600' : 'bg-white/20 hover:bg-white/30 text-white'}`}
                    title={isSpeaker ? 'Speaker on' : 'Speaker off'}
                  >
                    {isSpeaker ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  </button>

                  {/* Mute */}
                  <button
                    onClick={toggleMute}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${isMuted ? 'bg-red-500 text-white' : 'bg-white/20 hover:bg-white/30 text-white'}`}
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>
                </div>

                {/* End Call */}
                <button
                  onClick={endCall}
                  className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 transition-colors text-white text-[11px] font-bold px-3 py-2 rounded-full flex-shrink-0 shadow-lg"
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline">End</span>
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="search"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="relative w-full max-w-md hidden sm:block"
              >
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={headerSearch}
                  onChange={(e) => setHeaderSearch(e.target.value)}
                  onKeyDown={handleSearchSubmit}
                  placeholder="Search call logs... (Press Enter)"
                  className="w-full h-10 pl-11 pr-4 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-xs text-gray-900 dark:text-white"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right section */}
        <div className="relative z-10 flex items-center gap-2 sm:gap-3 flex-shrink-0 ml-2">
          <Button
            variant="ghost" size="icon"
            className={`rounded-full h-9 w-9 ${isCallActive ? 'text-white hover:bg-white/20' : ''}`}
            onClick={toggleTheme}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
          
          <Button
            variant="ghost" size="icon"
            className={`rounded-full h-9 w-9 relative hidden xs:flex ${isCallActive ? 'text-white hover:bg-white/20' : ''}`}
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-pink-500 rounded-full animate-pulse" />
          </Button>

          <div className={`h-8 w-px mx-1 hidden xs:block ${isCallActive ? 'bg-white/30' : 'bg-gray-200 dark:bg-gray-700'}`} />

          <div className="flex items-center gap-2">
            <div className="hidden lg:block text-right">
              <p className={`text-xs font-bold leading-none ${isCallActive ? 'text-white' : 'text-gray-900 dark:text-white'}`}>{user?.name || 'User'}</p>
              <p className={`text-[10px] mt-1 ${isCallActive ? 'text-emerald-100' : 'text-gray-500 dark:text-gray-400'}`}>Admin</p>
            </div>
            <div className="w-9 h-9 rounded-full gradient-secondary flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-cyan-500/30 flex-shrink-0">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <Button
              variant="ghost" size="icon"
              onClick={logout}
              className={`ml-1 h-9 w-9 ${isCallActive ? 'text-white/80 hover:text-white hover:bg-white/20' : 'text-gray-500 hover:text-red-500'}`}
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </motion.header>
    </div>
  );
}
