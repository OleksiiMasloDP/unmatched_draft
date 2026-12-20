const store = new Map();
self.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
};
self.window = self;
self.botWorker = true;
const node = () => ({
  style: {},
  setAttribute() {},
  removeAttribute() {},
  appendChild() {},
  removeChild() {},
  remove() {},
  addEventListener() {},
  insertAdjacentElement() {},
  insertBefore() {},
  after() {},
  before() {},
});
self.document ??= {
  head: node(),
  body: node(),
  documentElement: node(),
  createElement: node,
  createTextNode: node,
  querySelector: () => null,
  querySelectorAll: () => [],
  getElementById: () => null,
  addEventListener() {},
  removeEventListener() {},
};

let engine = null;
let bot = null;

const ready = async () => {
  if (bot) return;
  const { useGame } = await import("./composables/useGame.js");
  const { useBot } = await import("./composables/useBot.js");
  engine = useGame();
  bot = useBot({ manual: true });
};

self.onmessage = async ({ data }) => {
  try {
    for (const [key, value] of Object.entries(data.storage || {})) {
      if (value == null) store.delete(key);
      else store.set(key, value);
    }
    await ready();
    bot.forget();
    engine.importBattle(data.snapshot);
    engine.restore(data.snapshot);
    const { game } = engine;
    game.botLevel = data.botLevel;
    game.weights = data.weights;
    game.noSearch = data.noSearch;
    game.bot = data.seat;
    const started = performance.now();
    const found = bot.think(data);
    self.postMessage({
      id: data.id,
      found,
      ms: Math.round(performance.now() - started),
    });
  } catch (error) {
    self.postMessage({ id: data.id, error: String(error?.message || error) });
  }
};
