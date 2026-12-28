(() => {
  const select = document.getElementById('graphify-work');
  const search = document.getElementById('graphify-search');
  const status = document.getElementById('graphify-status');
  const focus = document.getElementById('graphify-focus');
  const list = document.getElementById('graphify-list');
  if (!select || !search || !status || !focus || !list) return;
  const el = (tag, cls, value) => { const node = document.createElement(tag); if (cls) node.className = cls; if (value) node.textContent = value; return node; };
  const safe = url => typeof url === 'string' && /^\/leggi\/[a-z0-9-]+\/(?:#[a-z0-9-]+)?$/.test(url) ? url : null;
  const link = (label, url) => { const a = el('a', '', label); a.href = safe(url) || '/archivio/'; return a; };
  const fragment = evidence => evidence && safe(evidence.url) ? evidence.url : null;
  fetch('/cubo/graph.json').then(r => { if (!r.ok) throw Error('graph unavailable'); return r.json(); }).then(graph => {
    const works = graph.nodes.filter(n => n.type === 'article' && !n.subtype && safe(n.url));
    const byId = new Map(works.map(n => [n.id, n]));
    const topics = new Map(graph.nodes.filter(n => n.type === 'topic').map(n => [n.id, n.label]));
    const evidence = new Map(); const references = new Set();
    for (const e of graph.edges) {
      if (e.type === 'theme' && byId.has(e.source)) evidence.set(e.source + '|' + e.target, e.evidence);
      if (e.type === 'reference' && byId.has(e.source) && byId.has(e.target)) references.add(e.source + '|' + e.target);
    }
    const df = new Map();
    for (const w of works) for (const t of new Set(w.topics || [])) df.set(t, (df.get(t) || 0) + 1);
    const informative = t => (df.get(t) || 0) > 1 && (df.get(t) || 0) < works.length * .65;
    const weight = t => Math.log((works.length + 1) / ((df.get(t) || 0) + 1));
    function options(query) {
      const q = query.toLocaleLowerCase('it').trim(); const current = select.value;
      select.replaceChildren();
      for (const w of works.filter(w => !q || (w.label + ' ' + w.description).toLocaleLowerCase('it').includes(q)).sort((a,b) => (b.date || '').localeCompare(a.date || '') || a.label.localeCompare(b.label,'it'))) {
        const o = el('option', '', (w.kind === 'notizie' ? 'Notizie · ' : 'Cultura · ') + w.label); o.value = w.id; select.append(o);
      }
      if ([...select.options].some(o => o.value === current)) select.value = current;
      else if (select.options.length) select.selectedIndex = 0;
      render();
    }
    function quote(container, w, ev) {
      if (!ev || !ev.text) return;
      // The source extractor sometimes stores a 350-character window cut in
      // the middle of a word. Show omissions explicitly rather than implying
      // that a truncated window is a complete sentence.
      let passage = ev.text.trim().replace(/([.!?])(?=[A-ZÀ-Ý])/g, '$1 ');
      if (/^[a-zà-ÿ]/.test(passage) && passage.length > 250) {
        passage = '…' + passage.slice(passage.indexOf(' ') + 1);
      }
      if (passage.length > 280) {
        const end = passage.lastIndexOf(' ', 280);
        passage = passage.slice(0, end > 180 ? end : 280).trimEnd() + '…';
      } else if (!/[.!?…»]$/.test(passage)) passage += '…';
      const b = el('blockquote'); b.append(el('span', '', 'Estratto: «' + passage + '»'));
      const c = el('cite'); c.append(link('Nel testo: ' + w.label, fragment(ev) || w.url)); b.append(c); container.append(b);
    }
    function render() {
      const w = byId.get(select.value); focus.replaceChildren(); list.replaceChildren();
      if (!w) { status.textContent = 'Nessun articolo trovato. Prova una ricerca diversa.'; return; }
      focus.append(el('p','eyebrow',w.kind === 'notizie' ? 'Punto di partenza · Notizie' : 'Punto di partenza · Cultura'),el('h2','',w.label),el('p','',w.description || 'Apri il testo completo per seguire questo percorso.'),link('Leggi l’opera integrale ↗',w.url));
      const candidates = works.filter(other => other.id !== w.id).map(other => {
        const shared = (w.topics || []).filter(t => (other.topics || []).includes(t) && informative(t) && evidence.has(w.id+'|tema-'+t) && evidence.has(other.id+'|tema-'+t));
        const ref = references.has(w.id+'|'+other.id) || references.has(other.id+'|'+w.id);
        return {other,shared:shared.sort((a,b) => weight(b)-weight(a)),score:shared.reduce((s,t) => s+weight(t),0)+(ref?3:0)+(w.kind!==other.kind ? .35 : 0),ref};
      }).filter(c => c.shared.length).sort((a,b) => b.score-a.score || a.other.label.localeCompare(b.other.label,'it')).slice(0,6);
      status.textContent = candidates.length ? 'Sei percorsi al massimo, ordinati per temi meno comuni nel corpus. Scegli tu dove andare.' : 'Non ci sono collegamenti con prova testuale sufficiente per questa opera.';
      for (const {other,shared,ref} of candidates) {
        const t=shared[0], card=el('article','graphify-card');
        card.append(el('p','connection',(ref?'Rimando esplicito · ':'')+'Tema condiviso: '+(topics.get('tema-'+t)||t)),el('h3','',other.label));
        const reason=el('p','', 'Il tema compare in entrambi i testi. Questa affinità suggerisce una lettura successiva, non prova una relazione causale.');card.append(reason);
        quote(card,w,evidence.get(w.id+'|tema-'+t)); quote(card,other,evidence.get(other.id+'|tema-'+t));
        card.append(link('Apri l’articolo ↗',other.url));list.append(card);
      }
      const url=new URL(location.href);url.searchParams.set('opera',w.id);history.replaceState(null,'',url);
    }
    select.addEventListener('change',render); search.addEventListener('input',()=>options(search.value));
    options(''); const requested=new URLSearchParams(location.search).get('opera');
    if (byId.has(requested)) select.value=requested;
    else if (byId.has('puntata-38')) select.value='puntata-38';
    render();
  }).catch(() => { status.textContent='La mappa aggiornata non è disponibile ora. Puoi continuare dall’archivio o aprire la mappa storica qui sotto.'; });
})();
