const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const USERS = [{ id: 'alice', name: 'Alice' }, { id: 'bob', name: 'Bob' }, { id: 'carol', name: 'Carol' }];
const ALLOWED = new Set('b strong i em u h1 h2 p div ul ol li br'.split(' '));

// Allowlist sanitiser: keeps known tags, drops every attribute, escapes stray brackets.
const clean = html => String(html).replace(/<(\/?)([a-z][a-z0-9]*)[^<>]*>|[<>]/gi,
  (m, slash, tag) => tag ? (ALLOWED.has(tag.toLowerCase()) ? `<${slash}${tag.toLowerCase()}>` : '') : (m === '<' ? '&lt;' : '&gt;'));

function textToHtml(text, markdown) {
  let out = '', list = '';
  const close = () => { if (list) out += `</${list}>`; list = ''; };
  for (const raw of text.split(/\r?\n/)) {
    let line = raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    if (!markdown) { out += `<p>${line || '<br>'}</p>`; continue; }
    line = line.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
    let m;
    if ((m = line.match(/^\s*([-*]|\d+\.)\s+(.*)/))) {
      const type = /\d/.test(m[1]) ? 'ol' : 'ul';
      if (list !== type) { close(); out += `<${type}>`; list = type; }
      out += `<li>${m[2]}</li>`; continue;
    }
    close();
    if ((m = line.match(/^(#{1,6})\s+(.*)/))) { const h = m[1].length === 1 ? 'h1' : 'h2'; out += `<${h}>${m[2]}</${h}>`; }
    else if (line) out += `<p>${line}</p>`;
  }
  close(); return out;
}

async function makeStore() {
  if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    const db = new Pool({ connectionString: process.env.DATABASE_URL });
    await db.query('CREATE TABLE IF NOT EXISTS state (id int PRIMARY KEY, data jsonb NOT NULL)');
    return {
      load: async () => (await db.query('SELECT data FROM state WHERE id=1')).rows[0]?.data,
      save: s => db.query('INSERT INTO state VALUES (1,$1) ON CONFLICT (id) DO UPDATE SET data=$1', [JSON.stringify(s)])
    };
  }
  const file = process.env.DATA_FILE || path.join(__dirname, 'data.json');
  return {
    load: async () => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : undefined,
    save: async s => { fs.writeFileSync(file + '.tmp', JSON.stringify(s)); fs.renameSync(file + '.tmp', file); }
  };
}

const fail = (status, message) => Object.assign(new Error(message), { status });
const title = t => { const v = String(t ?? '').trim(); if (!v || v.length > 120) throw fail(400, 'Title must be 1 to 120 characters'); return v; };

async function createApp(store) {
  const state = (await store.load()) || { docs: [] };
  let queue = Promise.resolve();
  const persist = () => { const p = queue.then(() => store.save(state)); queue = p.catch(() => {}); return p; };

  async function api(req, url, body) {
    if (url === '/api/users') return USERS;
    const me = req.headers['x-user-id'];
    if (!USERS.some(u => u.id === me)) throw fail(401, 'Unknown user');
    const canSee = d => d.owner === me || d.sharedWith.includes(me);
    const summary = ({ content, ...d }) => d;
    const add = async (name, content) => {
      const doc = { id: crypto.randomUUID(), title: title(name), content, owner: me, sharedWith: [], version: 1, updatedAt: Date.now() };
      state.docs.push(doc); await persist(); return doc;
    };
    if (url === '/api/docs' && req.method === 'GET') return {
      owned: state.docs.filter(d => d.owner === me).map(summary),
      shared: state.docs.filter(d => d.sharedWith.includes(me)).map(summary)
    };
    if (url === '/api/docs' && req.method === 'POST') return add(body.title || 'Untitled document', '');
    if (url === '/api/import' && req.method === 'POST') {
      const m = String(body.filename || '').match(/^(.*)\.(txt|md)$/i);
      if (!m) throw fail(400, 'Only .txt and .md files are supported');
      if (typeof body.text !== 'string' || body.text.length > 200000) throw fail(400, 'File is missing or larger than 200,000 characters');
      return add(m[1].slice(0, 120) || 'Imported document', textToHtml(body.text, m[2].toLowerCase() === 'md'));
    }
    const [, id, share] = url.match(/^\/api\/docs\/([\w-]+)(\/share)?$/) || [];
    const doc = state.docs.find(d => d.id === id);
    if (!doc || !canSee(doc)) throw fail(404, 'Document not found');
    if (share && req.method === 'POST') {
      if (doc.owner !== me) throw fail(403, 'Only the owner can share');
      if (body.userId === me || !USERS.some(u => u.id === body.userId)) throw fail(400, 'Choose another user');
      if (!doc.sharedWith.includes(body.userId)) doc.sharedWith.push(body.userId);
      await persist(); return summary(doc);
    }
    if (!share && req.method === 'GET') return doc;
    if (!share && req.method === 'PUT') {
      if (body.version !== doc.version) throw fail(409, 'Someone else saved first. Copy your changes, then reopen.');
      if (body.title !== undefined && body.title !== doc.title && doc.owner !== me) throw fail(403, 'Only the owner can rename');
      const next = { title: body.title === undefined ? doc.title : title(body.title),
        content: body.content === undefined ? doc.content : clean(body.content) };
      Object.assign(doc, next, { version: doc.version + 1, updatedAt: Date.now() });
      await persist(); return doc;
    }
    throw fail(404, 'Not found');
  }

  return http.createServer(async (req, res) => {
    const send = (status, data, type = 'application/json') => {
      res.writeHead(status, { 'content-type': type });
      res.end(type === 'application/json' ? JSON.stringify(data) : data);
    };
    try {
      const url = req.url.split('?')[0];
      if (url === '/') return send(200, fs.readFileSync(path.join(__dirname, 'public/index.html')), 'text/html; charset=utf-8');
      let raw = '';
      req.setEncoding('utf8');
      for await (const chunk of req) { raw += chunk; if (raw.length > 1e6) throw fail(413, 'Request is too large'); }
      let body = {};
      try { if (raw) body = JSON.parse(raw) || {}; } catch { throw fail(400, 'Invalid JSON'); }
      send(200, await api(req, url, body));
    } catch (e) {
      if (!e.status) console.error(e);
      send(e.status || 500, { error: e.status ? e.message : 'Server error' });
    }
  });
}

module.exports = { createApp, makeStore, clean, textToHtml };
if (require.main === module) makeStore().then(createApp).then(s => s.listen(process.env.PORT || 3000, () => console.log('Ajaia Docs running')));
