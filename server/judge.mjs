// Очередь проверки рекордов: один поток, предел времени и предел очереди
import { Worker } from 'node:worker_threads';

export function judge({ limit = 20000, queue = 40 } = {}) {
  let w = null,
    now = null,
    n = 0;
  const wait = [];
  const finish = out => {
    clearTimeout(now.timer);
    const { done } = now;
    now = null;
    done(out);
    next();
  };
  const spawn = () => {
    const me = (w = new Worker(new URL('./worker.mjs', import.meta.url), {
      resourceLimits: { maxOldGenerationSizeMb: 256 },
    }));
    me.unref();
    me.on('message', m => now && me == w && m.id == now.id && finish(m.out));
    me.on('error', () => {
      if (me != w) return;
      w = null;
      if (now) finish({ err: 'crash' });
    });
  };
  const next = () => {
    if (now || !wait.length) return;
    now = wait.shift();
    if (!w) spawn();
    w.ref();
    now.timer = setTimeout(() => {
      w.terminate();
      w = null;
      finish({ err: 'slow' });
    }, limit);
    w.postMessage({ id: now.id, root: now.root, log: now.log });
  };
  return {
    // null — очередь полна, пусть игра попробует позже
    check: (root, log) =>
      wait.length >= queue
        ? null
        : new Promise(done => {
            wait.push({ id: ++n, root, log, done });
            next();
          }).then(r => (now || !w || w.unref(), r)),
    stop: () => w && w.terminate(),
  };
}
