"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Clock, Flame, Play, RotateCcw, Trophy, X, Zap } from "lucide-react";
import { finishTrivia, startTrivia, type TriviaFinishResult } from "@/lib/actions";
import {
  CATEGORY, COUNTDOWN_SECONDS, FEEDBACK_MS, GAME_SECONDS,
  altiPointsFor, buildRound, pointsFor, type RoundQuestion, type TriviaAnswer,
} from "@/lib/trivia";

type Phase = "intro" | "countdown" | "playing" | "done";
type Feedback = { chosen: number; correct: number; gained: number } | null;

export function TriviaGame({ loggedIn, demo }: { loggedIn: boolean; demo: boolean }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("intro");
  const [count, setCount] = useState(COUNTDOWN_SECONDS);
  const [round, setRound] = useState<RoundQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [left, setLeft] = useState(GAME_SECONDS * 1000);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [result, setResult] = useState<TriviaFinishResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [played, setPlayed] = useState<TriviaAnswer[]>([]);

  const answers = useRef<TriviaAnswer[]>([]);
  const endAt = useRef(0);
  const qStart = useRef(0);
  const game = useRef<Promise<{ id: string | null; message?: string }> | null>(null);
  const finished = useRef(false);

  const finish = useCallback(async () => {
    if (finished.current) return;
    finished.current = true;
    setFeedback(null);
    setPlayed([...answers.current]);
    setPhase("done");
    const g = await game.current;
    if (!g?.id) {
      setResult(g?.message ? { ok: false, message: g.message } : null);
      return;
    }
    setSaving(true);
    try {
      const r = await finishTrivia(g.id, answers.current);
      setResult(r);
      if (r.ok) router.refresh();
    } catch {
      setResult({ ok: false, message: "Se cortó la señal y no pudimos guardar el puntaje." });
    } finally {
      setSaving(false);
    }
  }, [router]);

  const start = () => {
    finished.current = false;
    answers.current = [];
    setRound(buildRound());
    setIdx(0);
    setScore(0);
    setStreak(0);
    setFeedback(null);
    setResult(null);
    setLeft(GAME_SECONDS * 1000);
    setCount(COUNTDOWN_SECONDS);
    setPhase("countdown");
    // Abrimos la partida en la base durante la cuenta regresiva (no frena el juego).
    game.current = loggedIn ? startTrivia().catch(() => ({ id: null })) : Promise.resolve({ id: null });
  };

  // Cuenta regresiva 3-2-1
  useEffect(() => {
    if (phase !== "countdown") return;
    const t = setTimeout(() => {
      if (count > 1) {
        setCount(count - 1);
        return;
      }
      endAt.current = performance.now() + GAME_SECONDS * 1000;
      qStart.current = performance.now();
      setPhase("playing");
    }, 800);
    return () => clearTimeout(t);
  }, [phase, count]);

  // Reloj de 60 s
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => {
      const ms = Math.max(0, endAt.current - performance.now());
      setLeft(ms);
      if (ms <= 0) finish();
    }, 100);
    return () => clearInterval(id);
  }, [phase, finish]);

  const answer = (i: number) => {
    if (phase !== "playing" || feedback || finished.current) return;
    const q = round[idx];
    const ms = Math.round(performance.now() - qStart.current);
    const ok = i === q.correct;
    const gained = ok ? pointsFor(ms) : 0;
    answers.current.push({ q: q.id, ok, ms });
    setFeedback({ chosen: i, correct: q.correct, gained });
    if (ok) {
      setScore((s) => s + gained);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
      navigator.vibrate?.(120);
    }
    setTimeout(() => {
      if (finished.current) return;
      if (idx + 1 >= round.length) {
        finish();
        return;
      }
      setFeedback(null);
      setIdx((n) => n + 1);
      qStart.current = performance.now();
    }, FEEDBACK_MS);
  };

  if (phase === "intro") return <Intro loggedIn={loggedIn} demo={demo} onStart={start} />;

  return (
    <div className="fixed inset-0 z-[1100] flex justify-center bg-black/95 backdrop-blur-sm">
      <div className="bg-grid relative flex w-full max-w-md flex-col px-4 pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1rem)]">
        {phase === "countdown" && <Countdown n={count} />}
        {phase === "playing" && round[idx] && (
          <Playing q={round[idx]} n={idx + 1} left={left} score={score} streak={streak} feedback={feedback} onAnswer={answer} onQuit={finish} />
        )}
        {phase === "done" && (
          <Result
            score={score}
            answers={played}
            result={result}
            saving={saving}
            loggedIn={loggedIn}
            onAgain={start}
            onClose={() => setPhase("intro")}
          />
        )}
      </div>
    </div>
  );
}

