// Запуск: node server/index.mjs
//   PORT      порт, по умолчанию 8080
//   HOST      адрес, по умолчанию 127.0.0.1: снаружи игру открывает Caddy
//   DATA_DIR  где лежат база и запас версий
//   BOT_TOKEN ключ бота из BotFather, нужен, чтобы узнавать игроков Telegram
import { fileURLToPath } from 'node:url';
import { makeApp } from './app.mjs';

const app = makeApp({
  root: fileURLToPath(new URL('../', import.meta.url)),
  data: process.env.DATA_DIR || fileURLToPath(new URL('../data/', import.meta.url)),
  botToken: process.env.BOT_TOKEN || '',
});
const port = +process.env.PORT || 8080,
  host = process.env.HOST || '127.0.0.1';
app.server.listen(port, host, () =>
  console.log(
    `FirePool ${app.ver}: http://${host}:${port}`,
    process.env.BOT_TOKEN ? '' : '(без BOT_TOKEN вход через Telegram выключен)',
  ),
);
for (const s of ['SIGTERM', 'SIGINT']) process.once(s, () => app.close().then(() => process.exit(0)));
