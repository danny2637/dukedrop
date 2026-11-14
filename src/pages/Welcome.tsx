import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { APP_NAME, APP_TAGLINE } from '../config';
import { INTEREST_TAGS } from '../data/mock';
import { useStore } from '../store/AppStore';
import type { Level } from '../types';
import { PixelScene, SpeechBubble } from '../components/PixelScene';
import { TagChip } from '../components/TagChip';
import { ChoiceGroup } from '../components/ChoiceGroup';
import { Icon, Paw } from '../components/Icon';

const COMFORT: { level: Level; icon: string; text: string }[] = [
  { level: 'Chill', icon: '🍃', text: 'Small groups, quiet plans. Low pressure.' },
  { level: 'Social', icon: '☀️', text: 'Happy to chat and meet a few new people.' },
  { level: 'Bold', icon: '🔥', text: 'Throw me into something new.' },
];

export default function Welcome() {
  const { state, login, finishOnboarding } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState(state.user.loggedIn ? 2 : 0);
  const [loading, setLoading] = useState(false);
  const [interests, setInterests] = useState<string[]>(state.user.interests.length ? state.user.interests : []);
  const [comfort, setComfort] = useState<Level>(state.user.comfort);

  if (state.user.onboarded) return <Navigate to="/" replace />;

  const toggle = (t: string) => setInterests((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]));

  return (
    <div className="phone">
      <div key={step} className="animate-pageIn flex flex-1 flex-col px-5 pb-8 pt-[max(env(safe-area-inset-top),20px)]">
        <div className="mb-4 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Paw size={30} />
            <span className="font-pixel text-xl font-semibold">{APP_NAME}</span>
          </span>
          <ol className="flex gap-1.5" aria-label={`Step ${step + 1} of 4`}>
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className={`h-2 rounded-full transition-all ${i === step ? 'w-6 bg-primary' : i < step ? 'w-2 bg-primary/60' : 'w-2 bg-line'}`} />
            ))}
          </ol>
        </div>

        {step === 0 && (
          <>
            <div className="-mx-5">
              <PixelScene height={290}>
                <div className="absolute left-1/2 top-12 -translate-x-1/2">
                  <SpeechBubble className="text-lg">Scanned at FROG week?<br />Let’s go!</SpeechBubble>
                </div>
              </PixelScene>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight">
              Find your people,<br />one side quest at a time.
            </h1>
            <p className="mt-2 text-muted">{APP_TAGLINE}. Small plans, real people, zero pressure.</p>
            <div className="mt-auto pt-8">
              <button className="btn-primary w-full text-lg" onClick={() => setStep(1)}>
                Get started <Icon name="chevron" size={20} />
              </button>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <h1 className="mt-6 text-3xl font-extrabold">Log in</h1>
            <p className="mt-2 text-muted">Only JMU students can join quests. That keeps it safe and local.</p>
            <div className="card mt-8 p-5">
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3"><span aria-hidden>🎓</span>Verified with your JMU eID</li>
                <li className="flex gap-3"><span aria-hidden>🛡️</span>Hosts are students, staff, or official JMU offices</li>
                <li className="flex gap-3"><span aria-hidden>🔒</span>Your check-ins stay on your device</li>
              </ul>
            </div>
            <div className="mt-auto space-y-3 pt-8">
              <button
                className="btn w-full bg-jmu text-lg text-white shadow-soft"
                disabled={loading}
                onClick={() => {
                  setLoading(true);
                  window.setTimeout(() => {
                    login();
                    setLoading(false);
                    setStep(2);
                  }, 700);
                }}
              >
                {loading ? 'Signing in…' : (<><span aria-hidden>🐾</span> Log in with JMU</>)}
              </button>
              <p className="text-center text-xs text-muted">Demo login. No real account needed.</p>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <h1 className="mt-6 text-3xl font-extrabold">Hi {state.user.firstName || 'there'} 👋<br />What are you into?</h1>
            <p className="mt-2 text-muted">Pick a few. We’ll use these to filter your quest feed.</p>
            <fieldset className="mt-6">
              <legend className="sr-only">Interests</legend>
              <div className="flex flex-wrap gap-2">
                {INTEREST_TAGS.map((t) => (
                  <TagChip key={t} tag={t} selected={interests.includes(t)} onClick={() => toggle(t)} />
                ))}
              </div>
            </fieldset>
            <div className="mt-auto pt-8">
              <button className="btn-primary w-full text-lg" disabled={interests.length === 0} onClick={() => setStep(3)}>
                Continue ({interests.length} picked)
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <h1 className="mt-6 text-3xl font-extrabold">How social are you feeling these days?</h1>
            <p className="mt-2 text-muted">You can change this anytime.</p>
            <div className="mt-6">
              <ChoiceGroup
                legend="Comfort level"
                hideLegend
                variant="cards"
                value={comfort}
                onChange={setComfort}
                options={COMFORT.map((c) => ({
                  value: c.level,
                  label: (
                    <span className="flex items-center gap-4">
                      <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface2 text-2xl">{c.icon}</span>
                      <span>
                        <span className="block text-lg font-extrabold">{c.level}</span>
                        <span className="block text-sm font-normal text-muted">{c.text}</span>
                      </span>
                    </span>
                  ),
                }))}
              />
            </div>
            <div className="mt-auto pt-8">
              <button
                className="btn-primary w-full text-lg"
                onClick={() => {
                  finishOnboarding(interests, comfort);
                  nav('/checkin', { replace: true });
                }}
              >
                Let’s check in ✨
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
