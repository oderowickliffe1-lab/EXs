import React, { useState, useEffect } from 'react';
import { Heart, ShieldAlert, KeyRound, ArrowRight, Play, Eye, LogIn, CheckCircle } from 'lucide-react';
import { OnboardingAnswers } from '../types';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, onAuthStateChanged, User } from 'firebase/auth';
import ExsLogo from './ExsLogo';

interface OnboardingProps {
  onComplete: (answers: OnboardingAnswers, user: User) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [exName, setExName] = useState('marcus_ex_0');
  const [intensityRange, setIntensityRange] = useState(75);
  const [stalkingDetectionsEnabled, setStalkingDetectionsEnabled] = useState(true);
  const [exMoodMapping, setExMoodMapping] = useState('crimson');
  const [privacyConsent, setPrivacyConsent] = useState(true);
  const [contactSyncConsent, setContactSyncConsent] = useState(true);

  // Authentication states
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    // Monitor auth status
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser(user);
      } else {
        setCurrentUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setCurrentUser(result.user);
    } catch (err: any) {
      console.error(err);
      setAuthError(err.message || 'Verification aborted. Secure connection needed.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setAuthError("You must connect your Google Account first to authorize database writes.");
      return;
    }
    if (!privacyConsent) {
      setAuthError("You must agree to the algorithmic tracking consent parameter to authorize ex-signal cataloging.");
      return;
    }
    onComplete({
      exName,
      intensityRange,
      stalkingDetectionsEnabled,
      exMoodMapping,
      privacyConsent,
      contactSyncConsent
    }, currentUser);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-gray-200 font-sans p-4 relative">
      {/* Background radial gradient representing a subtle dark room glow */}
      <div className="absolute inset-0 bg-radial-[circle_at_center,rgba(225,29,72,0.04)_0%,transparent_70%]" />

      <div className="w-full max-w-[350px] flex flex-col gap-3 z-10">
        
        {/* Main Instagram Style Card */}
        <div id="onboarding-card" className="bg-black border border-zinc-800 rounded px-10 py-10 flex flex-col items-center">
          
          {/* Custom hand-heart Logo */}
          <ExsLogo size="large" />

          <p className="text-xs text-zinc-500 text-center mb-6 leading-normal font-sans">
            Authenticate session and lock in target parameters to initialize live relational telemetry logs.
          </p>

          {/* GOOGLE AUTHENTICATION GATED PANEL */}
          <div className="w-full mb-6 text-center">
            {currentUser ? (
              <div className="bg-zinc-950/80 border border-emerald-950/40 p-4 rounded-xl flex flex-col items-center gap-2">
                <div className="relative">
                  <img src={currentUser.photoURL || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'} alt={currentUser.displayName || ''} className="w-12 h-12 rounded-full border border-emerald-500" referrerPolicy="no-referrer" />
                  <CheckCircle className="w-4 h-4 text-emerald-500 absolute -bottom-1 -right-1 fill-black" />
                </div>
                <div>
                  <span className="text-xs font-bold text-white block">{currentUser.displayName}</span>
                  <span className="text-[9px] text-emerald-500 font-mono">GOOGLE VERIFIED AGENT</span>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <button
                  type="button"
                  id="google-signin-btn"
                  onClick={handleGoogleSignIn}
                  disabled={isAuthenticating}
                  className="w-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-white font-bold text-xs py-3 rounded-[3px] flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] select-none"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.114-5.18 4.114-3.417 0-6.196-2.78-6.196-6.197 0-3.418 2.78-6.197 6.197-6.197 1.488 0 2.85.534 3.916 1.417l2.962-2.962C18.91 2.215 15.82 1 12.24 1 6.033 1 1 6.033 1 12.24s5.033 11.24 11.24 11.24c6.478 0 10.793-4.537 10.793-10.993 0-.746-.067-1.464-.193-2.16L12.24 10.285z"/>
                  </svg>
                  <span>{isAuthenticating ? 'Securing Socket...' : 'Sign in with Google'}</span>
                </button>
                <p className="text-[10px] text-zinc-500 leading-normal font-mono">
                  Authentication establishes your personal secure Firestore cluster workspace.
                </p>
              </div>
            )}
            {authError && (
              <div className="mt-2 text-[10px] text-red-500 font-mono text-center leading-tight">
                {authError}
              </div>
            )}
          </div>

          <form onSubmit={handleLogin} className="w-full flex flex-col gap-2">
            
            {/* Input 1: Ex Name identifier */}
            <div className="relative">
              <input
                type="text"
                required
                value={exName}
                onChange={(e) => setExName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-700 focus:outline-none rounded-[3px] px-2.5 pt-3.5 pb-1 text-xs text-white placeholder-transparent peer"
                id="exName"
                placeholder="Target Ex Username"
              />
              <label 
                htmlFor="exName"
                className="absolute text-[10px] text-zinc-500 left-2.5 top-1 peer-placeholder-shown:text-xs peer-placeholder-shown:top-2.5 transition-all pointer-events-none uppercase font-mono tracking-tight"
              >
                Target @Username
              </label>
            </div>

            {/* Input 2: Custom Passcode/Rating selection */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-[3px] p-2.5 flex flex-col gap-1">
              <div className="flex justify-between text-[9px] text-zinc-500 font-mono">
                <span>INTEL SENSITIVITY</span>
                <span className="text-red-500 font-bold">{intensityRange}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={intensityRange}
                onChange={(e) => setIntensityRange(Number(e.target.value))}
                className="w-full accent-red-600 bg-zinc-800 h-1 rounded cursor-pointer"
              />
            </div>

            {/* Mood selector dropdown styled perfectly as dropdown */}
            <div className="relative select-none">
              <select
                value={exMoodMapping}
                onChange={(e) => setExMoodMapping(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-zinc-700 focus:outline-none rounded-[3px] px-2.5 py-3 text-xs text-white cursor-pointer uppercase font-mono"
              >
                <option value="crimson">Crimson Ring Signal</option>
                <option value="maroon">Maroon Veil (Muted)</option>
                <option value="cyberpunk">Cyber Violet Glow</option>
              </select>
            </div>

            {/* Consent parameter checkboxes */}
            <div className="space-y-4 mt-2">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyConsent}
                  onChange={(e) => setPrivacyConsent(e.target.checked)}
                  className="accent-rose-600 mt-0.5 rounded cursor-pointer h-3.5 w-3.5 bg-black border border-zinc-800"
                />
                <span className="text-[10px] text-zinc-500 leading-tight select-none">
                  Agree to double-salted, anonymized interaction metrics tracking (GDPR Secure).
                </span>
              </label>

              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stalkingDetectionsEnabled}
                  onChange={(e) => setStalkingDetectionsEnabled(e.target.checked)}
                  className="accent-rose-600 mt-0.5 rounded cursor-pointer h-3.5 w-3.5 bg-black border border-zinc-800"
                />
                <span className="text-[10px] text-zinc-500 leading-tight select-none">
                  Enable active Stalker ring tracking in main Feed logs.
                </span>
              </label>
            </div>

            {/* Solid Instagram style button with customization brand red colored */}
            <button
              type="submit"
              disabled={!currentUser}
              className={`mt-4 w-full font-semibold text-xs py-2.5 rounded font-sans transition-all active:scale-[0.98] select-none text-center shadow-[0_2px_10px_rgba(220,38,38,0.2)] cursor-pointer ${
                currentUser ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-zinc-900 border border-zinc-805 border-zinc-800 text-zinc-650 text-zinc-500 cursor-not-allowed'
              }`}
            >
              Authorize & Enter Server
            </button>

          </form>

        </div>

        {/* Dynamic metadata references */}
        <div className="flex gap-2.5 justify-center opacity-60">
          <div className="bg-zinc-950/60 border border-zinc-900 rounded p-1 px-3 text-[9px] font-mono text-zinc-550 flex items-center gap-1 border-dashed">
            <ShieldAlert className="w-3 h-3 text-red-500 animate-pulse" />
            <span>GDPR PSEUDONYMIZATION COMPLIANT</span>
          </div>
        </div>

      </div>
    </div>
  );
}
