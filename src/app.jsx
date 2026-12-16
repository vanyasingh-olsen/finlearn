import { useEffect } from 'preact/hooks';
import { Newspaper, GraduationCap, Hammer, BookA, Landmark, Briefcase, Settings as Cog, Sun, Moon, Flame } from 'lucide-preact';
import { useHash } from './lib/util.js';
import { useStore, streak, setTheme, isDue } from './lib/store.js';
import { GLOSSARY } from './content/glossary.js';
import { Today } from './views/Today.jsx';
import { Learn } from './views/Learn.jsx';
import { Build } from './views/Build.jsx';
import { Glossary } from './views/Glossary.jsx';
import { History } from './views/History.jsx';
import { Portfolio } from './views/Portfolio.jsx';
import { Cards } from './views/Cards.jsx';
import { Settings } from './views/Settings.jsx';

const NAV = [
  ['today', 'Today', Newspaper],
  ['learn', 'Learn', GraduationCap],
  ['build', 'Build', Hammer],
  ['glossary', 'Glossary', BookA],
  ['history', 'History', Landmark],
];
const EXTRA = [
  ['portfolio', 'Portfolio', Briefcase],
  ['settings', 'Settings', Cog],
];

function useTheme(pref) {
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      const t = pref === 'auto' ? (mq.matches ? 'light' : 'dark') : pref;
      document.documentElement.dataset.theme = t;
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'light' ? '#f4f0e6' : '#14110d');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [pref]);
}

export function App() {
  const hash = useHash();
  const s = useStore();
  useTheme(s.theme);
  const [section, ...rest] = hash.split('/').filter(Boolean);
  const dark = document.documentElement.dataset.theme !== 'light';
  const due = GLOSSARY.filter((t) => s.cards[t.id] && isDue(s.cards[t.id])).length;
  const date = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short' });

  let view;
  switch (section) {
    case 'learn': view = <Learn path={rest} />; break;
    case 'build': view = <Build path={rest} />; break;
    case 'glossary': view = <Glossary path={rest} />; break;
    case 'history': view = <History path={rest} />; break;
    case 'portfolio': view = <Portfolio path={rest} />; break;
    case 'cards': view = <Cards />; break;
    case 'settings': view = <Settings />; break;
    default: view = <Today />;
  }
  const cur = section || 'today';
  const link = ([id, label, Icon]) => (
    <a href={`#/${id}`} aria-current={cur === id ? 'page' : undefined}>
      <Icon size={18} aria-hidden="true" />
      <span>{label}</span>
    </a>
  );

  return (
    <div class="shell">
      <aside class="rail">
        <div class="brand">FIN<b>LEARN</b></div>
        <nav class="nav" aria-label="Main">{NAV.map(link)}</nav>
        <div class="grow" />
        <nav class="nav" aria-label="More">{EXTRA.map(link)}</nav>
      </aside>
      <div class="main">
        <div class="topbar">
          <b>{date}</b>
          <span title="Days in a row with activity"><Flame size={13} style="vertical-align:-2px" /> {streak(s.days)}d</span>
          <a href="#/cards" style="color:inherit">{due} due</a>
          <span class="sp" />
          <a href="#/portfolio" class="mobile-only" style="color:inherit" aria-label="Portfolio"><Briefcase size={15} /></a>
          <a href="#/settings" class="mobile-only" style="color:inherit" aria-label="Settings"><Cog size={15} /></a>
          <button class="ghost sm icon-btn" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => setTheme(dark ? 'light' : 'dark')}>
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
        <main class="page">{view}</main>
      </div>
      <nav class="tabbar" aria-label="Main">{NAV.map(link)}</nav>
    </div>
  );
}
