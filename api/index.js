const { createApp, makeStore } = require('../server');
let store;
module.exports = async (req, res) => {
  try {
    store ??= makeStore();
    const app = await createApp(await store); // reload saved data on each request
    app.emit('request', req, res);
  } catch (e) {
    console.error(e);
    store = undefined;
    res.statusCode = 500;
    res.end('{"error":"Server error"}');
  }
};
