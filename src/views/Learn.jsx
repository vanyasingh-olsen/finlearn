import { useState } from 'preact/hooks';
import { Lock, Check, Circle } from 'lucide-preact';
import { PageHead, Panel, Md, Back } from '../components.jsx';
import { TRACKS, LEVEL, levelState, PASS } from '../content/curriculum.js';
import { useStore, markLesson, setQuiz, setNote } from '../lib/store.js';

export function Learn({ path }) {
  const [levelId, kind, itemId] = path;
  const lvl = LEVEL[levelId];
  if (lvl && kind === 'lesson') return <Lesson lvl={lvl} id={itemId} />;
  if (lvl && kind === 'quiz') return <Quiz lvl={lvl} />;
  if (lvl) return <LevelPage lvl={lvl} />;
  return <Overview />;
}

function Overview() {
  const s = useStore();
  return (
    <div class="stack">
      <PageHead title="Learn" sub="Each level: lessons, then a quiz, then a build. Pass the quiz at 70% to unlock the build. Finish the build to open the next level." />
      {TRACKS.map((t) => (
        <Panel key={t.id} title={t.name} flush right={<span style="text-transform:none;letter-spacing:0">{t.blurb}</span>}>
          <div class="rows">
            {t.levels.map((l, i) => {
              const st = levelState(s, l);
              const total = l.lessons.length + 2;
              const done = st.lessonsDone + (st.buildOpen ? 1 : 0) + (st.built ? 1 : 0);
              const Wrap = st.unlocked ? 'a' : 'div';
              return (
                <Wrap key={l.id} class={'lvl item' + (st.built ? ' done' : '') + (st.unlocked ? '' : ' locked')} href={st.unlocked ? `#/learn/${l.id}` : undefined}>
                  <span class="n">{st.built ? <Check size={16} aria-label="Finished" /> : st.unlocked ? i + 1 : <Lock size={14} aria-label="Locked" />}</span>
                  <span>
                    <b>{l.title}</b>
                    <span class="muted" style="display:block;font-size:13px">{st.unlocked ? l.blurb : 'Finish the previous build to unlock.'}</span>
                  </span>
                  <span class="mono muted" style="font-size:12px">{done}/{total}</span>
                </Wrap>
              );
            })}
          </div>
        </Panel>
      ))}
    </div>
  );
}

function LevelPage({ lvl }) {
  const s = useStore();
  const st = levelState(s, lvl);
  if (!st.unlocked) return <div class="stack"><Back to="/learn">Learn</Back><div class="empty panel">Finish the previous level's build to unlock this.</div></div>;
  const row = (done, title, sub, to, locked) => {
    const Wrap = locked ? 'div' : 'a';
    return (
      <Wrap class={'item lvl' + (locked ? ' locked' : '')} href={locked ? undefined : '#' + to}>
        <span class="n" style="border:0">{done ? <Check size={18} color="var(--up)" aria-label="Done" /> : locked ? <Lock size={15} aria-label="Locked" /> : <Circle size={16} aria-label="To do" />}</span>
        <span><b>{title}</b><span class="muted" style="display:block;font-size:13px">{sub}</span></span>
        <span />
      </Wrap>
    );
  };
  return (
    <div class="stack">
      <Back to="/learn">Learn</Back>
      <PageHead title={lvl.title} sub={lvl.blurb} />
      <Panel flush>
        <div class="rows">
          {lvl.lessons.map((l) => row(s.lessons[l.id], l.title, 'Lesson', `/learn/${lvl.id}/lesson/${l.id}`))}
          {row(st.buildOpen, 'Quiz', st.quiz != null ? `Best score ${st.quiz}% · need ${PASS}%` : `${lvl.quiz.length} questions · need ${PASS}%`, `/learn/${lvl.id}/quiz`)}
          {row(st.built, 'Build', st.buildOpen ? 'Guided build, saved to your portfolio' : 'Locked until the quiz is passed', `/build/${lvl.build}`, !st.buildOpen)}
        </div>
      </Panel>
    </div>
  );
}

function Lesson({ lvl, id }) {
  const s = useStore();
  const i = lvl.lessons.findIndex((l) => l.id === id);
  const lesson = lvl.lessons[i];
  if (!lesson) return <div class="empty">Lesson not found.</div>;
  const next = lvl.lessons[i + 1];
  const nextTo = next ? `/learn/${lvl.id}/lesson/${next.id}` : `/learn/${lvl.id}/quiz`;
  return (
    <div class="stack">
      <Back to={`/learn/${lvl.id}`}>{lvl.title}</Back>
      <PageHead title={lesson.title} sub={`Lesson ${i + 1} of ${lvl.lessons.length}`} />
      <Md text={lesson.md} />
      <Panel title="Your notes">
        <textarea aria-label="Notes for this lesson" placeholder="Write in your own words. This is saved." value={s.notes[id] || ''} onInput={(e) => setNote(id, e.currentTarget.value)} />
      </Panel>
      <div class="row">
        <button class="primary" onClick={() => { markLesson(id); location.hash = nextTo; }}>
          {next ? 'Mark done, next lesson' : 'Mark done, take the quiz'}
        </button>
      </div>
    </div>
  );
}

function Quiz({ lvl }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [fin, setFin] = useState(false);
  const q = lvl.quiz[i];

  const choose = (k) => {
    if (picked != null) return;
    setPicked(k);
    if (k === q.a) setScore(score + 1);
  };
  const next = () => {
    if (i + 1 < lvl.quiz.length) {
      setI(i + 1);
      setPicked(null);
    } else {
      setQuiz(lvl.id, Math.round((score / lvl.quiz.length) * 100));
      setFin(true);
    }
  };
  const retry = () => { setI(0); setPicked(null); setScore(0); setFin(false); };

  if (fin) {
    const pct = Math.round((score / lvl.quiz.length) * 100);
    const ok = pct >= PASS;
    return (
      <div class="stack">
        <Back to={`/learn/${lvl.id}`}>{lvl.title}</Back>
        <Panel title="Result">
          <p style="font-size:1.4rem" class={'num ' + (ok ? 'up' : 'down')}>{pct}%</p>
          <p>{ok ? 'Passed. The build is unlocked.' : `Not yet. You need ${PASS}%. Re-read the lessons and try again.`}</p>
          <div class="row">
            {ok && <a class="btn primary" href={`#/build/${lvl.build}`}>Start the build</a>}
            <button onClick={retry}>Retake</button>
          </div>
        </Panel>
      </div>
    );
  }
  return (
    <div class="stack">
      <Back to={`/learn/${lvl.id}`}>{lvl.title}</Back>
      <PageHead title={`Quiz: ${lvl.title}`} sub={`Question ${i + 1} of ${lvl.quiz.length}`} />
      <Panel>
        <h2 style="margin-bottom:6px">{q.q}</h2>
        <div role="group" aria-label="Answers">
          {q.opts.map((o, k) => {
            const cls = picked == null ? '' : k === q.a ? ' right' : k === picked ? ' wrong' : '';
            return (
              <button key={k} class={'opt' + cls} style="justify-content:flex-start" disabled={picked != null && cls === ''} onClick={() => choose(k)}>
                {o}
              </button>
            );
          })}
        </div>
        {picked != null && (
          <div class="notice" style="margin-top:12px" role="status">
            <b>{picked === q.a ? 'Correct.' : 'Not quite.'}</b> {q.why}
          </div>
        )}
        <div class="row" style="margin-top:12px">
          <button class="primary" disabled={picked == null} onClick={next}>{i + 1 < lvl.quiz.length ? 'Next' : 'See result'}</button>
        </div>
      </Panel>
    </div>
  );
}
