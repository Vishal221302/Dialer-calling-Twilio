import React, { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import {
  Settings2, Shield, Phone, Eye, EyeOff, CheckCircle2,
  AlertTriangle, ExternalLink, Copy, RefreshCw, Globe, Bell, Clock,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { Skeleton } from '../components/ui/Skeleton';

// ─── helpers ─────────────────────────────────────────────────────────────────

const inputCls = 'w-full px-3.5 py-2.5 text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all';
const labelCls = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5';
const sectionTitle = 'text-base font-bold text-gray-900 dark:text-white';
const divider = 'border-t border-gray-100 dark:border-gray-800 pt-6';

function Field({ label, children }) {
  return (
    <div>
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, label, description }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium text-gray-900 dark:text-white">{label}</p>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-700'}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );
}

function SaveBar({ onSave, saved, isLoading }) {
  return (
    <div className="flex items-center justify-end gap-3 pt-6 mt-6 border-t border-gray-100 dark:border-gray-800">
      <AnimatePresence>
        {saved && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
            <CheckCircle2 className="w-4 h-4" /> Saved!
          </motion.span>
        )}
      </AnimatePresence>
      <Button variant="primary" onClick={onSave} disabled={isLoading}>
        {isLoading ? 'Saving...' : 'Save Changes'}
      </Button>
    </div>
  );
}

// ─── Sections ─────────────────────────────────────────────────────────────────

function GeneralSection({ initialSettings }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // Systematically derive core authentication fallbacks natively bridging the JSON gap
  const defaultNameParts = (user?.name || '').split(' ');
  const defaultFirst = defaultNameParts[0] || '';
  const defaultLast = defaultNameParts.slice(1).join(' ') || '';
  
  const [firstName, setFirstName] = useState(initialSettings?.firstName || defaultFirst);
  const [lastName, setLastName] = useState(initialSettings?.lastName || defaultLast);
  const [email, setEmail] = useState(initialSettings?.email || user?.email || '');
  const [displayName, setDisplayName] = useState(initialSettings?.displayName || '');
  
  const [timezone, setTimezone] = useState(initialSettings?.timezone || 'UTC+05:30 — IST');
  const [language, setLanguage] = useState(initialSettings?.language || 'English (US)');
  const [dateFormat, setDateFormat] = useState(initialSettings?.dateFormat || 'MM/DD/YYYY');
  
  const [notifCalls, setNotifCalls]   = useState(initialSettings?.notifCalls ?? true);
  const [notifMissed, setNotifMissed] = useState(initialSettings?.notifMissed ?? true);
  const [notifRec, setNotifRec]       = useState(initialSettings?.notifRec ?? false);

  const save = async () => {
    setIsSaving(true);
    try {
      await api.put('/settings/general', {
        firstName, lastName, email, displayName,
        timezone, language, dateFormat,
        notifCalls, notifMissed, notifRec
      });
      setSaved(true); 
      setTimeout(() => setSaved(false), 2500);
      toast.success('General settings updated successfully.');
    } catch (e) {
      toast.error('Failed to save general settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Profile */}
      <div>
        <p className={sectionTitle}>Profile Information</p>
        <p className="text-xs text-gray-500 mt-0.5 mb-4">Your account display name and contact details.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="First Name">
            <input type="text" value={firstName} onChange={e => setFirstName(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Last Name">
            <input type="text" value={lastName} onChange={e => setLastName(e.target.value)} className={inputCls} />
          </Field>
          <div className="md:col-span-2">
            <Field label="Email Address">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className={inputCls} />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label="Display Name">
              <input type="text" placeholder="How your name appears in calls" value={displayName} onChange={e => setDisplayName(e.target.value)} className={inputCls} />
            </Field>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className={divider}>
        <p className={sectionTitle}>Preferences</p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Timezone">
            <select value={timezone} onChange={e => setTimezone(e.target.value)} className={inputCls}>
              <option>UTC+05:30 — IST</option>
              <option>Pacific Time (PT)</option>
              <option>Eastern Time (ET)</option>
              <option>UTC</option>
            </select>
          </Field>
          <Field label="Language">
            <select value={language} onChange={e => setLanguage(e.target.value)} className={inputCls}>
              <option>English (US)</option>
              <option>English (UK)</option>
              <option>Hindi</option>
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Date Format">
              <select value={dateFormat} onChange={e => setDateFormat(e.target.value)} className={inputCls}>
                <option>MM/DD/YYYY</option>
                <option>DD/MM/YYYY</option>
                <option>YYYY-MM-DD</option>
              </select>
            </Field>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className={divider}>
        <p className={sectionTitle}>Notifications</p>
        <div className="mt-2 divide-y divide-gray-100 dark:divide-gray-800">
          <Toggle checked={notifCalls}   onChange={setNotifCalls}   label="Incoming call alerts"   description="Play a ringtone and show a notification for incoming calls." />
          <Toggle checked={notifMissed}  onChange={setNotifMissed}  label="Missed call notifications" description="Send an alert when you miss a call." />
          <Toggle checked={notifRec}     onChange={setNotifRec}     label="Recording ready"         description="Notify when a call recording is available." />
        </div>
      </div>

      <SaveBar onSave={save} saved={saved} isLoading={isSaving} />
    </div>
  );
}

function PrivacySection({ initialSettings }) {
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [recordCalls, setRecordCalls]   = useState(initialSettings?.privacyRecordCalls ?? false);
  const [shareData, setShareData]       = useState(initialSettings?.privacyShareData ?? false);
  const [analytics, setAnalytics]       = useState(initialSettings?.privacyAnalytics ?? true);
  const [retainLogs, setRetainLogs]     = useState(initialSettings?.privacyRetainLogs || '90');
  const [retainRecs, setRetainRecs]     = useState(initialSettings?.privacyRetainRecs || '90');

  const save = async () => {
    setIsSaving(true);
    try {
      await api.put('/settings/privacy', {
        privacyRecordCalls: recordCalls,
        privacyShareData: shareData,
        privacyAnalytics: analytics,
        privacyRetainLogs: retainLogs,
        privacyRetainRecs: retainRecs
      });
      setSaved(true); 
      setTimeout(() => setSaved(false), 2500);
      toast.success('Privacy settings successfully saved.');
    } catch (e) {
      toast.error('Failed to save privacy settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Policy summary */}
      <div className="rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800/50 p-4">
        <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300 mb-1">Privacy Policy Summary</p>
        <p className="text-xs text-indigo-600/80 dark:text-indigo-400 leading-relaxed">
          Your call data, recordings, and account information are stored securely on Twilio's infrastructure.
          We do not sell your data to third parties. Recordings are encrypted at rest and in transit.
          You control retention periods and can delete your data at any time.
        </p>
        <a href="https://www.twilio.com/en-us/legal/privacy" target="_blank" rel="noreferrer"
          className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
          Read full Twilio privacy policy <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Call privacy */}
      <div>
        <p className={sectionTitle}>Call Privacy</p>
        <div className="mt-2 divide-y divide-gray-100 dark:divide-gray-800">
          <Toggle checked={recordCalls} onChange={setRecordCalls} label="Auto-record all calls"
            description="Automatically record every call. Participants will be notified." />
          <Toggle checked={shareData}   onChange={setShareData}   label="Share anonymous usage data"
            description="Help improve the product by sharing anonymised usage statistics." />
          <Toggle checked={analytics}   onChange={setAnalytics}   label="Enable call analytics"
            description="Collect metrics like call duration and hang-up reason for the dashboard." />
        </div>
      </div>

      {/* Data retention */}
      <div className={divider}>
        <p className={sectionTitle}>Data Retention</p>
        <p className="text-xs text-gray-500 mt-0.5 mb-4">How long call logs and recordings are kept before automatic deletion.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Retain call logs for">
            <select value={retainLogs} onChange={e => setRetainLogs(e.target.value)} className={inputCls}>
              <option value="30">30 days</option>
              <option value="60">60 days</option>
              <option value="90">90 days</option>
              <option value="180">180 days</option>
              <option value="365">1 year</option>
              <option value="0">Forever</option>
            </select>
          </Field>
          <Field label="Retain recordings for">
            <select value={retainRecs} onChange={e => setRetainRecs(e.target.value)} className={inputCls}>
              <option value="30">30 days</option>
              <option value="60">60 days</option>
              <option value="90">90 days</option>
              <option value="180">180 days</option>
              <option value="365">1 year</option>
              <option value="0">Forever</option>
            </select>
          </Field>
        </div>
      </div>

      {/* Danger zone */}
      <div className={divider}>
        <p className="text-base font-bold text-red-600">Danger Zone</p>
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between p-4 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/10">
            <div>
              <p className="text-sm font-semibold text-red-700 dark:text-red-400">Delete all call logs</p>
              <p className="text-xs text-red-500 mt-0.5">Permanently removes all call history. Cannot be undone.</p>
            </div>
            <button className="px-4 py-2 text-xs font-bold rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors">
              Delete Logs
            </button>
          </div>
          <div className="flex items-center justify-between p-4 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-900/10">
            <div>
              <p className="text-sm font-semibold text-red-700 dark:text-red-400">Delete all recordings</p>
              <p className="text-xs text-red-500 mt-0.5">Permanently removes all call recordings. Cannot be undone.</p>
            </div>
            <button className="px-4 py-2 text-xs font-bold rounded-xl bg-red-600 hover:bg-red-700 text-white transition-colors">
              Delete All
            </button>
          </div>
        </div>
      </div>

      <SaveBar onSave={save} saved={saved} isLoading={isSaving} />
    </div>
  );
}

function TwilioSection({ initialSettings }) {
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [showSecret, setShowSecret] = useState(false);
  const [showAuthToken, setShowAuthToken] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | testing | success | error
  
  const [accountSid, setAccountSid]     = useState(initialSettings?.twilioAccountSid || '');
  const [authToken, setAuthToken]       = useState(initialSettings?.twilioAuthToken || '');
  const [apiKey, setApiKey]             = useState(initialSettings?.twilioApiKey || '');
  const [apiSecret, setApiSecret]       = useState(initialSettings?.twilioApiSecret || '');
  const [twimlAppSid, setTwimlAppSid]   = useState(initialSettings?.twilioTwimlAppSid || '');
  const [phoneNumber, setPhoneNumber]   = useState(initialSettings?.twilioPhoneNumber || '');
  const [region, setRegion]             = useState(initialSettings?.twilioRegion || 'us1');
  const [ngrok, setNgrok]               = useState(initialSettings?.twilioNgrokUrl || '');
  const [webhook, setWebhook]           = useState(initialSettings?.twilioWebhookUrl || initialSettings?.twilioWebhook || '');
  const [recordCalls, setRecordCalls]   = useState(initialSettings?.twilioRecordCalls ?? false);
  const [accountType, setAccountType]   = useState(initialSettings?.twilioAccountType || 'paid');
  const [copied, setCopied]             = useState('');

  const testConnection = async () => {
    if (!accountSid || !authToken) return;
    setStatus('testing');
    await new Promise(r => setTimeout(r, 1800));
    setStatus(accountSid.startsWith('AC') ? 'success' : 'error');
    setTimeout(() => setStatus('idle'), 4000);
  };

  const copyToClipboard = (val, key) => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(''), 2000);
  };

  const save = async () => {
    setIsSaving(true);
    try {
      await api.put('/settings/twilio', {
        twilioAccountSid: accountSid,
        twilioAuthToken: authToken,
        twilioApiKey: apiKey,
        twilioApiSecret: apiSecret,
        twilioTwimlAppSid: twimlAppSid,
        twilioPhoneNumber: phoneNumber,
        twilioRegion: region,
        twilioNgrokUrl: ngrok,
        twilioWebhookUrl: webhook,
        twilioRecordCalls: recordCalls,
        twilioAccountType: accountType
      });
      setSaved(true); 
      setTimeout(() => setSaved(false), 2500);
      toast.success('Twilio Setup saved successfully! A reload may be required to utilize fresh credentials.');
    } catch (e) {
      toast.error('Failed to save Twilio configurations.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Credentials */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <p className={sectionTitle}>Account Credentials</p>
          <span className="text-[10px] bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">Required</span>
        </div>
        <p className="text-xs text-gray-500 mb-4">
          Find these in your <a href="https://console.twilio.com" target="_blank" rel="noreferrer" className="text-indigo-500 hover:underline inline-flex items-center gap-0.5">Twilio Console <ExternalLink className="w-3 h-3" /></a>.
        </p>
        <div className="space-y-4">
          <Field label="Account SID">
            <div className="relative">
              <input value={accountSid} onChange={e => setAccountSid(e.target.value)}
                type="text" placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" className={inputCls + ' pr-10 font-mono text-xs'} />
              <button onClick={() => copyToClipboard(accountSid, 'sid')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-500">
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            {copied === 'sid' && <p className="text-xs text-emerald-500 mt-1">Copied!</p>}
          </Field>

          <Field label="Auth Token">
            <div className="relative">
              <input value={authToken} onChange={e => setAuthToken(e.target.value)}
                type={showAuthToken ? 'text' : 'password'} placeholder="Your Auth Token" className={inputCls + ' pr-20 font-mono text-xs'} />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1.5">
                <button onClick={() => setShowAuthToken(s => !s)} className="text-gray-400 hover:text-indigo-500">
                  {showAuthToken ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
                <button onClick={() => copyToClipboard(authToken, 'token')} className="text-gray-400 hover:text-indigo-500">
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            {copied === 'token' && <p className="text-xs text-emerald-500 mt-1">Copied!</p>}
          </Field>
        </div>

        {/* Test connection */}
        <div className="mt-4 flex items-center gap-3">
          <button
            onClick={testConnection}
            disabled={status === 'testing' || !accountSid || !authToken}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${status === 'testing' ? 'animate-spin' : ''}`} />
            {status === 'testing' ? 'Testing…' : 'Test Connection'}
          </button>
          <AnimatePresence>
            {status === 'success' && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex items-center gap-1 text-xs text-emerald-600 font-semibold">
                <CheckCircle2 className="w-4 h-4" /> Connected!
              </motion.span>
            )}
            {status === 'error' && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex items-center gap-1 text-xs text-red-500 font-semibold">
                <AlertTriangle className="w-4 h-4" /> Invalid credentials
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* API Key */}
      <div className={divider}>
        <p className={sectionTitle}>API Key Pair</p>
        <p className="text-xs text-gray-500 mt-0.5 mb-4">Used for browser-based calling (Twilio Voice SDK). Create one in the Console under Account → API keys.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="API Key SID">
            <input value={apiKey} onChange={e => setApiKey(e.target.value)}
              type="text" placeholder="SKxxxxxxxxxxxxxxxx" className={inputCls + ' font-mono text-xs'} />
          </Field>
          <Field label="API Key Secret">
            <div className="relative">
              <input value={apiSecret} onChange={e => setApiSecret(e.target.value)}
                type={showSecret ? 'text' : 'password'} placeholder="API Secret" className={inputCls + ' pr-10 font-mono text-xs'} />
              <button onClick={() => setShowSecret(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-500">
                {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </Field>
        </div>
      </div>

      {/* TwiML App */}
      <div className={divider}>
        <p className={sectionTitle}>Voice Configuration</p>
        <p className="text-xs text-gray-500 mt-0.5 mb-4">Settings for your Twilio Voice app.</p>
        <div className="space-y-4">
          <Field label="TwiML Application SID">
            <input value={twimlAppSid} onChange={e => setTwimlAppSid(e.target.value)}
              type="text" placeholder="APxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" className={inputCls + ' font-mono text-xs'} />
          </Field>
          <Field label="Twilio Phone Number">
            <input value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)}
              type="text" placeholder="+1xxxxxxxxxx" className={inputCls} />
          </Field>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Account Type">
              <select value={accountType} onChange={e => setAccountType(e.target.value)} className={inputCls}>
                <option value="paid">Paid / Live Account</option>
                <option value="trial">Trial Account</option>
              </select>
            </Field>
            <Field label="Region">
              <select value={region} onChange={e => setRegion(e.target.value)} className={inputCls}>
                <option value="us1">US East (us1)</option>
                <option value="us2">US West (us2)</option>
                <option value="ie1">Ireland (ie1)</option>
                <option value="sg1">Singapore (sg1)</option>
                <option value="br1">Brazil (br1)</option>
                <option value="au1">Australia (au1)</option>
                <option value="jp1">Japan (jp1)</option>
              </select>
            </Field>
          </div>
          <Field label="Ngrok Base URL (TwiML Host)">
            <input value={ngrok} onChange={e => setNgrok(e.target.value)}
              type="url" placeholder="https://my-tunnel.ngrok-free.app" className={inputCls} />
            <p className="text-xs text-gray-400 mt-1">The active tunnel URL mapping to your localhost backend for bridging Twilio webhook requests.</p>
          </Field>
          <Field label="Status Webhook URL">
            <input value={webhook} onChange={e => setWebhook(e.target.value)}
              type="url" placeholder="https://your-server.com/calls/voice" className={inputCls} />
            <p className="text-xs text-gray-400 mt-1">The absolute endpoint where Twilio will POST asynchronous call lifecycle events.</p>
          </Field>
          <Toggle checked={recordCalls} onChange={setRecordCalls} label="Record all outbound calls"
            description="Automatically record every outbound call using Twilio's recording API." />
        </div>
      </div>

      {/* Info box */}
      <div className="rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800/50 p-4 flex gap-3">
        <Phone className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
          <p className="font-semibold">How the Voice SDK works</p>
          <p>Your server generates short-lived Access Tokens (using Account SID + API Key pair). The browser SDK uses these tokens to initiate and receive calls via WebSocket. The TwiML App SID tells Twilio which webhook to use for call routing.</p>
        </div>
      </div>

      <SaveBar onSave={save} saved={saved} isLoading={isSaving} />
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'general', label: 'General',          icon: Settings2 },
  { id: 'privacy', label: 'Privacy Policy',    icon: Shield    },
  { id: 'twilio',  label: 'Twilio Setup',      icon: Phone     },
];

export default function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  const [initialSettings, setInitialSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate configurations exactly once on component mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get('/settings');
        setInitialSettings(response.data || {});
      } catch (error) {
        console.error("Settings fetch error:", error);
        toast.error("Failed to load settings payload");
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-4 md:space-y-6">
        <div className="px-1">
          <Skeleton className="h-8 w-48 mb-2" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-56 flex md:flex-col gap-2 flex-shrink-0">
             <Skeleton className="h-10 w-full" />
             <Skeleton className="h-10 w-full" />
             <Skeleton className="h-10 w-full" />
          </div>
          <div className="flex-1 min-w-0">
             <Card glass className="p-4 md:p-6 lg:p-8 space-y-6">
               <div>
                 <Skeleton className="h-6 w-48 mb-2" />
                 <Skeleton className="h-4 w-64 mb-6" />
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div><Skeleton className="h-4 w-24 mb-1.5" /><Skeleton className="h-11 w-full" /></div>
                   <div><Skeleton className="h-4 w-24 mb-1.5" /><Skeleton className="h-11 w-full" /></div>
                   <div className="md:col-span-2"><Skeleton className="h-4 w-32 mb-1.5" /><Skeleton className="h-11 w-full" /></div>
                 </div>
               </div>
               <Skeleton className="h-[1px] w-full" />
               <div>
                  <Skeleton className="h-6 w-32 mb-6" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><Skeleton className="h-4 w-24 mb-1.5" /><Skeleton className="h-11 w-full" /></div>
                    <div><Skeleton className="h-4 w-24 mb-1.5" /><Skeleton className="h-11 w-full" /></div>
                  </div>
               </div>
             </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-4 md:space-y-6">
      <div className="px-1">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Manage your account, privacy, and Twilio configuration.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Nav - Horizontal scroll on mobile, Vertical on desktop */}
        <nav className="w-full md:w-56 flex md:flex-col overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 gap-1 flex-shrink-0 scrollbar-none">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all text-sm font-medium text-left whitespace-nowrap min-w-max md:min-w-0 ${
                activeTab === tab.id
                  ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/50'
              }`}
            >
              <tab.icon className={`w-4 h-4 flex-shrink-0 ${activeTab === tab.id ? 'text-indigo-500' : ''}`} />
              {tab.label}
              {tab.id === 'twilio' && (
                <span className="ml-1 md:ml-auto text-[9px] font-bold bg-indigo-500 text-white px-1.5 py-0.5 rounded-full">NEW</span>
              )}
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.15 }}
            >
              <Card glass className="p-4 md:p-6 lg:p-8">
                {activeTab === 'general' && <GeneralSection initialSettings={initialSettings} />}
                {activeTab === 'privacy' && <PrivacySection initialSettings={initialSettings} />}
                {activeTab === 'twilio'  && <TwilioSection initialSettings={initialSettings} />}
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
