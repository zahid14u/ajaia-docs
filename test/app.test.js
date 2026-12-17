const test = require('node:test'), assert = require('node:assert');
const { createApp, clean } = require('../server');

test('sharing, access control, sanitising, conflicts and import', async () => {
  let saved;
  const server = await createApp({ load: async () => saved, save: async s => { saved = structuredClone(s); } });
  await new Promise(r => server.listen(0, r));
  const call = async (user, url, method = 'GET', body) => {
    const r = await fetch(`http://localhost:${server.address().port}${url}`, { method, headers: { 'x-user-id': user }, body: body && JSON.stringify(body) });
    return { status: r.status, data: await r.json() };
  };
  try {
    const { data: doc } = await call('alice', '/api/docs', 'POST', { title: 'Plan' });
    const url = `/api/docs/${doc.id}`;
    assert.equal((await call('bob', url)).status, 404);
    await call('alice', url + '/share', 'POST', { userId: 'bob' });
    assert.equal((await call('bob', url)).status, 200);
    assert.equal((await call('bob', url + '/share', 'POST', { userId: 'carol' })).status, 403);
    const put = await call('bob', url, 'PUT', { version: 1, content: '<b onclick="x()">hi</b><img src=x onerror=y()>' });
    assert.equal(put.data.content, '<b>hi</b>');
    assert.equal((await call('alice', url, 'PUT', { version: 1, content: 'old' })).status, 409);
    assert.equal(saved.docs[0].content, '<b>hi</b>');
    const imp = await call('alice', '/api/import', 'POST', { filename: 'a.md', text: '# T\n- one' });
    assert.equal(imp.data.content, '<h1>T</h1><ul><li>one</li></ul>');
    assert.equal(clean('<script'), '&lt;script');
  } finally { server.close(); }
});
