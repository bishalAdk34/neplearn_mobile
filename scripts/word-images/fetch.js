/**
 * Step 1 of the word-picture pipeline: download candidate illustrations from Pixabay and
 * build a local page where you pick one per word.
 *
 *   npm run images:fetch            # fetch words not fetched yet (or whose query changed)
 *   npm run images:fetch -- 70 341  # re-fetch only these word ids
 *   npm run images:fetch -- --review-only  # just rebuild review.html, no downloads
 *
 * Needs PIXABAY_KEY (free: https://pixabay.com/api/docs/) in the shell or .env. It is read
 * here only: never add it to app.config.js.
 *
 * Then open output/word-images/review.html, pick, click "Export picks", save the file as
 * scripts/word-images/picks.json and run `npm run images:fetch` again if you asked for any
 * new searches, or `npm run images:build` when done.
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const QUERIES = path.join(__dirname, 'queries.json');
const PICKS = path.join(__dirname, 'picks.json');
const OUT = path.join(ROOT, 'output/word-images');
const CAND = path.join(OUT, 'candidates');
const PER_WORD = 6;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const readJson = (p, def) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : def);

async function loadVocab() {
  // Run through tsx (see package.json) so Node can require the TypeScript data file.
  return require('../../src/data/vocabList').vocab;
}

async function search(key, q, type) {
  const url = `https://pixabay.com/api/?key=${key}&q=${encodeURIComponent(q)}&image_type=${type}` +
    `&safesearch=true&per_page=${PER_WORD * 2}&order=popular`;
  const res = await fetch(url);
  if (res.status === 429) {
    await sleep(60000);
    return search(key, q, type);
  }
  if (!res.ok) throw new Error(`Pixabay ${res.status}: ${await res.text()}`);
  return (await res.json()).hits || [];
}

async function fetchWord(key, id, query) {
  const dir = path.join(CAND, String(id));
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  // Flat illustrations first; fill up with general illustrations.
  let hits = await search(key, query, 'vector');
  await sleep(700);
  if (hits.length < PER_WORD) {
    const more = await search(key, query, 'illustration');
    await sleep(700);
    const seen = new Set(hits.map(h => h.id));
    hits = hits.concat(more.filter(h => !seen.has(h.id)));
  }
  const meta = { query, candidates: [] };
  for (const h of hits.slice(0, PER_WORD)) {
    // webformatURL links expire, so keep a local copy (up to 640px, enough for 384px output).
    const res = await fetch(h.webformatURL);
    if (!res.ok) continue;
    const ext = path.extname(new URL(h.webformatURL).pathname) || '.jpg';
    const file = `${meta.candidates.length}${ext}`;
    fs.writeFileSync(path.join(dir, file), Buffer.from(await res.arrayBuffer()));
    meta.candidates.push({ file, pixabayId: h.id, pageURL: h.pageURL, user: h.user, tags: h.tags });
  }
  fs.writeFileSync(path.join(dir, 'meta.json'), JSON.stringify(meta, null, 2));
  return meta.candidates.length;
}

function writeReview(vocab, queries, picks) {
  const rows = vocab.map(w => {
    const q = queries[w.id];
    const meta = readJson(path.join(CAND, String(w.id), 'meta.json'), null);
    const cands = q === 'none' || !meta ? [] : meta.candidates;
    return { id: w.id, english: w.english, nepali: w.nepali, category: w.category, query: q, cands };
  });
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Pick word pictures</title>
<style>
body{font-family:system-ui,sans-serif;background:#FBF9F4;color:#4A1942;margin:0;padding:16px 24px 80px}
h1{color:#800816;margin:0 0 4px} .hint{color:#6B7280;margin:0 0 16px}
.row{display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid #E5D5D0}
.word{width:190px;flex:none} .word b{font-size:20px;color:#800816;display:block} .word small{color:#6B7280}
label.c{cursor:pointer;border:3px solid transparent;border-radius:14px;background:#fff;padding:4px;display:inline-flex}
label.c img{width:110px;height:110px;object-fit:contain;border-radius:10px}
input[type=radio]{display:none} input:checked+label.c{border-color:#800816}
label.none{cursor:pointer;width:110px;height:110px;display:inline-flex;align-items:center;justify-content:center;border:3px dashed #E5D5D0;border-radius:14px;color:#6B7280}
input:checked+label.none{border-color:#800816;color:#800816;border-style:solid}
.re{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#6B7280} .re input{width:150px;padding:4px}
.skip{opacity:.55} #bar{position:fixed;bottom:0;left:0;right:0;background:#800816;color:#fff;padding:12px 24px;display:flex;gap:16px;align-items:center}
#bar button{background:#fff;color:#800816;border:0;border-radius:10px;padding:8px 16px;font-weight:700;cursor:pointer}
</style></head><body>
<h1>Pick a picture for each word</h1>
<p class="hint">Click a picture, or "No picture" (the app shows a styled Nepali text card instead). Type new search words to get fresh candidates on the next fetch. Choices are saved in this browser as you go.</p>
<div id="rows"></div>
<div id="bar"><span id="count"></span><button onclick="exportPicks()">Export picks</button><span>Save as scripts/word-images/picks.json</span></div>
<script>
const ROWS=${JSON.stringify(rows)};
const INITIAL=${JSON.stringify(picks)};
const KEY='neplearn-word-picks';
let picks=Object.assign({},INITIAL,JSON.parse(localStorage.getItem(KEY)||'{}'));
const save=()=>{localStorage.setItem(KEY,JSON.stringify(picks));count();};
function count(){const n=ROWS.filter(r=>r.query!=='none').length;const d=ROWS.filter(r=>r.query!=='none'&&picks[r.id]!==undefined).length;document.getElementById('count').textContent=d+' / '+n+' words decided';}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
document.getElementById('rows').innerHTML=ROWS.map(r=>{
  if(r.query==='none') return '<div class="row skip"><div class="word"><b>'+esc(r.nepali)+'</b>'+esc(r.english)+' <small>· no picture (set in queries.json)</small></div></div>';
  const p=picks[r.id];
  const cands=r.cands.map((c,i)=>'<input type="radio" name="w'+r.id+'" id="w'+r.id+'-'+i+'" value="'+i+'" '+(p===i?'checked':'')+'><label class="c" for="w'+r.id+'-'+i+'" title="'+esc(c.tags)+'"><img loading="lazy" src="candidates/'+r.id+'/'+c.file+'"></label>').join('');
  return '<div class="row"><div class="word"><b>'+esc(r.nepali)+'</b>'+esc(r.english)+'<br><small>search: '+esc(r.query)+'</small></div>'+cands+
   '<input type="radio" name="w'+r.id+'" id="w'+r.id+'-n" value="none" '+(p==='none'?'checked':'')+'><label class="none" for="w'+r.id+'-n">No picture</label>'+
   '<div class="re">Search again with:<input data-id="'+r.id+'" value="'+(p&&p.query?esc(p.query):'')+'" placeholder="e.g. '+esc(r.query)+' cartoon"></div></div>';
}).join('');
document.querySelectorAll('input[type=radio]').forEach(el=>el.addEventListener('change',()=>{const id=el.name.slice(1);picks[id]=el.value==='none'?'none':Number(el.value);save();}));
document.querySelectorAll('.re input').forEach(el=>el.addEventListener('change',()=>{const v=el.value.trim();if(v)picks[el.dataset.id]={query:v};else delete picks[el.dataset.id];save();}));
function exportPicks(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(picks,null,1)],{type:'application/json'}));a.download='picks.json';a.click();}
count();
</script></body></html>`;
  fs.writeFileSync(path.join(OUT, 'review.html'), html);
}

async function main() {
  const key = process.env.PIXABAY_KEY;
  const queries = readJson(QUERIES, {});
  const picks = readJson(PICKS, {});
  const vocab = await loadVocab();
  const argv = process.argv.slice(2);
  const reviewOnly = argv.includes('--review-only');
  const only = argv.map(Number).filter(Boolean);

  // "Search again" requests from the review page become the word's new query.
  let changed = false;
  for (const [id, p] of Object.entries(picks)) {
    if (p && typeof p === 'object' && p.query) {
      queries[id] = p.query;
      delete picks[id];
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(QUERIES, JSON.stringify(queries, null, 1) + '\n');
    fs.writeFileSync(PICKS, JSON.stringify(picks, null, 1) + '\n');
  }

  const todo = reviewOnly ? [] : vocab.filter(w => {
    const q = queries[w.id];
    if (!q || q === 'none') return false;
    if (only.length) return only.includes(w.id);
    const meta = readJson(path.join(CAND, String(w.id), 'meta.json'), null);
    return !meta || meta.query !== q;
  });

  if (todo.length && !key) {
    console.error('Set PIXABAY_KEY (shell or .env). Free key: https://pixabay.com/api/docs/');
    process.exit(1);
  }
  fs.mkdirSync(CAND, { recursive: true });
  console.log(`${todo.length} words to fetch`);
  for (const [i, w] of todo.entries()) {
    const n = await fetchWord(key, w.id, queries[w.id]);
    console.log(`  [${i + 1}/${todo.length}] ${w.id} ${w.english} → ${n} candidates (${queries[w.id]})`);
  }
  writeReview(vocab, queries, picks);
  console.log(`Open ${path.join(OUT, 'review.html')} in a browser to pick.`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
