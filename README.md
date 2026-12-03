# Data engine por dentro: MongoDB (WiredTiger)

Repositório reproduzível para as demonstrações D1–D6.

## Requisitos
Docker + Docker Compose v2. Linux, macOS ou Windows com WSL2 (rode os scripts dentro do WSL).

## Como rodar
```bash
unzip mongo-engine.zip && cd mongo-engine
chmod +x *.sh
./run_all.sh          # sobe o MongoDB e executa D1..D6 (~8 min); saídas em out/
```
Ou uma demonstração por vez: `./setup.sh` (uma vez) e depois `./d1.sh`, `./d2.sh` ...
Para recomeçar do zero: `docker compose down -v`.

## Mapa: ferramentas do enunciado -> onde aparecem
| Ferramenta do enunciado | Usada em |
|---|---|
| `$collStats` / `db.coll.stats()` (seção wiredTiger) | d1 (uri dos arquivos), d4, d5, d6 |
| `db.serverStatus().wiredTiger.cache` | d3 (history store), d5 (pages read into cache) |
| `explain("executionStats")` | d5 (COLLSCAN vs IXSCAN), d6 |
| `local.oplog.rs` | d2, d5 |
| utilitário `wt` (em cópia do dbPath) | opcional, ver abaixo |

## Arquivos
- `docker-compose.yml`: mongod 7.0, replica set de 1 nó, cache de 0,25 GB
- `lib.sh`, `setup.sh`: utilidades e inicialização
- `d1.sh/.js` ... `d6.sh/.js`: uma demonstração cada
- `run_all.sh`: roda tudo e grava `out/*.txt`
- `Dockerfile.wt`: opcional, compila o `wt`
- `out/`: saídas reais (anexe ao relatório)

## Opcional: utilitário `wt`
```bash
docker exec mongo-lab mongosh --quiet --eval 'db.adminCommand({fsync:1})'
docker cp mongo-lab:/data/db ./dbcopy                 # CÓPIA do dbPath
docker build -f Dockerfile.wt -t wt-tool .
docker run --rm -v "$PWD/dbcopy:/copy" wt-tool \
  wt -h /copy -C "log=(enabled=true,path=journal)" list
# dump de uma tabela (use o nome collection-X-Y impresso no D1):
# wt -h /copy -C "log=(enabled=true,path=journal)" dump -x table:collection-X-Y
```
Nunca rode `wt` no diretório vivo do mongod, só na cópia.

## Notas de interpretação
- **D2:** `kill -9` mata o processo, mas não o sistema operacional. Dados que o mongod já entregou ao SO (write) sobrevivem; o que se perde com `j:false` é o que ainda estava no buffer do próprio journal (até ~100 ms, `commitIntervalMs`). Perda de dados já gravados no SO exigiria queda de energia. Se `rapido` não perder nada, o script repete até 3 vezes.
- **D5:** `write_bytes` de `/proc/1/io` (mongod é o PID 1 do contêiner) inclui journal, checkpoint de páginas e índice. O oplog vai para o journal e também é uma coleção. O script mostra o detalhamento.
- **D6:** com índice de texto do próprio mongod a busca é consistente. Já o Atlas Search (Lucene, processo `mongot`) é alimentado de forma assíncrona (consistência eventual). Isso não é testado aqui, serve para discussão.
