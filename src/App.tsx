/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  TriangleAlert, 
  Bug, 
  Phone, 
  Signal, 
  Wifi, 
  BatteryMedium, 
  BatteryLow, 
  BatteryFull, 
  BatteryWarning,
  CircleAlert,
  Hourglass,
  Maximize
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppleLogo } from './components/AppleLogo';

type ScreenState = 'idle' | 'boot' | 'loading' | 'panic' | 'failure' | 'warning' | 'call';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('idle');
  const [time, setTime] = useState('9:41');
  const [batteryLevel, setBatteryLevel] = useState(3);

  // Sound synthesis
  const playSound = useCallback((type: 'click' | 'alert' | 'chime' | 'panic') => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      const now = audioCtx.currentTime;

      if (type === 'click') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(800, now);
        oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.1);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        oscillator.start(now);
        oscillator.stop(now + 0.1);
      } else if (type === 'panic') {
        oscillator.type = 'sawtooth';
        oscillator.frequency.setValueAtTime(150, now);
        oscillator.frequency.linearRampToValueAtTime(50, now + 0.5);
        gainNode.gain.setValueAtTime(0.05, now);
        gainNode.gain.linearRampToValueAtTime(0, now + 0.5);
        oscillator.start(now);
        oscillator.stop(now + 0.5);
      } else if (type === 'alert') {
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(440, now);
        oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.2);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        oscillator.start(now);
        oscillator.stop(now + 0.2);
      } else if (type === 'chime') {
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(660, now);
        oscillator.frequency.exponentialRampToValueAtTime(880, now + 0.5);
        gainNode.gain.setValueAtTime(0.1, now);
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 1);
        oscillator.start(now);
        oscillator.stop(now + 1);
      }
    } catch (e) {
      console.warn('Audio not supported or blocked', e);
    }
  }, []);

  const startSimulation = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (e) {
      console.warn('Fullscreen blocked');
    }
    setScreen('boot');
    playSound('click');
  };

  useEffect(() => {
    if (screen === 'idle') return;

    // Simulation sequence
    const sequence = async () => {
      if (screen === 'boot') {
        await new Promise(r => setTimeout(r, 5000));
        setScreen('loading');
      } else if (screen === 'loading') {
        await new Promise(r => setTimeout(r, 4000));
        playSound('panic');
        setScreen('panic');
      } else if (screen === 'panic') {
        await new Promise(r => setTimeout(r, 1000));
        playSound('alert');
        setScreen('failure');
      } else if (screen === 'failure') {
        await new Promise(r => setTimeout(r, 500));
        setScreen('warning');
      } else if (screen === 'warning') {
        await new Promise(r => setTimeout(r, 5000));
        playSound('chime');
        setScreen('call');
      }
    };

    sequence();
  }, [screen, playSound]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.getHours().toString().padStart(2, '0') + ':' + 
              now.getMinutes().toString().padStart(2, '0'));
    };
    updateTime();
    const timeInterval = setInterval(updateTime, 60000);

    const batteryInterval = setInterval(() => {
      setBatteryLevel(prev => (prev > 0 ? prev - 1 : 4));
    }, 8000);

    return () => {
      clearInterval(timeInterval);
      clearInterval(batteryInterval);
    };
  }, []);

  const renderBatteryIcon = () => {
    switch (batteryLevel) {
      case 0: return <BatteryWarning className="w-4 h-4 text-red-500" />;
      case 1: return <BatteryLow className="w-4 h-4" />;
      case 2: return <BatteryMedium className="w-4 h-4" />;
      case 3: return <BatteryFull className="w-4 h-4" />;
      default: return <BatteryFull className="w-4 h-4" />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen w-full bg-black">
      <AnimatePresence>
        {screen === 'idle' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center cursor-pointer group"
            onClick={startSimulation}
          >
            <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white/10 transition-colors border border-white/5">
              <AppleLogo size={48} fill="white" className="opacity-20 group-hover:opacity-40 transition-opacity" />
            </div>
            <p className="mt-6 text-white/20 text-sm font-light tracking-widest uppercase animate-pulse">
              Tap to Power On
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {screen !== 'idle' && (
        <div className="iphone-frame scale-90 sm:scale-100">
          <div className="notch"></div>
          
          <div className="h-[44px] bg-black/90 flex justify-between items-center px-6 text-white text-[15px] font-semibold relative z-50">
            <div className="absolute left-1/2 -translate-x-1/2">{time}</div>
            <div className="flex items-center gap-1.5 ml-auto">
              <Signal className="w-4 h-4" />
              <Wifi className="w-4 h-4" />
              {renderBatteryIcon()}
            </div>
          </div>

          <AnimatePresence mode="wait">
            {screen === 'boot' && (
              <motion.div 
                key="boot"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="screen bg-black z-20"
              >
                <div className="text-white/90 mb-8 animate-logo-fade-in">
                  <AppleLogo size={100} fill="currentColor" />
                </div>
                <div className="w-[200px] h-[3px] bg-white/20 rounded-full overflow-hidden relative opacity-0 animate-[fadeIn_1s_ease-out_0.5s_forwards]">
                  <div className="absolute top-0 left-0 h-full bg-white/90 rounded-full animate-progress-fill" />
                </div>
              </motion.div>
            )}

            {screen === 'loading' && (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="screen bg-black z-15"
              >
                <div className="text-white/90 mb-12">
                  <AppleLogo size={90} fill="currentColor" />
                </div>
                <div className="w-[250px] h-[4px] bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-white/90 rounded-full animate-loading-bar-move" />
                </div>
                <div className="text-white/50 text-sm mt-8 tracking-widest uppercase">Starting up...</div>
              </motion.div>
            )}

            {screen === 'panic' && (
              <motion.div 
                key="panic"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="screen bg-black z-25 pointer-events-none"
              >
                <div className="text-[#ff375f] mb-8 animate-glitch">
                  <Bug size={70} />
                </div>
                <div className="text-[#ff375f] text-2xl font-semibold text-center animate-text-flicker">
                  KERNEL PANIC<br />BOOT FAILURE
                </div>
              </motion.div>
            )}

            {screen === 'failure' && (
              <motion.div 
                key="failure"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="screen bg-linear-to-br from-[#0a0a0a] to-[#1a1a1a] px-8 text-center"
              >
                <div className="w-[120px] h-[120px] bg-linear-to-br from-[#ff375f] to-[#ff2d55] rounded-[25px] flex justify-center items-center mx-auto mb-10 animate-failure-pulse shadow-[0_10px_30px_rgba(255,55,95,0.4)]">
                  <TriangleAlert size={60} className="text-white" />
                </div>
                
                <h1 className="text-[32px] font-bold mb-5 text-white leading-tight">iPhone Failed to Restart</h1>
                
                <div className="text-xl text-[#ff6b9d] mb-4 font-semibold">Boot Process Error</div>
                
                <p className="text-lg text-[#ff375f] leading-relaxed mb-10 max-w-[320px] font-medium">
                  Do not attempt to force restart the device. All your data will be lost. Call Apple Support immediately.
                </p>
                
                <button className="flex items-center justify-center gap-3 w-full py-4 bg-white/10 rounded-2xl text-white/50 pointer-events-none border border-white/5">
                  <Phone size={20} />
                  CALL SUPPORT IMMEDIATELY
                </button>
                
                <p className="mt-8 text-sm text-white/40 flex items-center justify-center gap-2">
                  <CircleAlert size={16} /> This is an emergency recovery situation.
                </p>
              </motion.div>
            )}

            {screen === 'warning' && (
              <motion.div 
                key="warning"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black flex flex-col justify-center items-center z-[900] p-8 text-center"
              >
                <div className="max-w-[320px]">
                  <h2 className="text-[28px] font-semibold text-white mb-4 tracking-tight">iPhone Failed to Restart</h2>
                  <p className="text-[#f5f5f7] text-lg font-normal leading-snug opacity-80">
                    Your iPhone has encountered a critical error and could not complete the restart process.
                  </p>
                  <div className="mt-12 text-[#007aff] text-xl font-medium animate-pulse">
                    Call Apple Support immediately
                  </div>
                </div>
              </motion.div>
            )}

            {screen === 'call' && (
              <motion.div 
                key="call"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-black flex flex-col justify-center items-center z-[950] p-8 text-center"
              >
                <div className="mb-16">
                  <AppleLogo size={80} fill="white" className="text-white" />
                </div>
                
                <div className="w-full max-w-[320px] space-y-8">
                  <div className="space-y-4">
                    <h1 className="text-3xl font-semibold text-white tracking-tight">Support</h1>
                    <p className="text-[#ff375f] text-lg font-medium leading-snug">
                      Do not restart the phone now. All your data will be lost. Call Apple Support immediately.
                    </p>
                  </div>

                  <a href="tel:+1-808-219-3011" className="block w-full group">
                    <div className="bg-[#007aff] rounded-2xl py-4 px-6 flex items-center justify-center gap-3 transition-colors hover:bg-[#0071e3] active:scale-[0.98] transition-transform">
                      <Phone size={24} className="text-white" fill="currentColor" />
                      <span className="text-2xl font-semibold text-white tracking-tight">+1-808-219-3011</span>
                    </div>
                  </a>

                  <div className="pt-8 border-t border-[#424245]">
                    <p className="text-[#86868b] text-sm tracking-wide">
                      support.apple.com/iphone/restore
                    </p>
                  </div>
                </div>
                
                <div className="absolute bottom-12 text-[#86868b] text-sm">
                  Toll-free
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
      
      {screen !== 'idle' && (
        <div className="fixed bottom-8 left-0 w-full text-center text-white/20 text-xs px-5 z-0 pointer-events-none">
          Boot failure → 5 sec warning → Apple logo + blue click-to-call box
        </div>
      )}
    </div>
  );
}
