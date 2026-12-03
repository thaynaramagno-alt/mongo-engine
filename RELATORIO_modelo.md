# Seu data engine por dentro: MongoDB
Versão: (cole `out/00_ambiente.txt`) | cache 0,25 GB | replica set de 1 nó

## Para cada demonstração (D1..D6)
**Pergunta** -> **Comando** (trecho do script) -> **Saída real** (trecho de `out/dN.txt`) -> **Conceito da aula**

- D1: BSON (hex), RecordId, B-tree do WiredTiger, `_id` e índices em arquivos `index-*.wt` separados
- D2: journal (WAL) vs oplog vs checkpoint; j:false x j:true; log de recuperação
- D3: MVCC/snapshot, WriteConflict (otimista, sem espera), history store
- D4: delete não encolhe o arquivo; compact; TTL monitor; checkpoint descarta versões antigas
- D5: tabela de amplificações (escrita, espaço, leitura) + posição no triângulo RUM justificada
- D6: onde mora o índice de texto, atualização na mesma transação, contraste com Lucene/mongot

## Tabela-resumo (1 linha por demo) e parágrafo final sobre o triângulo RUM
