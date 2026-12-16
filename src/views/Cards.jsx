import { useState, useMemo } from 'preact/hooks';
import { PageHead, Back } from '../components.jsx';
import { useContent } from '../lib/content.js';
import { useStore, review, isDue } from '../lib/store.js';

const SESSION = 10;

export function Cards() {
  const s = useStore();
  const { glossary: GLOSSARY } = useContent();
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState(0);
  // Fixed deck for the session: due cards first, then up to 5 new ones.
  const deck = useMemo(() => {
    const due = GLOSSARY.filter((t) => s.cards[t.id] && isDue(s.cards[t.id]));
    const fresh = GLOSSARY.filter((t) => !s.cards[t.id]).slice(0, 5);
    return [...due, ...fresh].slice(0, SESSION);
  }, []);
  const card = deck[done];

  const answer = (knew) => {
    review(card.id, knew);
    setShown(false);
    setDone(done + 1);
  };

  return (
    <div class="stack">
      <Back to="/today">Today</Back>
      <PageHead title="Flashcards" sub="Say the meaning in your head first, then flip. Cards you miss come back tomorrow." />
      {!card ? (
        <div class="panel empty">{deck.length ? `Done: ${deck.length} cards reviewed.` : 'Nothing due. Come back tomorrow.'}</div>
      ) : (
        <div style="max-width:560px">
          <div class="bar" aria-hidden="true"><i style={`width:${(done / deck.length) * 100}%`} /></div>
          <p class="muted" style="font-size:13px;margin:6px 0">{done + 1} of {deck.length}</p>
          <button class="flash panel" onClick={() => setShown(true)} aria-label={shown ? 'Answer shown' : 'Show answer'}>
            <div>
              <div class="t">{card.term}</div>
              {shown && (
                <div class="prose" style="margin-top:14px;text-align:left">
                  <p>{card.def}</p>
                  {card.ex && <p class="muted">{card.ex}</p>}
                </div>
              )}
              {!shown && <div class="muted" style="margin-top:10px;font-size:13px">Tap to flip</div>}
            </div>
          </button>
          <div class="row" style="margin-top:10px">
            <button disabled={!shown} onClick={() => answer(false)}>Missed it</button>
            <button class="primary" disabled={!shown} onClick={() => answer(true)}>Knew it</button>
          </div>
        </div>
      )}
    </div>
  );
}