function Intro({ loggedIn, demo, onStart }: { loggedIn: boolean; demo: boolean; onStart: () => void }) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-mango/40 bg-zeus p-5">
      <div className="pointer-events-none absolute -top-24 -right-20 size-56 rounded-full bg-mango/25 blur-3xl" />
      <p className="text-[11px] font-bold tracking-widest text-mango uppercase">60 segundos · 4 opciones</p>
      <h2 className="mt-1 text-2xl font-bold tracking-tight">¿Cuánto sabés de la ruta?</h2>
      <p className="mt-1 text-sm text-muted">
        La Pampa, rutas argentinas y curiosidades tecno. Respondé rápido: cuanto antes acertás, más sumás.
      </p>
      <ul className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-bold">
        <li className="rounded-2xl bg-black/40 p-2.5"><span className="block text-lg leading-none text-mango">+100</span>por acierto</li>
        <li className="rounded-2xl bg-black/40 p-2.5"><span className="block text-lg leading-none text-mango">+50</span>por velocidad</li>
        <li className="rounded-2xl bg-black/40 p-2.5"><span className="block text-lg leading-none text-mango">🏆</span>premio al #1</li>
      </ul>
      <button
        onClick={onStart}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-mango py-4 text-lg font-bold text-black shadow-[0_0_32px_rgb(255_143_21/0.35)] transition active:scale-[0.98]"
      >
        <Play className="size-5 fill-black" /> Jugar ahora
      </button>
      {!loggedIn && !demo && (
        <p className="mt-3 text-center text-xs text-muted">
          Podés jugar sin cuenta.{" "}
          <Link href="/ingresar?next=/trivia" className="font-bold text-brand">Ingresá</Link> para entrar al ranking y sumar Alti Puntos.
        </p>
      )}
    </section>
  );
}

function Countdown({ n }: { n: number }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <p className="text-sm font-bold tracking-widest text-muted uppercase">Preparate</p>
      <p key={n} className="anim-pop mt-2 text-[120px] leading-none font-bold text-mango tabular-nums">{n}</p>
      <p className="mt-4 text-sm text-muted">Tenés {GAME_SECONDS} segundos</p>
    </div>
  );
}

function Playing({ q, n, left, score, streak, feedback, onAnswer, onQuit }: {
  q: RoundQuestion; n: number; left: number; score: number; streak: number; feedback: Feedback;
  onAnswer: (i: number) => void; onQuit: () => void;
}) {
  const secs = Math.ceil(left / 1000);
  const pct = (left / (GAME_SECONDS * 1000)) * 100;
  const urgent = secs <= 10;
  const cat = CATEGORY[q.cat];
  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between">
        <button onClick={onQuit} aria-label="Terminar partida" className="grid size-9 place-items-center rounded-full bg-surface-2 text-muted">
          <X className="size-4" />
        </button>
        <div className={`flex items-center gap-1.5 text-2xl font-bold tabular-nums ${urgent ? "animate-pulse text-danger" : "text-ink"}`}>
          <Clock className="size-5" /> {secs}s
        </div>
        <div className="text-right leading-tight">
          <p className="text-[10px] font-bold tracking-widest text-muted uppercase">Puntaje</p>
          <p className="text-xl font-bold text-mango tabular-nums">{score}</p>
        </div>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={secs} aria-valuemin={0} aria-valuemax={GAME_SECONDS}>
        <div className={`h-full rounded-full transition-[width] duration-100 ease-linear ${urgent ? "bg-danger" : "bg-mango"}`} style={{ width: `${pct}%` }} />
      </div>

      <div className="mt-6 flex items-center justify-between text-xs font-bold">
        <span className="rounded-full bg-mango/15 px-2.5 py-1 text-mango">{cat.emoji} {cat.label}</span>
        <span className="flex items-center gap-2 text-muted">
          {streak >= 3 && (
            <span className="anim-pop flex items-center gap-1 text-mango"><Flame className="size-3.5" /> Racha x{streak}</span>
          )}
          Pregunta {n}
        </span>
      </div>

      <div className="relative">
        <h2 key={q.id} className="anim-in mt-3 min-h-[5.5rem] text-[22px] leading-snug font-bold">{q.q}</h2>
        {feedback && feedback.gained > 0 && (
          <span className="anim-float pointer-events-none absolute right-0 -bottom-2 text-2xl font-bold text-ok">+{feedback.gained}</span>
        )}
      </div>

      <div key={q.id + "-opts"} className={`mt-4 grid gap-2.5 ${feedback && feedback.chosen !== feedback.correct ? "anim-shake" : ""}`}>
        {q.options.map((opt, i) => {
          let cls = "border-line bg-surface text-ink active:scale-[0.98] active:border-mango";
          let icon = <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-surface-2 text-xs text-muted">{"ABCD"[i]}</span>;
          if (feedback) {
            if (i === feedback.correct) {
              cls = "border-ok bg-ok/20 text-ink " + (i === feedback.chosen ? "anim-pop" : "");
              icon = <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-ok text-black"><Check className="size-4" strokeWidth={3} /></span>;
            } else if (i === feedback.chosen) {
              cls = "border-danger bg-danger/20 text-ink";
              icon = <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-danger text-black"><X className="size-4" strokeWidth={3} /></span>;
            } else {
              cls = "border-line bg-surface text-muted opacity-50";
            }
          }
          return (
            <button
              key={i}
              onClick={() => onAnswer(i)}
              disabled={!!feedback}
              className={`flex min-h-[60px] items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left text-[16px] font-bold transition ${cls}`}
            >
              {icon}
              <span className="flex-1">{opt}</span>
            </button>
          );
        })}
      </div>
      {feedback && feedback.chosen !== feedback.correct && q.fact && (
        <p className="anim-in mt-3 rounded-xl bg-surface-2 px-3 py-2 text-xs text-muted">💡 {q.fact}</p>
      )}
    </div>
  );
}

