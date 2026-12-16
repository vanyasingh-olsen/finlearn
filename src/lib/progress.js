import { LEVELS, levelState } from '../content/curriculum.js';

/** The single next thing to do, or null if everything is finished. */
export function nextStep(s) {
  for (const l of LEVELS) {
    const st = levelState(s, l);
    if (!st.unlocked) continue;
    const lesson = l.lessons.find((x) => !s.lessons[x.id]);
    if (lesson) return { label: lesson.title, sub: `${l.title} · lesson`, to: `/learn/${l.id}/lesson/${lesson.id}` };
    if (!st.buildOpen) return { label: `Quiz: ${l.title}`, sub: 'Pass at 70% to unlock the build', to: `/learn/${l.id}/quiz` };
    if (!st.built) return { label: `Build: ${l.title}`, sub: 'Guided build', to: `/build/${l.build}` };
  }
  return null;
}
