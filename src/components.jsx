import { marked } from 'marked';
import { TERM } from './content/glossary.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Lessons can come from an AI model: never let raw HTML or script links through.
marked.use({
  gfm: true,
  renderer: {
    html: ({ text }) => esc(text),
    link({ href, tokens }) {
      const ok = /^(https?:|#)/i.test(href || '');
      const inner = this.parser.parseInline(tokens);
      return ok ? `<a href="${esc(href)}" rel="noopener noreferrer">${inner}</a>` : inner;
    },
  },
});

/** Trusted, repo-authored markdown only. Never pass user text or fetched news here. */
export function Md({ text }) {
  const src = text.replace(/\[\[([a-z0-9-]+)\]\]/g, (m, id) => (TERM[id] ? `[${TERM[id].term}](#/glossary/${id})` : m));
  const html = marked.parse(src).replace(/<a href="#\/glossary/g, '<a class="term" href="#/glossary');
  return <div class="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}

export const Panel = ({ title, right, children, flush }) => (
  <section class="panel">
    {title && (
      <div class="ph">
        <span>{title}</span>
        {right}
      </div>
    )}
    <div class={flush ? '' : 'pb'}>{children}</div>
  </section>
);

export const Kpi = ({ label, value, tone }) => (
  <div class="kpi">
    <div class="l">{label}</div>
    <div class={'v ' + (tone || '')}>{value}</div>
  </div>
);

export const Field = ({ label, children }) => (
  <label class="field">
    <span>{label}</span>
    {children}
  </label>
);

export function NumInput({ label, value, onChange, step = 'any', suffix }) {
  return (
    <Field label={label + (suffix ? ` (${suffix})` : '')}>
      <input type="number" inputMode="decimal" step={step} value={value} onInput={(e) => onChange(e.currentTarget.value)} />
    </Field>
  );
}

export const Back = ({ to, children }) => (
  <a href={'#' + to} class="muted" style="display:inline-block;margin-bottom:10px;font-size:13px">← {children}</a>
);

export const PageHead = ({ title, sub, right }) => (
  <header class="row sp-between" style="align-items:flex-start">
    <div>
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
    {right}
  </header>
);
