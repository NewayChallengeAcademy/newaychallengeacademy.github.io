// The reading data is split by book. Load only the book a student is using.
// Classic script tags also work on local file URLs where fetch() is restricted.
(() => {
  'use strict';
  const atRoot = !!document.documentElement?.hasAttribute?.('data-school-root');
  window.newayAssetPrefix = atRoot ? '' : '../';
  const root = new URL('../', document.currentScript.src);
  // Remember a visit in this tab only. Every entry point loads this file.
  // File URLs often omit the referrer, even for links within the school.
  try {
    const key = 'neway.visit.' + root.pathname;
    window.newayFirstVisit = sessionStorage.getItem(key) !== '1';
    sessionStorage.setItem(key, '1');
  } catch { window.newayFirstVisit = false; }
  const tables = new Map();
  const waiting = new Map();

  function register(key, data) {
    tables.set(key, data);
  }

  function load(path) {
    const key = path.replace(/^\//, '').split('?')[0].replace(/\.json$/, '');
    if (!/^(?:orbit-index|read\/g(?:[1-9]|1[0-2])-[a-z0-9-]+|guides\/(?:lookup|catalog|g(?:[1-9]|1[0-2])))$/.test(key)) {
      return Promise.reject(new Error('Unknown reading material.'));
    }
    if (tables.has(key)) return Promise.resolve(tables.get(key));
    if (!waiting.has(key)) {
      const url = new URL('data/' + key + '.js', root);
      const task = new Promise((resolve, reject) => {
        const tag = document.createElement('script');
        tag.src = url.href;
        tag.onload = () => {
          tag.remove();
          if (tables.has(key)) resolve(tables.get(key));
          else reject(new Error('Reading material could not be opened.'));
        };
        tag.onerror = () => {
          tag.remove();
          reject(new Error('Keep the data folder next to index.html.'));
        };
        document.head.append(tag);
      }).finally(() => waiting.delete(key));
      waiting.set(key, task);
    }
    return waiting.get(key);
  }
  window.NewayReader = Object.freeze({register, load});

  // All URLs are fixed resource names. Never construct a path from student text.
  // The same loader reads the packaged copy under file://.
  window.newayStudyGuide = async (question, options, signal) => {
    if (signal?.aborted || !question || question.length > 200) return;
    let timer, interrupt;
    const stopped = new Promise(resolve => {
      interrupt = () => resolve(undefined);
      timer = setTimeout(interrupt, 3200);
      signal?.addEventListener("abort", interrupt, {once:true});
    });
    try {
      const lookup = load("guides/lookup").then(find => {
        if (!signal?.aborted) return find(question,options,signal);
      });
      return await Promise.race([lookup, stopped]);
    } catch { return undefined; }
    finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort",interrupt);
    }
  };

  // HTML escaping protects the surrounding markup, not a link's protocol.
  // Share one check across book cards, saved practice sets and source links.
  function externalURL(value) {
    if (typeof value !== 'string' || !/^https:\/\//i.test(value) ||
        /[\x00-\x1f\x7f\\]/.test(value)) return '';
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && url.hostname && !url.username && !url.password
        ? url.href : '';
    } catch { return ''; }
  }
  window.newayExternalURL = externalURL;

  // Convert the school's server routes to ordinary links in this offline edition.
  function route(href) {
    if (typeof href !== 'string') return 'library.html';
    if (/^(?:home|library|school|news|practice|source|study|tools)\.html(?:[?#]|$)/.test(href)) return href;
    if (href.startsWith('/study.html?')) return href.slice(1);
    if (!href.startsWith('/api/book?')) return externalURL(href) || 'library.html';
    const url = new URL(href, 'https://local.invalid');
    const id = url.searchParams.get('id');
    const index = url.searchParams.get('edition') === 'reference' ? 1 : 0;
    const target = externalURL(window.NewayBookLinks?.[id]?.[index]);
    return target ? target.split('#')[0] + url.hash : 'library.html';
  }
  window.localRoute = function(href) {
    const result = route(href);
    if (atRoot && /^(?:home|library|school|news|practice|source|study|tools)\.html(?:[?#]|$)/.test(result)) {
      return 'pages/' + result;
    }
    return result;
  };
})();
