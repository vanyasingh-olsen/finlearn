import { render } from 'preact';
import '@fontsource-variable/inter';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';
import './theme.css';
import { App } from './app.jsx';
import { initSync } from './lib/sync.js';

initSync();
render(<App />, document.getElementById('app'));
