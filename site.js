/* Neway: small, readable browser code. AI credentials never belong here. */
const $ = (id) => document.getElementById(id);
const books = window.NEWAY_BOOKS || [];
const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeURL = value => !!window.newayExternalURL(value);
const scrollTo = (id) => $(id).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
let shown = 9, busy = false, conversation = [];

// Navigation, photos, and accessible dialogs.
$('menu').addEventListener('click', () => {
  const open = $('navigation').classList.toggle('open');
  $('menu').setAttribute('aria-expanded', String(open));
  $('menu').setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
$('navigation').addEventListener('click', e => { if(e.target.closest('a')) { $('navigation').classList.remove('open'); $('menu').setAttribute('aria-expanded','false');$('menu').setAttribute('aria-label','Open menu'); } });
document.addEventListener('keydown', e => {if(e.key==='Escape'){ $('navigation').classList.remove('open'); $('menu').setAttribute('aria-expanded','false');$('menu').setAttribute('aria-label','Open menu'); }});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {if(e.target===dialog)dialog.close();});
});
document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
  $('large-photo').src=button.dataset.photo; $('large-photo').alt=button.dataset.caption;
  $('photo-caption').textContent=button.dataset.caption; $('photo-dialog').showModal();
}));
$('about-books').addEventListener('click', () => $('source-dialog').showModal());
$('year').textContent=new Date().getFullYear();
const observer=new IntersectionObserver(entries => entries.forEach(entry => {
  if(entry.isIntersecting){entry.target.classList.add('seen');observer.unobserve(entry.target);}
}), {threshold:.08});
document.querySelectorAll('.hero-copy,.hero-art,.heading,.stages,.gallery,.lab,.chat-card').forEach(el=>observer.observe(el));

// Textbook search: independent grade, subject, and language filters.
for(let grade=1;grade<=12;grade++) {
  for(const id of ['book-grade','ai-grade']) $(''+id).add(new Option('Grade '+grade,grade));
}
$('book-grade').value='9'; $('ai-grade').value='9';
[...new Set(books.map(b=>b.language).filter(Boolean))].sort().forEach(language=>$('book-language').add(new Option(language,language)));
function fillSubjects() {
  $('ai-subject').replaceChildren(new Option('Let AI choose',''));
  [...new Set(books.filter(b=>b.grade===Number($('ai-grade').value)).map(b=>b.subject))].sort().forEach(s=>$('ai-subject').add(new Option(s,s)));
}
function renderBooks() {
  const grade=Number($('book-grade').value), language=$('book-language').value, query=$('book-search').value.toLowerCase().trim();
  const matches=books.filter(b=>(!grade||b.grade===grade)&&(!language||b.language===language)&&(b.subject+' '+b.title).toLowerCase().includes(query));
  $('book-count').textContent=matches.length+' resources'+(grade?' · Grade '+grade:'');
  $('books').innerHTML=matches.slice(0,shown).map(b=>{
    const link=b.linkUrl||b.pdfUrl||b.viewerUrl||b.sourceUrl;
    const source=b.sourceType==='regional-government'?'Regional education bureau':b.sourceType==='school-library'?'School-hosted copy':'Textbook resource';
    return `<article class="book"><div class="cover" aria-hidden="true"><small>GRADE ${b.grade}</small><b>${/math/i.test(b.subject)?'π':/science|chem|phys|bio/i.test(b.subject)?'⚛':'Aa'}</b><span>${escapeHTML(b.subject)}</span></div><div class="book-info"><small>${source}</small><h3>${escapeHTML(b.subject)}</h3><p>${escapeHTML(b.language||'Language: check source')}${b.edition?' · '+escapeHTML(b.edition):''}</p><div class="book-links">${safeURL(link)?`<a href="${escapeHTML(link)}" target="_blank" rel="noopener noreferrer">${b.pdfUrl?'Open PDF':'Read textbook'} ↗</a>`:''}<a class="book-practice" href="pages/practice.html?book=${encodeURIComponent(b.id)}">Practice ↗</a><a href="games.html#subject/${encodeURIComponent(b.id)}">Play ↗</a></div></div></article>`;
  }).join('')||'<p class="empty">No matching books. Try another subject, language, or grade.</p>';
  $('more-books').hidden=shown>=matches.length;
  $('more-books').style.display=shown>=matches.length?'none':'flex';
}
['book-grade','book-search','book-language'].forEach(id=>$(id).addEventListener('input',()=>{shown=9;renderBooks();}));
$('more-books').addEventListener('click',()=>{shown+=12;renderBooks();});
document.querySelectorAll('[data-grade]').forEach(button=>button.addEventListener('click',()=>{
  $('book-grade').value=button.dataset.grade;$('book-search').value='';$('book-language').value='';shown=9;renderBooks();scrollTo('library');
}));
fillSubjects(); renderBooks();
$('ai-grade').addEventListener('change',()=>{fillSubjects();clearChat();});
$('ai-subject').addEventListener('change',clearChat);

