import { useState } from 'preact/hooks';
import { PageHead, Panel, Field } from '../components.jsx';
import { useSync, getConfig, saveConfig, signIn, signOut, syncNow } from '../lib/sync.js';
import { useStore, replace, getState } from '../lib/store.js';

export function Settings() {
  const sync = useSync();
  const s = useStore();
  const cfg = getConfig();
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [url, setUrl] = useState(cfg?.url || '');
  const [key, setKey] = useState(cfg?.key || '');

  const exportData = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(getState(), null, 2)], { type: 'application/json' }));
    a.download = 'finlearn-backup.json';
    a.click();
  };
  const importData = (e) => {
    const f = e.currentTarget.files[0];
    if (!f) return;
    f.text().then((t) => {
      try {
        replace(JSON.parse(t));
        setMsg('Backup restored.');
      } catch {
        setMsg('That file is not a valid backup.');
      }
    });
  };

  return (
    <div class="stack">
      <PageHead title="Settings" sub="Sync, backup and daily news set-up." />
      <Panel title="Sync between phone and laptop">
        {!cfg && (
          <div class="stack">
            <p class="muted">Not connected. Create a free Supabase project, run <span class="mono">supabase/schema.sql</span> in its SQL editor, then paste the project URL and the anon public key. The key is meant to be public; your data is protected by row-level security.</p>
            <Field label="Supabase project URL"><input value={url} onInput={(e) => setUrl(e.currentTarget.value)} placeholder="https://xxxx.supabase.co" /></Field>
            <Field label="Anon public key"><input value={key} onInput={(e) => setKey(e.currentTarget.value)} /></Field>
            <button class="primary" disabled={!url || !key} onClick={() => saveConfig(url, key)}>Save and reload</button>
          </div>
        )}
        {cfg && !sync.user && (
          <div class="stack">
            <Field label="Email for a sign-in link"><input type="email" autoComplete="email" value={email} onInput={(e) => setEmail(e.currentTarget.value)} /></Field>
            <button class="primary" disabled={!email} onClick={async () => setMsg((await signIn(email)) || 'Link sent. Open it on this device.')}>Send sign-in link</button>
          </div>
        )}
        {cfg && sync.user && (
          <div class="stack">
            <p>Signed in. Status: <b class={sync.state === 'error' ? 'down' : 'up'}>{sync.state}</b> {sync.msg}</p>
            <div class="row"><button onClick={syncNow}>Sync now</button><button onClick={signOut}>Sign out</button></div>
          </div>
        )}
        {msg && <p role="status" class="muted" style="margin-top:10px">{msg}</p>}
      </Panel>

      <Panel title="Backup">
        <div class="row">
          <button onClick={exportData}>Download backup</button>
          <label class="btn" style="margin:0;color:var(--text)">Restore backup<input type="file" accept="application/json" class="sr" onChange={importData} /></label>
        </div>
        <p class="muted" style="margin:10px 0 0;font-size:13px">Progress is stored on this device first. Without sync, a backup is your only copy.</p>
      </Panel>

      <Panel title="Daily news">
        <p class="muted">A scheduled GitHub job refreshes <span class="mono">news.json</span> each morning. It works with no key (headlines only). Add a free Gemini key as the repository secret <span class="mono">GEMINI_API_KEY</span> to add impact notes. See README.</p>
      </Panel>

      <Panel title="About your data">
        <p class="muted" style="margin:0">{Object.keys(s.lessons).length} lessons done, {s.portfolio.length} portfolio pieces, {Object.keys(s.cards).length} flashcards started.</p>
      </Panel>
    </div>
  );
}
