import React, { useState, useMemo } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
  Search, Filter, PhoneIncoming, PhoneOutgoing, PhoneMissed,
  MoreVertical, X, ChevronDown, SlidersHorizontal,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCallContext } from '../context/CallContext';
import { formatDate, formatDuration } from '../utils/helpers';
import { TableSkeleton } from '../components/ui/TableSkeleton';

// Stable mock data (no random on each render)
// Mock logs removed for real data usage

const TypeIcon = ({ type }) => {
  if (type === 'incoming') return (
    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
      <PhoneIncoming className="w-4 h-4 text-blue-500" />
    </div>
  );
  if (type === 'outgoing') return (
    <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
      <PhoneOutgoing className="w-4 h-4 text-emerald-500" />
    </div>
  );
  return (
    <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center">
      <PhoneMissed className="w-4 h-4 text-rose-500" />
    </div>
  );
};

const PAGE_SIZE = 10;

const TYPE_OPTIONS = ['All Types', 'Incoming', 'Outgoing', 'Missed'];
const STATUS_OPTIONS = ['All Statuses', 'Completed', 'Voicemail', 'Failed'];
const DATE_OPTIONS = ['All Time', 'Today', 'Last 7 Days', 'Last 30 Days'];

export default function CallLogs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const incomingQuery = searchParams.get('q') || '';

  const { callHistory, isLoadingHistory } = useCallContext();
  const [searchTerm, setSearchTerm] = useState(incomingQuery);
  const [showFilters, setShowFilters] = useState(false);
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [statusFilter, setStatusFilter] = useState('All Statuses');
  const [dateFilter, setDateFilter] = useState('All Time');
  const [page, setPage] = useState(1);

  const activeFilterCount = [
    typeFilter !== 'All Types',
    statusFilter !== 'All Statuses',
    dateFilter !== 'All Time',
  ].filter(Boolean).length;

  const clearFilters = () => {
    setTypeFilter('All Types');
    setStatusFilter('All Statuses');
    setDateFilter('All Time');
    setSearchTerm('');
    setPage(1);
  };

  const filtered = useMemo(() => {
    const now = Date.now();
    return callHistory.filter(log => {
      // Search - handling real numbers which might not have formatting
      const contactVal = (log.label || log.number || '').toLowerCase();
      if (searchTerm && !contactVal.includes(searchTerm.toLowerCase())) return false;
      // Type
      if (typeFilter !== 'All Types' && log.type !== typeFilter.toLowerCase()) return false;
      // Status
      if (statusFilter !== 'All Statuses' && (log.status || '').toLowerCase() !== statusFilter.toLowerCase()) return false;
      // Date
      const ts = new Date(log.timestamp).getTime();
      if (dateFilter === 'Today' && now - ts > 86400000) return false;
      if (dateFilter === 'Last 7 Days' && now - ts > 7 * 86400000) return false;
      if (dateFilter === 'Last 30 Days' && now - ts > 30 * 86400000) return false;
      return true;
    });
  }, [callHistory, searchTerm, typeFilter, statusFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSearch = (val) => { 
    setSearchTerm(val); 
    setPage(1); 
    if (val) {
      setSearchParams({ q: val });
    } else {
      setSearchParams({});
    }
  };
  const handleTypeFilter = (val) => { setTypeFilter(val); setPage(1); };
  const handleStatusFilter = (val) => { setStatusFilter(val); setPage(1); };
  const handleDateFilter = (val) => { setDateFilter(val); setPage(1); };

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Call Logs</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">View and manage your recent call history.</p>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          {/* Search */}
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search numbers..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-sm"
            />
            {searchTerm && (
              <button onClick={() => handleSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter toggle button */}
          <button
            onClick={() => setShowFilters(f => !f)}
            className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all ${showFilters || activeFilterCount > 0 ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-indigo-400'}`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filter panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            className="overflow-hidden"
          >
            <Card glass className="p-4">
              <div className="flex flex-wrap gap-4 items-end">
                {/* Type */}
                <div className="flex-1 min-w-[140px]">
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">Call Type</label>
                  <div className="flex flex-wrap gap-2">
                    {TYPE_OPTIONS.map(opt => (
                      <button
                        key={opt}
                        onClick={() => handleTypeFilter(opt)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${typeFilter === opt ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-indigo-400'}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Status */}
                <div className="flex-1 min-w-[160px]">
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">Status</label>
                  <div className="flex flex-wrap gap-2">
                    {STATUS_OPTIONS.map(opt => (
                      <button
                        key={opt}
                        onClick={() => handleStatusFilter(opt)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${statusFilter === opt ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-indigo-400'}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date range */}
                <div className="flex-1 min-w-[160px]">
                  <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wide">Date Range</label>
                  <div className="flex flex-wrap gap-2">
                    {DATE_OPTIONS.map(opt => (
                      <button
                        key={opt}
                        onClick={() => handleDateFilter(opt)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${dateFilter === opt ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-indigo-400'}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Clear all */}
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearFilters}
                    className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-600 font-semibold px-3 py-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" /> Clear all
                  </button>
                )}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      {isLoadingHistory ? (
         <TableSkeleton rows={8} />
      ) : (
        <Card glass className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  <th className="px-4 md:px-6 py-4">Contact</th>
                  <th className="px-6 py-4 hidden sm:table-cell">Date & Time</th>
                  <th className="px-6 py-4 hidden md:table-cell">Duration</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right hidden xs:table-cell">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                <AnimatePresence mode="popLayout">
                  {paginated.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-16 text-center text-gray-400 text-sm">
                        No call logs match your search or filters.
                      </td>
                    </tr>
                  ) : paginated.map((log, index) => (
                    <motion.tr
                      key={log.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group"
                    >
                      <td className="px-4 md:px-6 py-4">
                        <div className="flex items-center gap-3">
                          <TypeIcon type={log.type} />
                          <div className="min-w-0">
                            <div className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate">{log.label || log.number}</div>
                            <div className="text-[10px] text-gray-500 capitalize sm:hidden">{formatDate(log.timestamp)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300 hidden sm:table-cell">{formatDate(log.timestamp)}</td>
                      <td className="px-6 py-4 text-sm font-medium text-gray-600 dark:text-gray-300 hidden md:table-cell">
                        {log.type === 'missed' ? <span className="text-rose-400">—</span> : formatDuration(log.duration)}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] md:text-xs font-bold capitalize border
                          ${log.status === 'completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800/50'
                          : log.status === 'failed' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800/50'
                          : 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700'}`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right hidden xs:table-cell">
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreVertical className="w-4 h-4 text-gray-500" />
                        </Button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-3">
            <span className="text-sm text-gray-500">
              Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} logs
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                Previous
              </Button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${page === i + 1 ? 'bg-indigo-600 text-white shadow' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
                >
                  {i + 1}
                </button>
              ))}
              <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                Next
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
