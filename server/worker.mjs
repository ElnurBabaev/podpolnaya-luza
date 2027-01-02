// Отдельный поток: пока вечер переигрывается, сервер продолжает отвечать остальным
import { parentPort } from 'node:worker_threads';
import { replay } from './sim.mjs';

parentPort.on('message', ({ id, root, log }) => {
  let out;
  try {
    out = replay(root, log);
  } catch (e) {
    out = { err: 'crash', text: String(e && e.message).slice(0, 200) };
  }
  parentPort.postMessage({ id, out });
});
