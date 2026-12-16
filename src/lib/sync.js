import { createClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'preact/hooks';
import { getState, onSave, replace } from './store.js';
import { mergeState } from './fin.js';

const CFG_KEY = 'finlearn.supabase';
const envCfg = { url: import.meta.env.VITE_SUPABASE_URL, key: import.meta.env.VITE_SUPABASE_ANON_KEY };

export const getConfig = () => {
  if (envCfg.url && envCfg.key) return envCfg;
  try {
    return JSON.parse(localStorage.getItem(CFG_KEY) || 'null');
  } catch {
    return null;
  }
};
export function saveConfig(url, key) {
  localStorage.setItem(CFG_KEY, JSON.stringify({ url: url.trim(), key: key.trim() }));
  location.reload();
}

let client;
let user = null;
const subs = new Set();
const status = { state: 'off', msg: '' }; // off | signed-out | syncing | ok | error
const emit = () => subs.forEach((f) => f({ ...status, user }));
const set = (state, msg = '') => {
  status.state = state;
  status.msg = msg;
  emit();
};

export function useSync() {
  const [v, setV] = useState({ ...status, user });
  useEffect(() => (subs.add(setV), setV({ ...status, user }), () => subs.delete(setV)), []);
  return v;
}

async function pullMergePush() {
  set('syncing');
  const { data, error } = await client.from('user_state').select('data').eq('user_id', user.id).maybeSingle();
  if (error) return set('error', error.message);
  const local = getState();
  const merged = data?.data ? mergeState(local, data.data) : local;
  replace(merged);
  await push();
}

async function push() {
  if (!client || !user) return;
  const { error } = await client
    .from('user_state')
    .upsert({ user_id: user.id, data: getState(), updated_at: new Date().toISOString() });
  if (error) set('error', error.message);
  else set('ok', new Date().toLocaleTimeString());
}

export function initSync() {
  const cfg = getConfig();
  if (!cfg?.url || !cfg?.key) return;
  client = createClient(cfg.url, cfg.key, { auth: { persistSession: true, detectSessionInUrl: true } });
  set('signed-out');
  client.auth.onAuthStateChange((_e, session) => {
    user = session?.user ?? null;
    if (user) pullMergePush();
    else set('signed-out');
  });
  let t;
  onSave(() => {
    clearTimeout(t);
    t = setTimeout(push, 2000);
  });
}

export async function signIn(email) {
  const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: location.href.split('#')[0] } });
  return error?.message;
}
export const signOut = () => client?.auth.signOut();
export const syncNow = () => pullMergePush();
