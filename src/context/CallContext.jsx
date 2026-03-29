import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { Device } from '@twilio/voice-sdk';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const CallContext = createContext(null);

export function CallProvider({ children }) {
  const { user } = useAuth();
  const [device, setDevice] = useState(null);
  const [connection, setConnection] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | dialing | ringing | in-progress | ended
  const [callDuration, setCallDuration] = useState(0);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeaker, setIsSpeaker] = useState(false);
  const [callHistory, setCallHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const hasFetchedToken = useRef(false);

  // Poll Twilio call history from backend
  const fetchHistory = useCallback(async () => {
    setIsLoadingHistory(true);
    try {
      const { data } = await api.get('/calls/history');
      if (Array.isArray(data)) setCallHistory(data);
    } catch (err) {
      console.error('Failed to load call history cleanly over context', err);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  // Duration timer
  useEffect(() => {
    let interval;
    if (status === 'in-progress') {
      interval = setInterval(() => setCallDuration(prev => prev + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [status]);

  // Initial Setup: Fetch token, setup Device, fetch history
  useEffect(() => {
    const initTwilio = async () => {
      if (hasFetchedToken.current || !user?.id) return;
      hasFetchedToken.current = true;

      try {
        await fetchHistory();
        const { data } = await api.get('/calls/token');
        const token = data.token;
        
        const newDevice = new Device(token, {
          codecPreferences: ['opus', 'pcmu'],
          fakeLocalDTMF: true,
          enableRingingState: true,
        });

        newDevice.on('registered', () => {
          console.log('Twilio.Device Ready to make and receive calls independently');
        });

        newDevice.on('error', (twilioError) => {
          console.error('Twilio.Device Error trace:', twilioError.message);
          toast.error(`Dialer Setup Error: ${twilioError.message}`);
          setStatus('idle');
        });

        newDevice.register();
        setDevice(newDevice);
      } catch (error) {
        if (error.response?.status === 400) {
           toast.error("Twilio credentials missing! Please configure them in Settings.", { duration: 6000 });
        } else {
           console.warn('Could not cleanly initialize isolated Twilio device', error?.response?.data || error);
        }
        hasFetchedToken.current = false;
      }
    };

    const tokenFromStorage = localStorage.getItem('twilio-token');
    if (tokenFromStorage) {
      initTwilio();
    }
  }, [fetchHistory, user]);

  const toggleMute = useCallback(() => {
    if (connection) {
      const muted = !isMuted;
      connection.mute(muted);
      setIsMuted(muted);
    }
  }, [connection, isMuted]);

  const toggleSpeaker = useCallback(() => setIsSpeaker(s => !s), []);

  const placeCall = useCallback(async (number) => {
    if (!number || status !== 'idle' || !device) {
      if (!device) toast.error("Dialer not ready. Please refresh or check credentials.");
      return;
    }
    
    setPhoneNumber(number);
    setCallDuration(0);
    setIsMuted(false);
    setStatus('dialing');

    try {
      // 1. Initiate outbound bridging with custom user tracing payload
      const call = await device.connect({ params: { To: number, userId: String(user?.id || '') } });
      setConnection(call);

      // 2. Properly handle all call states from Twilio Voice SDK
      call.on('ringing', () => {
        console.log('[Twilio SDK] Call state: Ringing...');
        setStatus('ringing');
      });

      call.on('accept', () => {
        console.log('[Twilio SDK] Call state: Accepted and Connected!');
        // Timer only starts when status becomes 'in-progress'
        setStatus('in-progress');
      });

      call.on('disconnect', () => {
        console.log('[Twilio SDK] Call state: Disconnected');
        setStatus('ended');
        setConnection(null);
        setTimeout(() => {
          setStatus('idle');
          setPhoneNumber('');
          setCallDuration(0);
          fetchHistory(); // Fetch new logs after hangup
        }, 1500);
      });

      call.on('cancel', () => {
        console.log('[Twilio SDK] Call state: Canceled');
        setStatus('ended');
        setConnection(null);
        setTimeout(() => {
          setStatus('idle');
          setPhoneNumber('');
          setCallDuration(0);
        }, 1500);
      });

      call.on('reject', () => {
        console.log('[Twilio SDK] Call state: Rejected');
        setStatus('ended');
        setConnection(null);
        toast.error("Call was dropped or rejected by the recipient.");
        setTimeout(() => {
          setStatus('idle');
          setPhoneNumber('');
          setCallDuration(0);
        }, 1500);
      });

      call.on('error', (err) => {
        console.error('[Twilio SDK] Call error:', err);
        setStatus('ended');
        setConnection(null);
        toast.error(`Call failed: ${err.message || 'Unknown network error'}`);
        setTimeout(() => {
          setStatus('idle');
          setPhoneNumber('');
          setCallDuration(0);
        }, 1500);
      });

    } catch (err) {
      console.error('Safe call initiation logic failed execution context:', err);
      toast.error(err.response?.status === 400 ? "Configuration requirement missing in Twilio settings!" : "Failed to securely connect out-going call.");
      setStatus('idle');
      setPhoneNumber('');
      setCallDuration(0);
    }
  }, [device, status, fetchHistory, user]);

  const endCall = useCallback(() => {
    if (device) {
      device.disconnectAll();
    }
    if (status === 'dialing' || status === 'ringing') {
      setStatus('ended');
      setTimeout(() => setStatus('idle'), 1000);
    }
  }, [device, status]);

  return (
    <CallContext.Provider value={{
      status, callDuration, phoneNumber, setPhoneNumber,
      activeCall: { number: phoneNumber, type: 'outgoing', startTime: new Date() },
      placeCall, endCall,
      isMuted, toggleMute,
      isSpeaker, toggleSpeaker,
      callHistory, isLoadingHistory,
    }}>
      {children}
    </CallContext.Provider>
  );
}

export function useCallContext() {
  const ctx = useContext(CallContext);
  if (!ctx) throw new Error('useCallContext must be used within a CallProvider');
  return ctx;
}
