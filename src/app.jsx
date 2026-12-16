import { useEffect, useState } from 'preact/hooks';
import { Newspaper, GraduationCap, Hammer, BookA, Landmark, Briefcase, Settings as Cog, Sun, Moon, Flame } from 'lucide-preact';
import { useHash } from './lib/util.js';
import { useStore, streak, setTheme, isDue } from './lib/store.js';
import { useContent } from './lib/content.js';
import { XpChip, Hero, Celebrate } from './components/Xp.jsx';
import { Strip } from './components/Strip.jsx';
import { SearchPalette, SearchButton } from './components/Search.jsx';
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
      const t = pref === 'auto' ? 'light' : pref;
      document.documentElement.dataset.theme = t;
      document.querySelector('meta[name=theme-color]')?.setAttribute('content', t === 'light' ? '#FBF7EF' : '#0F1A2E');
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
  const c = useContent();
  const [searching, setSearching] = useState(false);
  useEffect(() => {
    const k = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearching(true); }
      else if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) { e.preventDefault(); setSearching(true); }
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);
  const [section, ...rest] = hash.split('/').filter(Boolean);
  const dark = document.documentElement.dataset.theme !== 'light';
  const due = c.glossary.filter((t) => s.cards[t.id] && isDue(s.cards[t.id])).length;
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
        <div class="brand"><span class="logo" aria-hidden="true">F</span><span>Fin<b>Learn</b></span></div>
        <nav class="nav" aria-label="Main">{NAV.map(link)}</nav>
        <div class="grow" />
        <nav class="nav" aria-label="More">{EXTRA.map(link)}</nav>
      </aside>
      <div class="main">
        <div class="topbar">
          <b>{date}</b>
          <span title="Days in a row with activity" class="streakchip"><Flame size={14} aria-hidden="true" /> {streak(s.days)}</span>
          <XpChip />
          <a href="#/cards" style="color:inherit">{due} due</a>
          <span class="sp" />
          <button class="ghost sm search-btn" onClick={() => setSearching(true)} aria-label="Search (Ctrl+K)"><span class="muted">Search</span><kbd>Ctrl K</kbd></button>
          <span class="mobile-only"><SearchButton onOpen={() => setSearching(true)} /></span>
          <a href="#/portfolio" class="mobile-only" style="color:inherit" aria-label="Portfolio"><Briefcase size={15} /></a>
          <a href="#/settings" class="mobile-only" style="color:inherit" aria-label="Settings"><Cog size={15} /></a>
          <button class="ghost sm icon-btn" aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} onClick={() => setTheme(dark ? 'light' : 'dark')}>
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
        <Strip />
        <main class="page">{!section || section === 'today' ? <Hero /> : null}{view}</main>
        <Celebrate />
      </div>
      <nav class="tabbar" aria-label="Main">{NAV.map(link)}</nav>
      <SearchPalette open={searching} onClose={() => setSearching(false)} />
    </div>
  );
}
