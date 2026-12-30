'use client';

import { useCallback, useEffect, useState } from 'react';
import { Delete } from 'lucide-react';

interface PinLockScreenProps {
  expectedPin: string;
  onUnlock: () => void;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function PinLockScreen({ expectedPin, onUnlock }: PinLockScreenProps) {
  const pinLength = Math.max(4, expectedPin.length);
  const [entry, setEntry] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);

  const handleDigit = useCallback(
    (digit: string) => {
      if (shaking) return;
      setError('');
      setEntry((prev) => {
        if (prev.length >= pinLength) return prev;
        const next = prev + digit;
        if (next.length === pinLength) {
          if (next === expectedPin) {
            setTimeout(() => onUnlock(), 90);
          } else {
            setShaking(true);
            setError('Incorrect passcode');
            setTimeout(() => {
              setShaking(false);
              setEntry('');
            }, 420);
          }
        }
        return next;
      });
    },
    [expectedPin, onUnlock, pinLength, shaking]
  );

  const handleBackspace = useCallback(() => {
    setError('');
    setEntry((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleDigit, handleBackspace]);

  return (
    <main className="pin-screen">
      <div className="pin-card">
        <div className="pin-logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icon-192.png"
            alt="AdriOrbs icon"
            className="app-icon-img"
          />
        </div>
        <h1 className="pin-title">AdriOrbs - Condo Expenses</h1>
        <p className="pin-subtitle">Enter passcode to continue</p>

        <div
          className={`pin-dots ${shaking ? 'shake' : ''}`}
          aria-label={`${entry.length} of ${pinLength} digits entered`}
        >
          {Array.from({ length: pinLength }).map((_, idx) => (
            <span
              key={idx}
              className={`pin-dot ${idx < entry.length ? 'filled' : ''}`}
            />
          ))}
        </div>

        <div className="pin-error" role="alert">
          {error}
        </div>

        <div className="pin-keypad">
          {KEYS.map((digit) => (
            <button
              key={digit}
              type="button"
              className="pin-key tabular"
              onClick={() => handleDigit(digit)}
            >
              {digit}
            </button>
          ))}
          <button
            type="button"
            className="pin-key ghost"
            onClick={() => {
              setEntry('');
              setError('');
            }}
            aria-label="Clear passcode"
          >
            Clear
          </button>
          <button
            type="button"
            className="pin-key tabular"
            onClick={() => handleDigit('0')}
          >
            0
          </button>
          <button
            type="button"
            className="pin-key ghost"
            onClick={handleBackspace}
            aria-label="Delete last digit"
          >
            <Delete size={22} />
          </button>
        </div>
      </div>
    </main>
  );
}
