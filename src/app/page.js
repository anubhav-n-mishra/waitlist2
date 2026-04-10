"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./page.module.css";

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const TARGET_WORD = "AMVELT";
const TARGET_LETTERS = TARGET_WORD.split("");
const MACHINE_EXIT_MS = 760;

const randomLetter = () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)];

export default function Home() {
  const headlineVariants = useMemo(
    () => ["Startup", "Business", "Brand", "Venture"],
    []
  );
  const supportVariants = useMemo(
    () => ["idea", "prototype", "MVP", "scaled business"],
    []
  );

  const [slots, setSlots] = useState(() => TARGET_LETTERS.map(() => randomLetter()));
  const [spinState, setSpinState] = useState("idle");
  const [phase, setPhase] = useState("intro");
  const [showPopup, setShowPopup] = useState(false);
  const [copyStep, setCopyStep] = useState(-1);
  const [leverDown, setLeverDown] = useState(false);
  const [statusLabel, setStatusLabel] = useState(
    "Pull the lever to begin your prelaunch entry."
  );
  const [line1Index, setLine1Index] = useState(0);
  const [line2Index, setLine2Index] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [autoPullEta, setAutoPullEta] = useState(11);

  const autoPullTimerRef = useRef(null);
  const spinIntervalsRef = useRef([]);
  const spinTimeoutsRef = useRef([]);
  const sequenceTimeoutsRef = useRef([]);
  const popupTimeoutRef = useRef(null);
  const revealHeadingRef = useRef(null);
  const audioContextRef = useRef(null);

  const clearAutoPullTimer = useCallback(() => {
    if (autoPullTimerRef.current) {
      window.clearTimeout(autoPullTimerRef.current);
      autoPullTimerRef.current = null;
    }
  }, []);

  const clearSpinTimers = useCallback(() => {
    spinIntervalsRef.current.forEach((intervalId) => window.clearInterval(intervalId));
    spinTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    spinIntervalsRef.current = [];
    spinTimeoutsRef.current = [];
  }, []);

  const clearSequenceTimers = useCallback(() => {
    sequenceTimeoutsRef.current.forEach((timeoutId) => window.clearTimeout(timeoutId));
    sequenceTimeoutsRef.current = [];

    if (popupTimeoutRef.current) {
      window.clearTimeout(popupTimeoutRef.current);
      popupTimeoutRef.current = null;
    }
  }, []);

  const getAudioContext = useCallback(async () => {
    if (typeof window === "undefined") {
      return null;
    }

    if (!audioContextRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        return null;
      }
      audioContextRef.current = new AudioCtx();
    }

    if (audioContextRef.current.state === "suspended") {
      try {
        await audioContextRef.current.resume();
      } catch {
        return null;
      }
    }

    return audioContextRef.current;
  }, []);

  const playTone = useCallback(
    async ({ frequency, duration, type = "sine", gain = 0.03, delay = 0 }) => {
      try {
        const context = await getAudioContext();
        if (!context) {
          return;
        }

        const oscillator = context.createOscillator();
        const gainNode = context.createGain();
        oscillator.type = type;
        oscillator.frequency.value = frequency;

        gainNode.gain.setValueAtTime(0.0001, context.currentTime + delay);
        gainNode.gain.exponentialRampToValueAtTime(
          Math.max(gain, 0.0002),
          context.currentTime + delay + 0.02
        );
        gainNode.gain.exponentialRampToValueAtTime(
          0.0001,
          context.currentTime + delay + duration
        );

        oscillator.connect(gainNode);
        gainNode.connect(context.destination);

        oscillator.start(context.currentTime + delay);
        oscillator.stop(context.currentTime + delay + duration);
      } catch {
        // Audio is optional and should fail silently when unavailable.
      }
    },
    [getAudioContext]
  );

  const playLeverSound = useCallback(() => {
    void playTone({ frequency: 180, duration: 0.11, type: "triangle", gain: 0.028 });
    void playTone({
      frequency: 122,
      duration: 0.15,
      type: "sawtooth",
      gain: 0.022,
      delay: 0.09,
    });
  }, [playTone]);

  const playSlotTick = useCallback(
    (slotIndex) => {
      void playTone({
        frequency: 260 + slotIndex * 24,
        duration: 0.055,
        type: "square",
        gain: 0.015,
      });
    },
    [playTone]
  );

  const playSuccessChime = useCallback(() => {
    void playTone({ frequency: 392, duration: 0.13, type: "sine", gain: 0.025 });
    void playTone({
      frequency: 523,
      duration: 0.18,
      type: "sine",
      gain: 0.025,
      delay: 0.11,
    });
    void playTone({
      frequency: 659,
      duration: 0.25,
      type: "triangle",
      gain: 0.028,
      delay: 0.23,
    });
  }, [playTone]);

  const finalizeReveal = useCallback(
    (withShutter) => {
      setStatusLabel("Waitlist preview loaded.");
      setCopyStep(-1);

      if (withShutter) {
        setPhase("revealing");
        const shutterMs = prefersReducedMotion ? 150 : 1050;
        const revealTimeout = window.setTimeout(() => {
          setPhase("revealed");
        }, shutterMs);
        sequenceTimeoutsRef.current.push(revealTimeout);
        return;
      }

      setPhase("revealed");
    },
    [prefersReducedMotion]
  );

  const startNarrativeSequence = useCallback(() => {
    clearSequenceTimers();
    setPhase("copy");
    setCopyStep(0);

    const line1Duration = prefersReducedMotion ? 900 : 2500;
    const line2Duration = prefersReducedMotion ? 900 : 2500;
    const line3Duration = prefersReducedMotion ? 900 : 1700;
    const line4Duration = prefersReducedMotion ? 900 : 1700;
    const interLinePause = prefersReducedMotion ? 80 : 220;

    const step1 = window.setTimeout(
      () => setCopyStep(1),
      line1Duration + interLinePause
    );
    const step2 = window.setTimeout(
      () => setCopyStep(2),
      line1Duration + line2Duration + interLinePause * 2
    );
    const step3 = window.setTimeout(
      () => setCopyStep(3),
      line1Duration + line2Duration + line3Duration + interLinePause * 3
    );
    const revealStep = window.setTimeout(
      () => finalizeReveal(true),
      line1Duration +
        line2Duration +
        line3Duration +
        line4Duration +
        interLinePause * 3
    );

    sequenceTimeoutsRef.current.push(step1, step2, step3, revealStep);
  }, [clearSequenceTimers, finalizeReveal, prefersReducedMotion]);

  const onSpinComplete = useCallback(() => {
    setSpinState("landed");
    setStatusLabel("AMVELT identified. Preparing studio briefing...");
    setShowPopup(true);
    playSuccessChime();

    const popupDuration = prefersReducedMotion ? 680 : 1300;
    popupTimeoutRef.current = window.setTimeout(() => {
      setShowPopup(false);
    }, popupDuration);

    const machineExitTimeout = window.setTimeout(() => {
      setPhase("machine-exit");
    }, popupDuration);

    const copySequenceTimeout = window.setTimeout(() => {
      startNarrativeSequence();
    }, popupDuration + (prefersReducedMotion ? 200 : MACHINE_EXIT_MS));

    sequenceTimeoutsRef.current.push(machineExitTimeout, copySequenceTimeout);
  }, [playSuccessChime, prefersReducedMotion, startNarrativeSequence]);

  const handleLeverPull = useCallback(
    (trigger = "manual") => {
      if (phase !== "intro" || spinState !== "idle") {
        return;
      }

      clearAutoPullTimer();
      clearSpinTimers();
      setLeverDown(true);
      setSpinState("spinning");
      setStatusLabel(
        trigger === "auto"
          ? "Auto-pull engaged. Scanning for AMVELT..."
          : "Lever engaged. Scanning for AMVELT..."
      );

      window.setTimeout(() => setLeverDown(false), prefersReducedMotion ? 120 : 380);
      playLeverSound();

      if (prefersReducedMotion) {
        const reducedTimeout = window.setTimeout(() => {
          setSlots([...TARGET_LETTERS]);
          onSpinComplete();
        }, 380);
        spinTimeoutsRef.current.push(reducedTimeout);
        return;
      }

      TARGET_LETTERS.forEach((targetLetter, index) => {
        const spinInterval = window.setInterval(() => {
          setSlots((previous) => {
            const next = [...previous];
            next[index] = randomLetter();
            return next;
          });
        }, 58 + index * 8);

        spinIntervalsRef.current.push(spinInterval);

        const stopTimeout = window.setTimeout(() => {
          window.clearInterval(spinInterval);
          setSlots((previous) => {
            const next = [...previous];
            next[index] = targetLetter;
            return next;
          });
          playSlotTick(index);

          if (index === TARGET_LETTERS.length - 1) {
            onSpinComplete();
          }
        }, 1650 + index * 130);

        spinTimeoutsRef.current.push(stopTimeout);
      });
    },
    [
      clearAutoPullTimer,
      clearSpinTimers,
      onSpinComplete,
      phase,
      playLeverSound,
      playSlotTick,
      prefersReducedMotion,
      spinState,
    ]
  );

  const handleSkip = useCallback(() => {
    clearAutoPullTimer();
    clearSpinTimers();
    clearSequenceTimers();

    setShowPopup(false);
    setLeverDown(false);
    setSlots([...TARGET_LETTERS]);
    setSpinState("landed");
    setPhase("revealing");
    const revealTimeout = window.setTimeout(() => {
      setPhase("revealed");
    }, prefersReducedMotion ? 150 : 1000);
    sequenceTimeoutsRef.current.push(revealTimeout);
  }, [clearAutoPullTimer, clearSequenceTimers, clearSpinTimers, prefersReducedMotion]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };

    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);

    return () => {
      mediaQuery.removeEventListener("change", updateMotionPreference);
    };
  }, []);

  useEffect(() => {
    if (phase !== "intro" || spinState !== "idle") {
      return;
    }

    const countdownInterval = window.setInterval(() => {
      setAutoPullEta((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => window.clearInterval(countdownInterval);
  }, [phase, spinState]);

  useEffect(() => {
    if (phase !== "intro" || spinState !== "idle") {
      return;
    }

    clearAutoPullTimer();
    autoPullTimerRef.current = window.setTimeout(() => {
      handleLeverPull("auto");
    }, 11000);

    return () => clearAutoPullTimer();
  }, [clearAutoPullTimer, handleLeverPull, phase, spinState]);

  useEffect(() => {
    if (copyStep !== 0) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setLine1Index((previous) => (previous + 1) % headlineVariants.length);
    }, prefersReducedMotion ? 420 : 690);

    return () => window.clearInterval(intervalId);
  }, [copyStep, headlineVariants.length, prefersReducedMotion]);

  useEffect(() => {
    if (copyStep !== 1) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setLine2Index((previous) => (previous + 1) % supportVariants.length);
    }, prefersReducedMotion ? 420 : 690);

    return () => window.clearInterval(intervalId);
  }, [copyStep, prefersReducedMotion, supportVariants.length]);

  useEffect(() => {
    if (phase === "revealed") {
      revealHeadingRef.current?.focus();
    }
  }, [phase]);

  const activeCopyLine =
    copyStep === 0 ? (
      <>
        Building a <span className={styles.wordFlip}>{headlineVariants[line1Index]}</span>
      </>
    ) : copyStep === 1 ? (
      <>
        whether it&apos;s an <span className={styles.wordFlip}>{supportVariants[line2Index]}</span>{" "}
        or already launched and needs growth
      </>
    ) : copyStep === 2 ? (
      <>You&apos;ve found the right place.</>
    ) : copyStep === 3 ? (
      <>Welcome to AMVELT, the studio for your next big thing.</>
    ) : null;

  useEffect(() => {
    return () => {
      clearAutoPullTimer();
      clearSpinTimers();
      clearSequenceTimers();

      if (audioContextRef.current) {
        void audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, [clearAutoPullTimer, clearSequenceTimers, clearSpinTimers]);

  return (
    <div className={styles.page}>
      <section
        className={`${styles.introScene} ${
          phase === "revealed" ? styles.introSceneHidden : ""
        }`}
        aria-hidden={phase === "revealed"}
      >
        <header className={styles.topBar}>
          <p className={styles.monoLabel}>AMVELT / PRELAUNCH EDIT</p>
          <button type="button" className={styles.skipButton} onClick={handleSkip}>
            Skip Intro
          </button>
        </header>

        <div
          className={`${styles.machineStage} ${
            phase !== "intro" ? styles.machineStageHidden : ""
          }`}
        >
          <div className={styles.machineWrap}>
            <div className={styles.machineShell}>
              <p className={styles.machineLabel}>Venture Identity Reel</p>

              <div
                className={styles.slotRow}
                role="img"
                aria-label={`Slot letters currently show ${slots.join("")}`}
              >
                {slots.map((letter, index) => (
                  <div key={`${letter}-${index}`} className={styles.slotCell}>
                    <span>{letter}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className={`${styles.lever} ${leverDown ? styles.leverDown : ""}`}
                onClick={() => handleLeverPull("manual")}
                disabled={spinState !== "idle"}
                aria-label="Pull lever to spin"
              >
                <span className={styles.leverStem} />
                <span className={styles.leverKnob} />
              </button>
            </div>

            <div className={styles.machineMeta}>
              <p className={styles.statusLabel}>{statusLabel}</p>
              {spinState === "idle" && (
                <p className={styles.autoHint}>Auto-pull in {autoPullEta}s</p>
              )}
              <button
                type="button"
                className={styles.pullCta}
                onClick={() => handleLeverPull("manual")}
                disabled={spinState !== "idle"}
              >
                {spinState === "idle" ? "Pull Lever" : "Scanning..."}
              </button>
            </div>
          </div>
        </div>

        <div
          className={`${styles.popup} ${showPopup ? styles.popupVisible : ""}`}
          role="status"
          aria-live="polite"
        >
          AMVELT locked. Opening studio briefing...
        </div>

        <div className={`${styles.copyStage} ${phase === "copy" ? styles.copyStageVisible : ""}`}>
          {activeCopyLine && (
            <p key={`copy-line-${copyStep}`} className={styles.copyLineSolo}>
              {activeCopyLine}
            </p>
          )}
        </div>
      </section>

      <div className={`${styles.shutter} ${phase === "revealing" ? styles.shutterActive : ""}`} />

      <section
        className={`${styles.revealSection} ${
          phase === "revealed" ? styles.revealSectionVisible : ""
        }`}
        aria-live="polite"
      >
        <div className={styles.revealGlowOne} />
        <div className={styles.revealGlowTwo} />

        <div className={styles.revealContent}>
          <p className={styles.monoLabel}>PHASE 1 COMPLETE</p>
          <h1 ref={revealHeadingRef} tabIndex={-1}>
            AMVELT prelaunch entry is now live.
          </h1>
          <p>
            This reveal intentionally ends on a focused holding section. In the next phase,
            we will layer your full conversion-driven waitlist page here.
          </p>

          <div className={styles.revealCards}>
            <article>
              <h2>Story-first Arrival</h2>
              <p>
                Manual pull interaction, automatic fallback after 11 seconds, and deterministic
                AMVELT landing.
              </p>
            </article>
            <article>
              <h2>Brand-led Tone</h2>
              <p>
                Your cinematic copy sequence now drives anticipation before revealing the page.
              </p>
            </article>
            <article>
              <h2>Ready for Waitlist</h2>
              <p>
                This section is prepared for the next build step: social proof, offer, and form.
              </p>
            </article>
          </div>
        </div>
      </section>
    </div>
  );
}
