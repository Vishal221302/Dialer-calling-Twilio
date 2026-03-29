import { useState, useCallback, useEffect } from 'react';

export function useCall() {
  const [status, setStatus] = useState('idle'); // idle, dialing, ringing, in-progress, ended
  const [callDuration, setCallDuration] = useState(0);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [activeCall, setActiveCall] = useState(null);

  // Timer for active calls
  useEffect(() => {
    let interval;
    if (status === 'in-progress') {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [status]);

  const placeCall = useCallback(async (number) => {
    if (!number) return;
    setPhoneNumber(number);
    setStatus('in-progress');
    setCallDuration(0);
    setActiveCall({ number, startTime: new Date() });
  }, []);

  const endCall = useCallback(() => {
    setStatus('ended');
    setTimeout(() => {
      setStatus('idle');
      setActiveCall(null);
      setCallDuration(0);
      setPhoneNumber('');
    }, 3000);
  }, []);

  return {
    status,
    callDuration,
    phoneNumber,
    setPhoneNumber,
    activeCall,
    placeCall,
    endCall
  };
}
