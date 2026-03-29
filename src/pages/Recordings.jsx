import React, { useState, useMemo, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
  Play, Pause, Download, Trash2, Search, X,
  LayoutList, LayoutGrid, SlidersHorizontal, Mic,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDate, formatDuration } from '../utils/helpers';
import api from '../services/api';
import { TableSkeleton } from '../components/ui/TableSkeleton';

// Stable seed data
// Mock recordings removed for real data usage

const DURATION_OPTIONS = ['Any Duration', '< 1 min', '1–5 min', '> 5 min'];
const TYPE_OPTIONS = ['All Types', 'Incoming', 'Outgoing'];
const DATE_OPTIONS = ['All Time', 'Today', 'Last 7 Days', 'Last 30 Days'];

// A stable waveform per recording (seeded from id)
function waveHeights(id, bars = 28) {
  let seed = id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  return Array.from({ length: bars }, () => {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return 20 + ((seed >>> 0) % 60);
  });
}

function FilterChip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap ${active
          ? 'bg-indigo-600 border-indigo-600 text-white'
          : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-indigo-400'
        }`}
    >
      {label}
    </button>
  );
}

export default function Recordings() {
  const [recordings, setRecordings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [playingId, setPlayingId] = useState(null);
  const [view, setView] = useState('list'); // 'list' | 'grid'
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [typeFilter, setTypeFilter] = useState('All Types');
  const [durFilter, setDurFilter] = useState('Any Duration');
  const [dateFilter, setDateFilter] = useState('All Time');

  useEffect(() => {
    const fetchRecordings = async () => {
      try {
        const { data } = await api.get('/calls/recordings');
        setRecordings(data);
      } catch (err) {
        console.error('Failed to fetch recordings', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecordings();
  }, []);

  const activeFilterCount = [
    typeFilter !== 'All Types',
    durFilter !== 'Any Duration',
    dateFilter !== 'All Time',
  ].filter(Boolean).length;

  const clearAll = () => { setTypeFilter('All Types'); setDurFilter('Any Duration'); setDateFilter('All Time'); setSearch(''); };

  const filtered = useMemo(() => {
    const now = Date.now();
    return recordings.filter(r => {
      const contactVal = (r.contact || '').toLowerCase();
      if (search && !contactVal.includes(search.toLowerCase())) return false;
      if (typeFilter !== 'All Types' && r.type !== typeFilter.toLowerCase()) return false;
      if (durFilter === '< 1 min' && r.duration >= 60) return false;
      if (durFilter === '1–5 min' && (r.duration < 60 || r.duration > 300)) return false;
      if (durFilter === '> 5 min' && r.duration <= 300) return false;
      const ts = new Date(r.timestamp).getTime();
      if (dateFilter === 'Today' && now - ts > 86400000) return false;
      if (dateFilter === 'Last 7 Days' && now - ts > 7 * 86400000) return false;
      if (dateFilter === 'Last 30 Days' && now - ts > 30 * 86400000) return false;
      return true;
    });
  }, [recordings, search, typeFilter, durFilter, dateFilter]);

  const togglePlay = (rec) => {
    if (playingId === rec.id) {
      setPlayingId(null);
    } else {
      setPlayingId(rec.id);
    }
  };

  // ── shared row/card pieces ────────────────────────────────────────────────

  const Waveform = ({ rec, bars = 28, height = 'h-7' }) => {
    const heights = waveHeights(rec.id, bars);
    return (
      <div className={`flex items-center gap-px ${height}`}>
        {heights.map((h, i) => (
          <div
            key={i}
            className={`w-1 rounded-full transition-colors ${playingId === rec.id ? 'bg-indigo-500' : 'bg-gray-200 dark:bg-gray-700'}`}
            style={{ height: `${h}%`, animationDelay: `${i * 0.04}s` }}
          />
        ))}
      </div>
    );
  };

  const ActionButtons = ({ rec, compact = false }) => (
    <div className={`flex items-center ${compact ? 'gap-0.5' : 'gap-1'}`}>
      <a
        href={rec.mediaUrl}
        target="_blank"
        rel="noopener noreferrer"
        download={`${rec.id}.mp3`}
        className="p-1.5 rounded-lg text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
        title="Download"
      >
        <Download className="w-3.5 h-3.5" />
      </a>
      <button className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" title="Delete">
        <Trash2 className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={() => togglePlay(rec)}
        className={`ml-1 w-7 h-7 rounded-full flex items-center justify-center shadow transition-all ${playingId === rec.id
            ? 'bg-indigo-600 shadow-indigo-500/40'
            : 'bg-indigo-500 hover:bg-indigo-600 shadow-indigo-500/30'
          }`}
        title={playingId === rec.id ? 'Pause' : 'Play'}
      >
        {playingId === rec.id
          ? <Pause className="w-3.5 h-3.5 fill-white text-white" />
          : <Play className="w-3.5 h-3.5 fill-white text-white ml-0.5" />}
      </button>

      {playingId === rec.id && (
        <audio
          autoPlay
          src={rec.mediaUrl}
          onEnded={() => setPlayingId(null)}
          style={{ display: 'none' }}
        />
      )}
    </div>
  );

  // ── List row ──────────────────────────────────────────────────────────────
  const ListRow = ({ rec, index }) => (
    <motion.div
      key={rec.id}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ delay: index * 0.02 }}
      className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors border-b border-gray-100 dark:border-gray-800 last:border-0 group"
    >
      {/* Icon */}
      <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${rec.type === 'incoming' ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-emerald-100 dark:bg-emerald-900/30'}`}>
        <Mic className={`w-3.5 h-3.5 ${rec.type === 'incoming' ? 'text-blue-500' : 'text-emerald-500'}`} />
      </div>

      {/* Contact */}
      <div className="w-36 flex-shrink-0">
        <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{rec.contact}</p>
        <p className="text-[11px] text-gray-400 capitalize">{rec.type}</p>
      </div>

      {/* Waveform */}
      <div className="flex-1 min-w-0 hidden sm:block">
        <Waveform rec={rec} bars={32} height="h-6" />
      </div>

      {/* Duration */}
      <span className="text-xs font-medium text-gray-600 dark:text-gray-300 w-12 text-right flex-shrink-0">{formatDuration(rec.duration)}</span>

      {/* Date */}
      <span className="text-[11px] text-gray-400 w-28 text-right flex-shrink-0 hidden md:block">{formatDate(rec.timestamp)}</span>

      {/* Size */}
      <span className="text-[11px] bg-gray-100 dark:bg-gray-800 text-gray-500 px-2 py-0.5 rounded-md w-14 text-center flex-shrink-0 hidden lg:block">{rec.size}</span>

      {/* Actions */}
      <div className="flex-shrink-0">
        <ActionButtons rec={rec} compact />
      </div>
    </motion.div>
  );

  // ── Grid card ─────────────────────────────────────────────────────────────
  const GridCard = ({ rec, index }) => (
    <motion.div
      key={rec.id}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ delay: index * 0.03 }}
    >
      <Card glass className="p-3 flex flex-col gap-2 group">
        {/* Top row */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{rec.contact}</p>
            <p className="text-[11px] text-gray-400 capitalize">{rec.type}</p>
          </div>
          <span className="text-[10px] bg-gray-100 dark:bg-gray-800 text-gray-500 px-2 py-0.5 rounded-md flex-shrink-0">{rec.size}</span>
        </div>

        {/* Waveform */}
        <Waveform rec={rec} bars={24} height="h-6" />

        {/* Bottom row */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{formatDuration(rec.duration)}</span>
            <p className="text-[10px] text-gray-400 mt-0.5">{formatDate(rec.timestamp)}</p>
          </div>
          <ActionButtons rec={rec} compact />
        </div>
      </Card>
    </motion.div>
  );

  return (
    <div className="space-y-4">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Recordings</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-0.5">Listen to and manage your call recordings.</p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Search */}
          <div className="relative flex-1 sm:w-52">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search numbers..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-7 py-2 text-xs bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(f => !f)}
            className={`relative flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition-all flex-shrink-0 ${showFilters || activeFilterCount > 0
                ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-indigo-400'
              }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>

          {/* View toggle */}
          <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl p-1 gap-0.5 flex-shrink-0">
            <button
              onClick={() => setView('list')}
              className={`p-1.5 rounded-lg transition-all ${view === 'list' ? 'bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-600'}`}
              title="List view"
            >
              <LayoutList className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setView('grid')}
              className={`p-1.5 rounded-lg transition-all ${view === 'grid' ? 'bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-600'}`}
              title="Grid view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Filter panel ── */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -6, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -6, height: 0 }}
            className="overflow-hidden"
          >
            <Card glass className="p-3">
              <div className="flex flex-wrap gap-4 items-end">
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">Type</p>
                  <div className="flex gap-1.5">
                    {TYPE_OPTIONS.map(o => <FilterChip key={o} label={o} active={typeFilter === o} onClick={() => setTypeFilter(o)} />)}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">Duration</p>
                  <div className="flex gap-1.5">
                    {DURATION_OPTIONS.map(o => <FilterChip key={o} label={o} active={durFilter === o} onClick={() => setDurFilter(o)} />)}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1.5">Date</p>
                  <div className="flex gap-1.5">
                    {DATE_OPTIONS.map(o => <FilterChip key={o} label={o} active={dateFilter === o} onClick={() => setDateFilter(o)} />)}
                  </div>
                </div>
                {activeFilterCount > 0 && (
                  <button onClick={clearAll} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-600 font-semibold px-2 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                    <X className="w-3 h-3" /> Clear
                  </button>
                )}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Results summary ── */}
      <p className="text-xs text-gray-400">{filtered.length} recording{filtered.length !== 1 ? 's' : ''}</p>

      {/* ── Content ── */}
      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <AnimatePresence mode="wait">
          {filtered.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-16 text-center text-gray-400 text-sm">
              No recordings match your search or filters.
            </motion.div>
          ) : view === 'list' ? (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Card glass className="p-0 overflow-hidden">
                {/* Table header */}
                <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-100 dark:border-gray-800 text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                  <div className="w-7 flex-shrink-0" />
                  <div className="w-36 flex-shrink-0">Contact</div>
                  <div className="flex-1 hidden sm:block">Waveform</div>
                  <div className="w-12 text-right flex-shrink-0">Duration</div>
                  <div className="w-28 text-right hidden md:block flex-shrink-0">Date</div>
                  <div className="w-14 text-center hidden lg:block flex-shrink-0">Size</div>
                  <div className="w-20 text-right flex-shrink-0">Actions</div>
                </div>
                <AnimatePresence>
                  {filtered.map((rec, i) => <ListRow key={rec.id} rec={rec} index={i} />)}
                </AnimatePresence>
              </Card>
            </motion.div>
          ) : (
            <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              <AnimatePresence>
                {filtered.map((rec, i) => <GridCard key={rec.id} rec={rec} index={i} />)}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