function Result({ score, answers, result, saving, loggedIn, onAgain, onClose }: {
  score: number; answers: TriviaAnswer[]; result: TriviaFinishResult | null; saving: boolean; loggedIn: boolean;
  onAgain: () => void; onClose: () => void;
}) {
  const correct = answers.filter((a) => a.ok).length;
  const acc = answers.length ? Math.round((correct / answers.length) * 100) : 0;
  const fastest = answers.filter((a) => a.ok).reduce((m, a) => Math.min(m, a.ms), Infinity);
  const finalScore = result?.ok && typeof result.score === "number" ? result.score : score;
  const title = acc >= 80 && correct >= 8 ? "¡Baquiano total!" : correct >= 5 ? "¡Buen viaje!" : "¡A seguir rodando!";

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex justify-end">
        <button onClick={onClose} aria-label="Cerrar" className="grid size-9 place-items-center rounded-full bg-surface-2 text-muted">
          <X className="size-4" />
        </button>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <p className="text-sm font-bold tracking-widest text-mango uppercase">Tiempo</p>
        <h2 className="mt-1 text-3xl font-bold tracking-tight">{title}</h2>
        <p className="anim-pop mt-4 text-7xl leading-none font-bold text-mango tabular-nums">{finalScore}</p>
        <p className="mt-1 text-sm text-muted">puntos</p>

        <div className="mt-6 grid w-full grid-cols-3 gap-2 text-center">
          <Stat label="Aciertos" value={`${correct}/${answers.length}`} />
          <Stat label="Precisión" value={`${acc}%`} />
          <Stat label="Más rápida" value={Number.isFinite(fastest) ? `${(fastest / 1000).toFixed(1)}s` : "—"} />
        </div>

        <div className="mt-4 w-full rounded-2xl border border-mango/40 bg-zeus p-4 text-sm">
          {saving ? (
            <p className="animate-pulse text-muted">Guardando tu puntaje…</p>
          ) : result?.ok ? (
            <>
              <p className="flex items-center justify-center gap-2 text-base font-bold">
                <Trophy className="size-5 text-mango" />
                {result.pos ? <>Estás #{result.pos} en el ranking semanal</> : "Puntaje guardado"}
              </p>
              {result.best != null && result.best > finalScore && (
                <p className="mt-1 text-muted">Tu mejor de la semana: {result.best}</p>
              )}
              <p className="mt-2 text-mango">
                {result.points ? <>+{result.points} Alti Puntos</> : "Ya sumaste los Alti Puntos de hoy (3 partidas). El ranking sigue contando."}
              </p>
            </>
          ) : result && !result.ok ? (
            <p className="text-muted">{result.message}</p>
          ) : loggedIn ? (
            <p className="text-muted">Partida de práctica (sin conexión con el ranking).</p>
          ) : (
            <p className="text-muted">
              Con cuenta, este puntaje te daba <span className="font-bold text-mango">+{altiPointsFor(score)} Alti Puntos</span> y un lugar en el ranking.{" "}
              <Link href="/ingresar?next=/trivia" className="font-bold text-brand">Ingresá en 10 segundos →</Link>
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button onClick={onClose} className="rounded-2xl border border-line bg-surface py-3.5 font-bold">Ver ranking</button>
        <button onClick={onAgain} className="flex items-center justify-center gap-2 rounded-2xl bg-mango py-3.5 font-bold text-black active:scale-[0.98]">
          <RotateCcw className="size-4" /> Otra vez
        </button>
      </div>
      <p className="mt-3 flex items-center justify-center gap-1 text-[11px] text-muted">
        <Zap className="size-3" /> Acertá en menos de 2 s para el bonus completo
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-surface p-3">
      <p className="text-lg font-bold tabular-nums">{value}</p>
      <p className="text-[11px] text-muted">{label}</p>
    </div>
  );
}
