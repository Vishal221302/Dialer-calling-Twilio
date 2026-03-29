import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { PhoneCall, Clock, PhoneMissed, PhoneIncoming } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Skeleton } from '../components/ui/Skeleton';

const STAGGER_CHILDREN = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const ITEM = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/calls/dashboard');
        setData(response.data);
      } catch (error) {
        console.error("Dashboard fetch error:", error);
        toast.error("Failed to load dynamic dashboard data");
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <Skeleton className="h-9 w-64 mb-2" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} glass className="p-6">
              <div className="flex justify-between items-start mb-4">
                 <Skeleton className="h-12 w-12 rounded-2xl" />
                 <Skeleton className="h-4 w-16" />
              </div>
              <Skeleton className="h-8 w-24 mb-2" />
              <Skeleton className="h-4 w-32" />
            </Card>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="col-span-1 lg:col-span-2">
             <Card glass className="h-[400px] p-6">
               <Skeleton className="h-6 w-48 mb-6" />
               <Skeleton className="w-full h-[280px]" />
             </Card>
          </div>
          <div className="col-span-1">
             <Card glass className="h-[400px] p-6">
               <Skeleton className="h-6 w-32 mb-6" />
               <div className="space-y-4">
                 {Array.from({ length: 5 }).map((_, i) => (
                   <div key={i} className="flex items-center gap-4 p-3">
                     <Skeleton className="h-8 w-8 rounded-full flex-shrink-0" />
                     <div className="flex-1">
                       <Skeleton className="h-4 w-32 mb-1.5" />
                       <Skeleton className="h-3 w-16" />
                     </div>
                     <Skeleton className="h-3 w-12" />
                   </div>
                 ))}
               </div>
             </Card>
          </div>
        </div>
      </div>
    );
  }

  const { stats, chartData, recentLogs } = data || { stats: {}, chartData: [], recentLogs: [] };
  
  const displayStats = [
    { label: 'Total Calls', value: stats.totalCalls || '0', icon: PhoneCall, trend: 'Top 100', color: 'from-blue-500 to-cyan-400' },
    { label: 'Total Duration', value: stats.totalDuration || '0m', icon: Clock, trend: 'Top 100', color: 'from-indigo-500 to-purple-500' },
    { label: 'Missed Calls', value: stats.missedCalls || '0', icon: PhoneMissed, trend: 'Top 100', color: 'from-rose-500 to-pink-500' },
    { label: 'Incoming', value: stats.incomingCalls || '0', icon: PhoneIncoming, trend: 'Top 100', color: 'from-emerald-500 to-teal-400' }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Here's what's happening with your calls today.</p>
        </div>
      </div>

      <motion.div
        variants={STAGGER_CHILDREN}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {displayStats.map((stat, i) => (
          <motion.div key={i} variants={ITEM}>
            <Card glass className="relative overflow-hidden group">
              <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-10 rounded-bl-full transform translate-x-12 -translate-y-12 transition-transform group-hover:scale-110`}></div>

              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-lg`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <span className={`text-sm font-semibold text-gray-400`}>
                  {stat.trend}
                </span>
              </div>

              <div>
                <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{stat.label}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Additional Dashboard content can go here (Charts, Recent Calls, etc) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="col-span-1 lg:col-span-2">
          <Card glass className="h-[400px] flex flex-col p-6 font-sans">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Call Volume Activity</h3>
            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorCalls" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-gray-800" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                    itemStyle={{ color: '#0f172a', fontWeight: 600 }}
                  />
                  <Area type="monotone" dataKey="calls" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorCalls)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
        <div className="col-span-1">
          <Card glass className="h-[400px] flex flex-col p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Recent Logs</h3>
            <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
              {recentLogs.map((log) => (
                <div key={log.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className={`p-2 rounded-full flex-shrink-0
                    ${log.type === 'incoming' ? 'bg-blue-100 text-blue-500 dark:bg-blue-900/30 dark:text-blue-400' : 
                      log.type === 'outgoing' ? 'bg-emerald-100 text-emerald-500 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                      'bg-rose-100 text-rose-500 dark:bg-rose-900/30 dark:text-rose-400'}`}
                  >
                    {log.type === 'incoming' && <PhoneIncoming className="w-4 h-4" />}
                    {log.type === 'outgoing' && <PhoneCall className="w-4 h-4" />}
                    {log.type === 'missed' && <PhoneMissed className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 truncate">
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">{log.contact}</h4>
                    <span className="text-xs text-gray-500 capitalize">{log.type}</span>
                  </div>
                  <div className="text-xs font-medium text-gray-400">
                    {new Date(log.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
              {recentLogs.length === 0 && (
                <p className="text-center text-sm text-gray-500 mt-10">No recent calls available</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
