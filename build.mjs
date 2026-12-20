// node build.mjs <folder with the games>: copies the games listed in games.json here, ready for the web, and writes the front page.
import fs from 'node:fs'; import path from 'node:path';
const here = import.meta.dirname, from = process.argv[2]; if (!from) { console.error('usage: node build.mjs <folder with the games>'); process.exit(1); }
const games = JSON.parse(fs.readFileSync(path.join(here, 'games.json'), 'utf8')), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
fs.copyFileSync(path.join(from, 'three.min.js'), path.join(here, 'three.min.js'));
for (const g of games) {
  let html = fs.readFileSync(path.join(from, g.id, 'index.html'), 'utf8');
  const swap = (a, b) => { if (!html.includes(a)) throw new Error(`${g.id}: nothing to replace for ${a}`); html = html.replaceAll(a, b); };
  swap('history.back()', "location.href = '../'"); swap(' && history.length > 1', ''); swap('line.hidden = history.length <= 1', 'line.hidden = false');
  html = html.replace(/back to Game Vibes/g, 'back to all games'); html = html.replace(/terug te gaan naar Game Vibes/g, 'terug te gaan naar alle spellen');
  // Phones: the whole screen once touched, where the browser allows it.
  swap('</head>', `<link rel="icon" href="icon.svg"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta property="og:title" content="${esc(g.title)}"><meta property="og:description" content="${esc(g.line)}">\n<script>addEventListener('pointerup', e => { if (e.pointerType === 'touch' && !document.fullscreenElement) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); });</script>\n</head>`);
  if (!html.includes(`<title>${g.title}</title>`)) throw new Error(`${g.id}: its title is not ${g.title}`);
  for (const word of ['/home/', '/tmp/', '@gmail']) if (html.includes(word)) throw new Error(`${g.id} mentions ${word}`);
  fs.mkdirSync(path.join(here, g.id), { recursive: true }); fs.writeFileSync(path.join(here, g.id, 'index.html'), html); fs.copyFileSync(path.join(from, g.id, 'icon.svg'), path.join(here, g.id, 'icon.svg'));
  if (!fs.existsSync(path.join(here, g.id, 'shot.jpg'))) throw new Error(`${g.id}: shot.jpg is missing`);
}
fs.writeFileSync(path.join(here, 'index.html'), `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Cut-Out Arcade</title><meta name="description" content="Small strange games in paper worlds. Free, in your browser.">
<link rel="icon" href="${games[0].id}/icon.svg">
<style>
  :root { --night: #16202b; --paper: #f1e8d6; --ink: #10151c; --red: #d4573f; --dim: #a9b3b8; }
  * { box-sizing: border-box; } body { margin: 0; background: var(--night); color: var(--paper); font: 17px/1.5 Georgia, 'Noto Serif', serif; }
  header, main, footer { max-width: 1120px; margin: auto; padding: 0 24px; } header { padding-top: 52px; padding-bottom: 26px; }
  h1 { margin: 0; font-size: clamp(38px, 7vw, 68px); line-height: 1; letter-spacing: -.01em; } header p { margin: 14px 0 0; color: var(--dim); max-width: 34em; }
  main { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr)); gap: 30px 26px; }
  a.game { color: var(--ink); background: var(--paper); text-decoration: none; display: block; border: 3px solid var(--ink); box-shadow: 0 0 0 3px var(--paper), 7px 10px 0 3px rgb(0 0 0 / .45); transform-origin: 50% 100%; transition: transform .18s; outline: none; }
  a.game:hover, a.game:focus-visible { transform: translateY(-6px) rotate(-.6deg); box-shadow: 0 0 0 3px var(--red), 10px 16px 0 3px rgb(0 0 0 / .45); }
  .game img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; border-bottom: 3px solid var(--ink); } .game div { padding: 14px 18px 18px; } h2 { margin: 0 0 4px; font-size: 27px; line-height: 1.15; } .game p { margin: 0; }
  footer { color: var(--dim); font-size: 15px; padding-top: 44px; padding-bottom: 50px; } footer p { max-width: 46em; margin: 0 0 8px; }
  @media (prefers-reduced-motion: reduce) { a.game { transition: none; } }
</style></head><body>
<header><h1>The Cut-Out Arcade</h1><p>Small strange games in paper worlds. Pick one and play: nothing to install, nothing to pay.</p></header>
<main>
${games.map(g => `<a class="game" href="${g.id}/"><img src="${g.id}/shot.jpg" alt="" width="1280" height="800"><div><h2>${esc(g.title)}</h2><p>${esc(g.line)}</p></div></a>`).join('\n')}
</main>
<footer><p>Play with a keyboard and mouse, an Xbox or PlayStation controller, a Steam Deck, or your fingers. On a phone, turn it sideways. With a controller, press any button once to wake it.</p><p>Your progress is kept in your own browser.</p></footer>
<script>
// A controller can choose a game too.
const links = [...document.querySelectorAll('a.game')]; let was = true;
const tick = () => { requestAnimationFrame(tick); const p = [...(navigator.getGamepads?.() ?? [])].find(p => p?.connected); if (!p) return; const b = i => p.buttons[i]?.pressed, x = p.axes[0] ?? 0, y = p.axes[1] ?? 0, by = (b(15) || x > .6 || b(13) || y > .6) ? 1 : (b(14) || x < -.6 || b(12) || y < -.6) ? -1 : 0, now = by || b(0); if (now && !was) { const i = links.indexOf(document.activeElement); if (by) links[i < 0 ? 0 : (i + by + links.length) % links.length].focus({ focusVisible: true }); else if (i >= 0) location.href = links[i].href; } was = !!now; };
tick();
</script>
</body></html>
`);
console.log(`${games.length} game${games.length > 1 ? 's' : ''} ready`);
