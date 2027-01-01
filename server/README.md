# Сервер FirePool

Раздаёт игру и ведёт общий рейтинг. Нужен только Node 22.13 или новее: посторонних библиотек нет, база SQLite встроена в Node.

Попробовать у себя: `node server/index.mjs`, потом открыть http://127.0.0.1:8080

## Как проверяется рекорд

1. Игра берёт у сервера **билет** — номер случайности на один вечер.
2. Во время вечера записывает решения игрока: удары, карты, покупки (`js/log.js`).
3. Сервер переигрывает вечер теми же файлами игры (`sim.mjs`) и верит рекорду, только если получил то же самое.

Рисовать числа так нельзя. Но программу, которая сама хорошо целится, проверка не отличит от меткого игрока: таких хозяин игры убирает вручную командой `hide`.

Всё, от чего зависит удар, должно считаться функциями из `js/exact.js`, а случайность браться из `grand`, `grnd`, `gpick`, `shuf`. Иначе рекорды с iPhone и Android перестанут сходиться. За этим следит `tests/replay.test.mjs`.

При каждом запуске сервер откладывает копию правил в `DATA_DIR/versions`: вечер, начатый до обновления, проверяется по старым.

## Установка на VPS (Ubuntu 24.04, от root)

Домен уже должен указывать на адрес сервера (запись A).

```
# Node 22 и Caddy ставятся из их официальных хранилищ, см. nodejs.org и caddyserver.com
adduser --system --group --home /opt/firepool firepool
git clone https://github.com/ElnurBabaev/podpolnaya-luza /opt/firepool
cd /opt/firepool
cp server/deploy/*.service server/deploy/*.timer /etc/systemd/system/
cp server/deploy/Caddyfile /etc/caddy/Caddyfile      # и вписать свой домен
install -m 600 /dev/null /etc/firepool.env           # и вписать BOT_TOKEN=...
systemctl daemon-reload
systemctl enable --now firepool firepool-backup.timer
systemctl reload caddy
```

Порт 8080 наружу не открывать: снаружи игру отдаёт Caddy на 80 и 443.

Обновить игру: `cd /opt/firepool && git pull && systemctl restart firepool`

## Хозяйство

```
cd /opt/firepool
sudo -u firepool DATA_DIR=/var/lib/firepool node --no-warnings server/admin.mjs stats
```

`stats` — сколько игроков, `hide <имя>` и `show <имя>` — убрать и вернуть в рейтинг, `rename <имя> <новое>`, `odd` — рекорды, которые не сошлись, `backup <папка>` — копия базы.

Копии лежат в `/var/lib/firepool/backups`, последние 14. **Они на том же диске**, поэтому раз в день их надо ещё и забирать на другую машину или в хранилище. Вместе с базой нужен файл `/var/lib/firepool/secret`: без него не узнаются игроки Telegram и старые билеты.

Вернуть базу из копии: остановить `firepool`, удалить `firepool.db-wal` и `firepool.db-shm`, положить копию на место `firepool.db`, запустить.
