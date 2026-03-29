import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Phone, Delete } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

const DIGITS = [
  { num: '1', letters: '' },
  { num: '2', letters: 'ABC' },
  { num: '3', letters: 'DEF' },
  { num: '4', letters: 'GHI' },
  { num: '5', letters: 'JKL' },
  { num: '6', letters: 'MNO' },
  { num: '7', letters: 'PQRS' },
  { num: '8', letters: 'TUV' },
  { num: '9', letters: 'WXYZ' },
  { num: '*', letters: '' },
  { num: '0', letters: '+' },
  { num: '#', letters: '' },
];

const VALID_KEYS = new Set(['0','1','2','3','4','5','6','7','8','9','*','#','+']);

export default function DialPad({ number, onChange, onCall, status }) {
  const handleDigit = (digit) => {
    onChange?.(number + digit);
  };

  const handleDelete = () => {
    onChange?.(number.slice(0, -1));
  };

  // Keyboard input support
  useEffect(() => {
    if (status !== 'idle') return;

    const handleKeyDown = (e) => {
      if (e.key === 'Backspace') {
        e.preventDefault();
        onChange?.(prev => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        if (number) onCall?.(number);
      } else if (VALID_KEYS.has(e.key)) {
        onChange?.(prev => prev + e.key);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, number, onChange, onCall]);

  return (
    <Card glass className="w-full max-w-[18rem] md:max-w-xs mx-auto p-6 relative overflow-hidden group">
      {/* Decorative gradient blur inside Card */}
      <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-30 transition duration-1000 group-hover:duration-200"></div>
      
      <div className="relative bg-transparent h-full w-full">
        {/* Display */}
        <div className="h-14 mb-4 flex items-center justify-center border-b border-gray-200 dark:border-gray-800 px-4 text-center">
          <h2 className="text-3xl font-semibold tracking-wider text-gray-800 dark:text-gray-100 truncate">
            {number || <span className="text-gray-300 dark:text-gray-600 font-medium text-2xl opacity-70">Enter Number</span>}
          </h2>
        </div>

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-y-3 gap-x-2 mb-4 place-items-center">
          {DIGITS.map(({ num, letters }) => (
            <motion.button
              key={num}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleDigit(num)}
              disabled={status !== 'idle'}
              className="flex flex-col items-center justify-center w-14 h-14 rounded-full bg-gray-50 hover:bg-indigo-50 dark:bg-gray-800/50 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
            >
              <span className="text-lg font-medium text-gray-800 dark:text-gray-100 leading-none">{num}</span>
              {letters && <span className="text-[9px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-widest mt-1">{letters}</span>}
            </motion.button>
          ))}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between px-6 pb-2">
          <div className="w-14"></div> {/* Spacer for centering */}
          
          <Button
            size="icon"
            variant="success"
            className="w-14 h-14 rounded-full shadow-lg shadow-emerald-500/40 relative"
            onClick={() => onCall(number)}
            disabled={!number || status !== 'idle'}
            animated
          >
            {status === 'dialing' || status === 'ringing' ? (
              <div className="absolute inset-0 rounded-full animate-ping bg-emerald-400 opacity-75"></div>
            ) : null}
            <Phone className="w-7 h-7 fill-white" />
          </Button>

          <Button
            size="icon"
            variant="ghost"
            onClick={handleDelete}
            disabled={!number || status !== 'idle'}
            className="text-gray-400 hover:text-red-500 w-12 h-12 rounded-full"
            animated
          >
            <Delete className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
