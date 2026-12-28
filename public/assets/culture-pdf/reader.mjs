const messages = {
  en: ['Preparing your PDF…', 'Your PDF is ready.', 'Could not prepare the PDF. Please try again.'],
  fr: ['Préparation du PDF…', 'Votre PDF est prêt.', 'Le PDF n’a pas pu être préparé. Veuillez réessayer.'],
  es: ['Preparando el PDF…', 'El PDF está listo.', 'No se ha podido preparar el PDF. Inténtalo de nuevo.'],
  ru: ['Подготовка PDF…', 'PDF готов.', 'Не удалось подготовить PDF. Попробуйте ещё раз.'],
};

function textRuns(element, pageUrl) {
  const runs = [];
  function visit(node, bold = false, url = '') {
    if (node.nodeType === 3) {
      if (node.textContent) runs.push({ text: node.textContent.replace(/\s+/gu, ' '), bold, url });
      return;
    }
    const tag = node.localName;
    if (tag === 'br') {
      runs.push({ lineBreak: true });
      return;
    }
    if (tag === 'a') {
      const href = node.getAttribute('href');
      if (href) {
        const target = new URL(href, pageUrl);
        if (['https:', 'http:'].includes(target.protocol)) url = target.href;
      }
    }
    for (const child of node.childNodes) visit(child, bold || tag === 'strong' || tag === 'b', url);
  }
  visit(element);
  return runs;
}

export function extractArticle(document, pageUrl) {
  const article = document.querySelector('#article-body');
  const header = document.querySelector('header.reading-header');
  const title = header?.querySelector('h1')?.textContent.trim();
  if (!article || !title) throw new Error('Missing reading edition');
  const blocks = [];
  const keys = new Map(Array.from(document.querySelectorAll('details[data-figure-key]'),
    element => [element.getAttribute('data-figure-key'), element]));
  function visit(node) {
    if (node.nodeType === 3) {
      const text = node.textContent.trim();
      if (text) blocks.push({ type: 'p', runs: [{ text }] });
      return;
    }
    const tag = node.localName;
    if (['script', 'style', 'noscript'].includes(tag)) return;
    if (tag === 'figure' || tag === 'img') {
      const image = tag === 'figure' ? node.querySelector('img') : node;
      if (!image) throw new Error('Missing source figure');
      const src = image.getAttribute('src');
      if (!src) throw new Error('Missing source image');
      const imageUrl = new URL(src, pageUrl);
      if (imageUrl.origin !== new URL(pageUrl).origin) throw new Error('Unexpected image origin');
      const caption = tag === 'figure' ? node.querySelector('figcaption') : null;
      blocks.push({ type: 'figure', src: imageUrl.href, caption: caption ? textRuns(caption, pageUrl) : [] });
      const key = keys.get(src);
      if (key) {
        blocks.push({ type: 'h4', runs: textRuns(key.querySelector('summary'), pageUrl) });
        for (const term of key.querySelectorAll('dt')) {
          const equivalent = term.nextElementSibling;
          if (equivalent?.localName === 'dd') {
            blocks.push({ type: 'p', runs: [{ text: term.textContent + ' → ' + equivalent.textContent }] });
          }
        }
      }
      return;
    }
    if (['h1','h2','h3','h4','p','time','li','figcaption'].includes(tag)) {
      blocks.push({ type: tag, runs: textRuns(node,pageUrl) });
      return;
    }
    for (const child of node.childNodes) visit(child);
  }
  for (const node of article.childNodes) visit(node);
  return { lang: document.documentElement.lang, title, blocks };
}

const base = new URL('./', import.meta.url);
let libraryPromise;
async function fetchBytes(url) {
  const response = await fetch(url, { credentials: 'same-origin' });
  if (!response.ok) throw new Error('Resource unavailable');
  return new Uint8Array(await response.arrayBuffer());
}

function library() {
  if (!libraryPromise) {
    libraryPromise = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.src = new URL('jspdf.umd.min.js',base).href;
      script.onload = () => resolve(window.jspdf.jsPDF);
      script.onerror = () => { libraryPromise = undefined; script.remove(); reject(new Error('PDF renderer unavailable')); };
      document.head.appendChild(script);
    });
  }
  return libraryPromise;
}

function base64(bytes) {
  let raw = '';
  for (let i=0; i<bytes.length; i+=32768) raw += String.fromCharCode(...bytes.subarray(i,i+32768));
  return btoa(raw);
}

