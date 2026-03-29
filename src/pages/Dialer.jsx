import React, { useState } from 'react';
import DialPad from '../components/dialer/DialPad';
import { useCallContext } from '../context/CallContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { PhoneOff, Mic, MicOff, Volume2, Pause, PhoneCall, PhoneIncoming, PhoneMissed, PhoneOutgoing, Clock } from 'lucide-react';
import { formatDuration, cn } from '../utils/helpers';
import { motion, AnimatePresence } from 'framer-motion';

const TABS = ['All', 'Incoming', 'Outgoing', 'Missed'];

function timeAgo(date) {
  const d = new Date(date);
  if (isNaN(d.getTime())) return 'Unknown';
  const diff = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function CallHistoryIcon({ type }) {
  if (type === 'incoming') return <PhoneIncoming className="w-4 h-4 text-emerald-500" />;
  if (type === 'outgoing') return <PhoneOutgoing className="w-4 h-4 text-indigo-500" />;
  return <PhoneMissed className="w-4 h-4 text-red-500" />;
}

export default function Dialer() {
  const { status, callDuration, phoneNumber, setPhoneNumber, placeCall, endCall, isMuted, toggleMute, callHistory } = useCallContext();
  const [activeTab, setActiveTab] = useState('All');
  const [mobileView, setMobileView] = useState('dialer'); // 'dialer' | 'history'

  const filteredHistory = callHistory.filter(c => {
    if (activeTab === 'All') return true;
    return c.type === activeTab.toLowerCase();
  });

  return (
    <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto h-[max(600px,calc(100vh-10rem))]">
      
      {/* Mobile view toggle */}
      <div className="md:hidden flex p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl gap-1">
        <button
          onClick={() => setMobileView('dialer')}
          className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${mobileView === 'dialer' ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-500'}`}
        >
          Dialer
        </button>
        <button
          onClick={() => setMobileView('history')}
          className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${mobileView === 'history' ? 'bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-gray-500'}`}
        >
          Recent
        </button>
      </div>

      {/* Left: Dial pad / active call */}
      <div className={cn(
        "flex-1 flex flex-col justify-center items-center h-full",
        mobileView === 'history' ? 'hidden md:flex' : 'flex'
      )}>
        <AnimatePresence mode="wait">
          {status !== 'idle' ? (
            <motion.div
              key="active-call"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-md h-full flex flex-col justify-center"
            >
              <Card glass className="p-6 md:p-8 text-center relative overflow-hidden flex flex-col justify-center min-h-[450px]">
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-indigo-500/10 dark:from-emerald-500/10 dark:to-indigo-500/5" />

                {/* Animated pulsing rings during dialing/ringing */}
                {(status === 'dialing' || status === 'ringing') && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                    <div className="w-52 h-52 md:w-64 md:h-64 rounded-full border-2 border-emerald-400/20 animate-ping" />
                  </div>
                )}

                <div className="relative z-10 space-y-4 md:space-y-6">
                  {/* Avatar */}
                  <div className={`w-20 h-20 md:w-24 md:h-24 mx-auto rounded-full flex items-center justify-center shadow-xl transition-all duration-500 ${status === 'in-progress' ? 'bg-gradient-to-br from-emerald-400 to-teal-500 shadow-emerald-500/40' : 'bg-gradient-to-br from-indigo-500 to-purple-500 shadow-indigo-500/30'}`}>
                    <span className="text-2xl md:text-3xl font-bold text-white uppercase">{phoneNumber.slice(0, 2) || 'UN'}</span>
                  </div>

                  {/* Number + status */}
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-1 truncate px-4">{phoneNumber || 'Unknown'}</h2>
                    <p className={`font-semibold capitalize text-xs md:text-sm tracking-wide ${status === 'in-progress' ? 'text-emerald-500' : 'text-indigo-400'}`}>
                      {status === 'in-progress' ? formatDuration(callDuration) : status + '...'}
                    </p>
                  </div>

                  {/* Call step indicators - more compact on mobile */}
                  <div className="flex items-center justify-center gap-1.5 md:gap-2 text-[10px] md:text-xs">
                    {['dialing', 'ringing', 'in-progress'].map((step, i) => {
                      const stepIndex = ['dialing', 'ringing', 'in-progress'].indexOf(status);
                      const thisIndex = i;
                      const isActive = thisIndex === stepIndex;
                      const isDone = thisIndex < stepIndex;
                      return (
                        <React.Fragment key={step}>
                          <span className={`px-2 py-0.5 rounded-full font-medium transition-colors ${isActive ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300' : isDone ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                            {step === 'in-progress' ? 'Live' : step.charAt(0).toUpperCase() + step.slice(1)}
                          </span>
                          {i < 2 && <span className="text-gray-300 dark:text-gray-700 opacity-50">→</span>}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  {/* Controls */}
                  <div className="flex justify-center items-center gap-3 md:gap-4 pt-2">
                    <Button variant="ghost" size="icon" className={`rounded-full h-12 w-12 md:h-14 md:w-14 ${isMuted ? 'bg-red-100 dark:bg-red-900/30 text-red-500' : 'bg-gray-100 dark:bg-gray-800'}`} onClick={toggleMute}>
                      {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </Button>
                    <Button variant="danger" size="icon" className="rounded-full h-14 w-14 md:h-16 md:w-16 shadow-xl shadow-red-500/40" onClick={endCall}>
                      <PhoneOff className="w-6 h-6 md:w-7 md:h-7" />
                    </Button>
                    <Button variant="ghost" size="icon" className="rounded-full bg-gray-100 dark:bg-gray-800 h-12 w-12 md:h-14 md:w-14">
                      <Pause className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="dialpad"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full flex flex-col justify-center h-full"
            >
              <div className="text-center mb-4 md:mb-6 px-4">
                <h1 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-1">Dial Pad</h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Enter a number to start calling.</p>
              </div>
              <DialPad number={phoneNumber} onChange={setPhoneNumber} onCall={placeCall} status={status} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right: Call History */}
      <div className={cn(
        "w-full lg:w-96 flex-col h-full",
        mobileView === 'dialer' ? 'hidden md:flex' : 'flex'
      )}>
        <Card glass className="flex-1 flex flex-col h-full overflow-hidden p-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex-shrink-0">Recent Calls</h3>

          {/* Tabs */}
          <div className="flex gap-1 mb-4 bg-gray-100 dark:bg-gray-800/60 rounded-xl p-1 flex-shrink-0">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 text-[10px] md:text-xs font-semibold py-2 rounded-lg transition-all ${activeTab === tab ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* History list */}
          <div className="flex-1 overflow-y-auto space-y-1 pr-1 scrollbar-none">
            <AnimatePresence mode="popLayout">
              {filteredHistory.length === 0 ? (
                <div key="empty" className="text-center py-10 text-gray-400 text-sm">No {activeTab.toLowerCase()} calls</div>
              ) : filteredHistory.map((call) => (
                <motion.div
                  key={call.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors group"
                  onClick={() => {
                    placeCall(call.number);
                    setMobileView('dialer');
                  }}
                >
                  {/* Type icon */}
                  <div className="w-9 h-9 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 flex-shrink-0">
                    <CallHistoryIcon type={call.type} />
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm truncate ${call.type === 'missed' ? 'text-red-500' : 'text-gray-900 dark:text-white'}`}>
                      {call.label}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[11px] text-gray-400">{timeAgo(call.timestamp)}</span>
                      {call.duration > 0 && (
                        <>
                          <span className="text-gray-300 dark:text-gray-700">·</span>
                          <span className="text-[11px] text-gray-400 flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />{formatDuration(call.duration)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Call back icon */}
                  <PhoneCall className="w-4 h-4 text-indigo-400 opacity-50 md:opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </Card>
      </div>
    </div>
  );
}