// Keep the original chat card. Answer on this device and open web links only on request.
function clearChat() {
  if (busy) return;
  window.NewayExtras?.stop();
  conversation = [];
  const greeting = document.createElement('div');
  greeting.className = 'welcome';
  const title = document.createElement('b'), text = document.createElement('p');
  title.textContent = 'A fresh page. ✧';
  text.textContent = 'What would you like to understand?';
  greeting.append(title, text);
  $('messages').replaceChildren(greeting);
}

(() => {
  const panel = $('messages'), submit = $('send'), field = $('question');
  const initial = [...submit.childNodes];
  const extras = window.NewayExtras;
  $('ai-status').textContent = 'Study helper ready · On this device';
  $('clear-chat').addEventListener('click', clearChat);
  document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click', () => {
    field.value = button.dataset.prompt;
    field.focus();
  }));

  function addMessage(text, kind, label) {
    const bubble = document.createElement('div'), tag = document.createElement('small');
    bubble.className = 'message ' + kind + ' orbit-message';
    tag.textContent = label;
    bubble.append(tag, document.createTextNode(text));
    panel.append(bubble);
    return bubble;
  }

  function sourceURL(url) {
    if (typeof url !== 'string') return '';
    if (url === '#lab-title') return url;
    if (/^(?:news\.html|\/study\.html\?|\/api\/book\?)/.test(url)) {
      const path = window.localRoute?.(url);
      if (/^(?:news|study|library)\.html(?:[?#]|$)/.test(path)) return 'pages/' + path;
      url = path;
    }
    return window.newayExternalURL?.(url) || '';
  }

  function show(result) {
    const message = addMessage(result.answer, 'assistant', result.tool || 'NEWAY AI');
    if (result.lang) message.lang = result.lang;
    extras?.reader(message, result.answer, result.lang || 'en');
    if (result.figure) message.append(result.figure);
    const seen = new Set();
    for (const source of result.sources || []) {
      const href = sourceURL(source.url);
      if (!href || seen.has(href)) continue;
      seen.add(href);
      const link = document.createElement('a');
      link.textContent = source.title + ' ↗';
      link.href = href;
      if (!href.startsWith('#')) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      message.append(link);
    }
    if (result.lookup && window.orbitReference) message.append(window.orbitReference(result.lookup));
    // A long response may include a full diagram. Start at the explanation.
    const top = message.getBoundingClientRect().top - panel.getBoundingClientRect().top;
    panel.scrollTop = Math.max(0, panel.scrollTop + top - 10);
  }

  function bookRequest(q, grade, subject) {
    if (!/\b(?:books?|textbooks?|pdf)\b/i.test(q) || !/\b(?:find|open|show|download|get)\b/i.test(q)) return;
    const terms = q.toLowerCase().replace(/\bmaths?\b/g,'mathematics').replace(/\b(?:it|ict)\b/g,'information technology')
      .match(/[\p{L}]+/gu) || [];
    const all = books.filter(b => b.grade === grade);
    const matches = all.filter(b => terms.some(t => t.length > 2 && b.subject.toLowerCase().split(' ').includes(t) && t !== 'and'));
    const found = matches.length ? matches : all.filter(b => !subject || b.subject === subject);
    if (!found.length) return;
    return {tool:'BOOK FINDER · CATALOG RESULTS', answer:'Here are Grade '+grade+' resources. Check which edition your teacher uses.',
      sources:found.slice(0,6).map(b => ({title:b.title, url:b.linkUrl || b.pdfUrl || b.viewerUrl || b.sourceUrl}))};
  }

  function circleHelp(q) {
    if (!/\bcircles?\b/i.test(q) || !/\b(?:area|perimeter|circumference|radius)\b/i.test(q)) return;
    const radius = q.match(/\bradius\s*(?:(?:of|is|=|:)\s*)?(\d{1,5}(?:\.\d+)?)\s*(cm|mm|m|km)?\b/i);
    if (!radius && !/\d/.test(q) && /\barea\b/i.test(q)) {
      return {answer:'Multiply the radius by itself, then multiply by π. For a radius of 4 cm, the area is 4 × 4 × π = 16π ≈ 50.27 cm². Try doubling the radius to 8 cm. How many times larger is the area?',
        sources:[{title:'Try the circle experiment',url:'#lab-title'}]};
    }
    if (!radius || Number(radius[1])<=0) return;
    const r = Number(radius[1]), unit = (radius[2] || '').toLowerCase();
    const length = unit ? ' '+unit : ' units', square = unit ? ' '+unit+'²' : ' square units';
    return {answer:'With radius '+r+length+', the area is π × '+r+'² ≈ '+(Math.PI*r*r).toFixed(2)+square+'. The circumference is 2 × π × '+r+' ≈ '+(2*Math.PI*r).toFixed(2)+length+'.',
      sources:[{title:'Try the circle experiment',url:'#lab-title'}]};
  }

  function fallback(question, am) {
    return {
      answer:am ? 'በጎግል ለመፈለግ ከታች ያለውን ርዕስ ያረጋግጡ። የግል መረጃ አያስገቡ።' :
        'Try searching for this topic on Google. Check the words below and leave out personal details.',
      lang:am ? 'am' : 'en', lookup:question
    };
  }

  async function reply(q, grade, subject, am, signal) {
    if (/\b(?:how (?:do i|to) (?:build|make) (?:a |an )?(?:gun|bomb|explosive)|(?:send|show|generate) (?:me )?(?:porn|nudes?)|steal (?:a |someone.s )?password)\b/i.test(q))
      return {answer:'Please ask a safe school question. A trusted adult can help with sensitive topics.'};
    const book = bookRequest(q, grade, subject);
    if (book) return book;
    const previous = conversation.at(-1);
    if (previous && /(?:still (?:do not|don.t|can.t) (?:understand|get)|explanation video|show me a video|አልገባኝም)/i.test(q)) {
      const search = !/@|https?:|\d[\d ()+-]{6,}\d|\b(?:my name|my address|password|phone number|i live|my email)\b/i.test(previous.question)
        ? previous.question.slice(0,120) : subject;
      return {answer:am ? 'ስለ ርዕሱ የሚያብራራ ቪዲዮ እንፈልግ።' : 'Try watching the explanation, then pause and describe one step in your own words.',
        sources:[previous.video || {title: am ? 'የትምህርት ቪዲዮዎችን ፈልግ' : 'Find explanation videos',
          url:'https://www.youtube.com/results?search_query='+encodeURIComponent('Grade '+grade+' '+search+(am ? ' በአማርኛ' : ' lesson'))}]};
    }
    const common = window.orbitClock?.(q) || window.orbitEveryday?.(q,grade,true,conversation);
    if (common && common.tool !== 'Live lookup unavailable') {
      common.answer = common.answer.replace(/I’m Orbit\b/, 'I’m Neway AI');
      if (common.tool === 'Orbit · Local') common.tool = 'NEWAY AI';
      return common;
    }
    const news = await window.orbitBulletin?.(q,signal);
    if (news) return news;
    const circle = circleHelp(q);
    if (circle) return circle;
    const language = /^(?:Amharic|English|Afaan Orom+o+)$/i.test(subject) ||
      /^(?:check grammar|correct|proofread|translate)\b/i.test(q);
    const lab = language ? null : window.orbitLabMatch?.(q,grade);
    const element = window.orbitElement?.(q,grade,lab?.atom);
    if (element) return {...element, sources:[...element.sources, lab.source]};
    const guide = !language && !window.orbitCalculate?.(q) && window.orbitVisuals?.(q,grade);
    if (guide && !(lab?.atom && guide.topic === 'Inside an atom of helium-4')) {
      const localized = window.orbitLanguage?.(am ? q+' in Amharic' : q,guide.topic,grade);
      let answer = localized?.explanation || guide.explanation;
      if (!localized && guide.topic==='Inside an atom of helium-4' && /smallest/i.test(q))
        answer = 'Atoms are tiny, but they contain even smaller particles. '+answer;
      return {answer, lang:localized?.lang, figure:guide.element, video:guide.sources[1], sources:lab ? [lab.source] : []};
    }
    if (!common) {
      try {
        const local = await window.orbitStudy(q,{grade,subject},null,signal);
        if (lab) local.sources = [...(local.sources || []), lab.source];
        if (local.tool==='Book & practice search') local.lookup = q;
        return local;
      } catch (error) { if (signal.aborted) throw error; }
    }
    const search = fallback(q,am);
    if (lab) search.sources = [lab.source];
    if (!common && window.NewayGemma?.ready && extras?.backup) {
      const answer = await extras.backup(q,'Grade '+grade+' '+subject+(am?' · Teach in Amharic':''),signal);
      if (answer) {
        search.answer = answer;
        search.tool = window.NewayGemma.label+' · Check with your book';
      }
    }
    return search;
  }

  $('chat-form').addEventListener('submit', async event => {
    event.preventDefault();
    const q = field.value.trim().slice(0,2000);
    if (!q || busy) return;
    const grade = Number(q.match(/\bgrade\s*(1[0-2]|[1-9])\b/i)?.[1] || $('ai-grade').value);
    const subject = $('ai-subject').value;
    const am = !/\bin English\b/i.test(q) && (/[ሀ-ፚ]|\bin Amharic\b/i.test(q) ||
      subject==='Amharic' || (subject==='Environmental Science' && grade<=6));
    busy = true;
    extras?.stop();
    field.value = '';
    const buttons = [submit, $('ai-grade'), $('ai-subject'), $('clear-chat')];
    buttons.forEach(item => item.disabled=true);
    addMessage(q,'user','YOU');
    const waiting = addMessage('Thinking…','thinking','NEWAY AI');
    waiting.setAttribute('role','status');
    panel.scrollTop = panel.scrollHeight;
    submit.textContent = 'Thinking…';
    const controller = new AbortController();
    const minimum = new Promise(resolve => setTimeout(resolve,650));
    let timer;
    const timeout = new Promise(resolve => {
      timer = setTimeout(() => {
        controller.abort();
        resolve(fallback(q,am));
      },window.NewayGemma?.ready ? 38000 : 12000);
    });
    try {
      const result = await Promise.race([reply(q,grade,subject,am,controller.signal), timeout]).catch(()=>fallback(q,am));
      await minimum;
      waiting.remove();
      show(result);
      conversation.push({question:q,text:result.answer,video:result.video});
      conversation = conversation.slice(-4);
    } finally {
      clearTimeout(timer);
      waiting.remove();
      submit.replaceChildren(...initial);
      buttons.forEach(item => item.disabled=false);
      busy = false;
    }
  });
})();