export async function renderEdition(edition, jsPDF, fonts, imageLoader) {
  const doc = new jsPDF({unit:'mm',format:'a4',compress:true,putOnlyUsedFonts:true,precision:4});
  doc.setProperties({title:edition.title,author:'Claudio Terzi',creator:'Terzo Sguardo'});
  doc.setLanguage(edition.lang);
  for (const style of ['normal','bold']) {
    const name = 'reading-'+style+'.ttf';
    doc.addFileToVFS(name,base64(fonts[style]));
    doc.addFont(name,'TSReading',style);
  }
  const margin=21, right=189, top=26, bottom=273, width=right-margin;
  const ink=[29,40,48], teal=[28,83,84], muted=[70,82,85];
  let y=top;
  const page=() => { doc.addPage(); y=top; };
  const ensure=space => { if (y+space>bottom && y>top+.01) page(); };
  let activeFont='';
  const font=(size,bold=false) => {
    const key=size+':'+bold;
    if (key!==activeFont) { doc.setFont('TSReading',bold?'bold':'normal'); doc.setFontSize(size); activeFont=key; }
  };
  const measured=new Map();
  function measure(text,size,bold) {
    const key=size+'|'+Number(bold)+'|'+text;
    if (!measured.has(key)) { font(size,bold); measured.set(key,doc.getTextWidth(text)); }
    return measured.get(key);
  }
  function wrap(runs,size,defaultBold=false) {
    const lines=[]; let line=[],used=0,space=false;
    const flush=() => { lines.push(line); line=[]; used=0; space=false; };
    const append=(value,w,bold,url) => {
      const previous=line.at(-1);
      if (previous && previous.bold===bold && previous.url===url) {
        previous.text+=value; previous.w+=w;
      } else line.push({text:value,w,bold,url});
      used+=w;
    };
    for (const run of runs) {
      if (run.lineBreak) { flush(); continue; }
      const bold=defaultBold || Boolean(run.bold),url=run.url || '';
      for (const word of run.text.split(/(\s+)/u)) {
        if (!word) continue;
        if (/^\s+$/u.test(word)) {space=Boolean(line.length);continue;}
        const wordWidth=measure(word,size,bold),gap=space?measure(' ',size,bold):0;
        if (used && used+gap+wordWidth>width) flush();
        if (space && used) append(' ',gap,bold,url);
        space=false;
        if (wordWidth<=width) {append(word,wordWidth,bold,url);continue;}
        for (const ch of word) {
          const w=measure(ch,size,bold);
          if (used && used+w>width) flush();
          append(ch,w,bold,url);
        }
      }
    }
    if (line.length) flush();
    return lines;
  }
  function draw(lines,size,lineHeight,color) {
    for (const line of lines) {
      ensure(lineHeight);
      let x=margin;
      for (const run of line) {
        font(size,run.bold); doc.setTextColor(...(run.url?teal:color));
        doc.text(run.text,x,y+size*.35278);
        if (run.url) doc.link(x,y,run.w,lineHeight,{url:run.url});
        x+=run.w;
      }
      y+=lineHeight;
    }
  }
  const title=wrap([{text:edition.title}],22,true);
  draw(title,22,10,teal); y+=4;
  for (const block of edition.blocks) {
    if (block.type==='figure') {
      const data=await imageLoader(block.src);
      const info=doc.getImageProperties(data);
      const ratio=Math.min(width/info.width,92/info.height);
      const w=info.width*ratio,h=info.height*ratio;
      const lines=wrap(block.caption,9);
      ensure(3+h+lines.length*4.4+5); y+=2;
      doc.addImage(data,info.fileType,margin+(width-w)/2,y,w,h,undefined,'FAST');
      y+=h+2; draw(lines,9,4.4,muted); y+=4;
      continue;
    }
    const heading=/^h[1-4]$/.test(block.type);
    const size=heading?(block.type==='h3'?13:15.5):11;
    const leading=heading?size*.49:5.45;
    const lines=wrap(block.runs,size,heading);
    if (!lines.length) continue;
    if (heading) { ensure(lines.length*leading+14); y+=3; }
    else if (lines.length>1) ensure(2*leading);
    draw(lines,size,leading,heading?teal:ink); y+=heading?2:3;
  }
  const pages=doc.getNumberOfPages();
  for (let n=1;n<=pages;n++) {
    doc.setPage(n);
    doc.setDrawColor(183,197,194);doc.setLineWidth(.22);doc.line(margin,19,right,19);
    font(9,true); doc.setTextColor(...teal); doc.text('TERZO SGUARDO',margin,15);
    font(8);doc.text(edition.lang.toUpperCase(),right,15,{align:'right'});
    doc.setTextColor(...muted);doc.text('Claudio Terzi',margin,285);
    doc.text(n+' / '+pages,right,285,{align:'right'});
  }
  return doc.output('arraybuffer');
}

async function download(button) {
  const lang=document.documentElement.lang;
  const strings=messages[lang];
  if (!strings) return;
  const status=document.getElementById('culture-pdf-status');
  if (button.disabled) return;
  button.disabled=true;status.textContent=strings[0];
  try {
    const [jsPDF,normal,bold]=await Promise.all([
      library(),fetchBytes(new URL('reading-regular.ttf',base)),fetchBytes(new URL('reading-bold.ttf',base)),
    ]);
    const content=await renderEdition(extractArticle(document,location.href),jsPDF,{normal,bold},fetchBytes);
    const url=URL.createObjectURL(new Blob([content],{type:'application/pdf'}));
    const anchor=document.createElement('a');
    anchor.href=url;anchor.download='Terzo-Sguardo-Cultura-'+button.dataset.episode+'-'+lang.toUpperCase()+'.pdf';
    document.body.appendChild(anchor);anchor.click();anchor.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    status.textContent=strings[1];
  } catch {
    status.textContent=strings[2];
  } finally {
    button.disabled=false;
  }
}
if (typeof document!=='undefined') {
  const keySection = document.querySelector('[data-culture-figure-keys]');
  if (keySection) {
    const figures = new Map(Array.from(document.querySelectorAll('#article-body figure img'),
      image => [image.getAttribute('src'), image.closest('figure')]));
    for (const key of keySection.querySelectorAll('details[data-figure-key]')) {
      const figure = figures.get(key.getAttribute('data-figure-key'));
      if (figure) figure.appendChild(key);
    }
    if (!keySection.querySelector('details')) keySection.remove();
  }
  const button=document.querySelector('button[data-culture-pdf]');
  if (button) button.addEventListener('click',()=>download(button));
}
