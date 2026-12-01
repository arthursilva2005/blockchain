# Simulador de blockchain para apresentação

## Como a blockchain funciona no simulador

1. **A rede começa com o bloco gênese.** Em `src/cenario.js`, `criarAmbiente()` cria 15 carteiras, minera o bloco de altura zero e inicializa quatro nós. Em `src/no.js`, cada nó guarda sua própria cópia com `this.cadeia = [genesis.copia()]`.

2. **O primeiro bloco minerado coloca moedas em circulação.** Em `src/minerador.js`, `montarBloco()` inclui uma transação especial, criada por `Transacao.coinbase()`. No cenário padrão, ela é a única transação do bloco #1 e credita 50 BTC ao minerador quando o bloco é aceito. `calcularSaldos()` percorre a cadeia aceita para calcular os saldos.

3. **O minerador cria e assina os pagamentos.** Em `simulacao.js`, `transacoesAntesDoBloco()` prepara os pagamentos de 10 BTC para Ana e 5 BTC para Bia, cada um com sua taxa. `Transacao.criar()` reúne os dados e usa a chave privada da carteira para assiná-los. Alterar o valor ou o destinatário invalida a assinatura original.

4. **Os nós verificam as transferências e as colocam na fila.** `Rede.transmitirTransacao()` entrega uma cópia a cada nó. `No.receberTransacao()` verifica a origem, a assinatura, a duplicidade e o saldo disponível após descontar os gastos pendentes. As transferências aprovadas entram na `mempool`, onde aguardam inclusão em um bloco.

5. **O minerador monta o próximo bloco.** `montarBloco()` seleciona as transações pendentes e inclui a coinbase que paga o subsídio e as taxas. No bloco #2, `hashAnterior` aponta para o bloco #1 e `merkleRoot` resume as transações do próprio bloco #2. `Bloco.cabecalho()` reúne esses campos, o nonce e os demais dados do cabeçalho.

6. **O minerador procura um hash que cumpra a dificuldade.** `minerar()` varia o `nonce` e recalcula o hash do cabeçalho com SHA-256 duplo. `hashAtendeAlvo()` compara os valores numericamente e exige que o hash seja menor ou igual ao alvo. Na configuração padrão, isso equivale a procurar quatro zeros hexadecimais no início do hash.

7. **O minerador transmite o bloco e cada nó valida por conta própria.** `Rede.transmitirBloco()` distribui cópias serializadas em JSON. `No.validarBloco()` confere o hash, a prova de trabalho, o alvo da rede, o vínculo com o bloco anterior, a raiz de Merkle, as transações e o teto da recompensa.

8. **Os nós adicionam o bloco e confirmam os pagamentos.** Se todas as verificações passarem, `No.receberBloco()` adiciona o bloco à cadeia local e remove da mempool as transações incluídas. Agora o histórico confirma os créditos de Ana e Bia. O bloco #3 vai apontar para o hash do bloco #2.

## Mineradores da apresentação

As 15 carteiras incluem cinco mineradores, Ana, Bia e oito participantes adicionais. O roteiro principal minera cinco blocos por padrão. Cada minerador monta e minera um bloco por vez, em rodízio, e recebe a recompensa do seu bloco.

| Identificação no terminal | Apresentador |
|---|---|
| Minerador 1 | César |
| Minerador 2 | Arthur |
| Minerador 3 | Bruno |
| Minerador 4 | Samuel |
| Minerador 5 | Hugo |

## Componentes do código

| Arquivo | Responsabilidade |
|---|---|
| [src/bloco.js](src/bloco.js) | Define `Bloco`, monta o cabeçalho e calcula o hash e a raiz de Merkle. Também permite copiar e reconstruir blocos recebidos. |
| [src/carteira.js](src/carteira.js) | Gera chaves secp256k1, deriva endereços do simulador, assina dados e verifica assinaturas com a chave pública. |
| [src/cenario.js](src/cenario.js) | Prepara as carteiras, o gênese, os nós e a rede. Também fornece mineração sem a apresentação passo a passo. |
| [src/config.js](src/config.js) | Interpreta as opções do terminal, como dificuldade, número de blocos, halving, limite do nonce e pausas. |
| [src/cripto.js](src/cripto.js) | Implementa SHA-256 duplo, raiz de Merkle, geração do alvo e comparação do hash com o alvo. |
| [src/minerador.js](src/minerador.js) | Monta blocos com transações da mempool, calcula a recompensa e procura um hash válido. Ao esgotar o nonce, altera o extranonce na coinbase e recalcula a raiz de Merkle. |
| [src/no.js](src/no.js) | Mantém a cadeia e a mempool de cada nó, calcula saldos e valida transações, blocos e o histórico. |
| [src/rede.js](src/rede.js) | Distribui cópias de transações e blocos aos nós via JSON dentro do mesmo processo. |
| [src/regras.js](src/regras.js) | Converte BTC em satoshis, calcula o subsídio com halving e formata valores e taxas de hash. |
| [src/tela.js](src/tela.js) | Formata a saída no terminal, destaca resultados e espera Enter no modo interativo. |
| [src/transacao.js](src/transacao.js) | Define transferências e coinbase, seleciona os dados assinados, calcula o identificador da transação e valida assinaturas. |
| [simulacao.js](simulacao.js) | Executa o roteiro principal, cria os pagamentos do exemplo e apresenta a mineração e os saldos no terminal. |
| [fraude.js](fraude.js) | Executa os cenários didáticos de rejeição e mostra como a alteração de um bloco afeta a cadeia local. |
| [package.json](package.json) | Declara os requisitos do Node.js e os comandos npm do simulador. |


## Requisitos

- Node.js 18 ou mais recente (`node -v` para conferir). Baixe em https://nodejs.org

## Como executar

Descompacte o zip, abra o terminal dentro da pasta e rode:

| Comando | O que faz |
|---|---|
| `npm start` | Simulação completa: 5 blocos, etapa por etapa |
| `npm run aula` | A mesma coisa, mas pausando a cada etapa (aperte Enter para seguir) |
| `npm run fraude` | Cinco tentativas de fraude sendo barradas pela rede |
| `npm run fraude-aula` | As fraudes, pausando entre elas |
| `npm run dificil` | Dificuldade 5 zeros: o trabalho esperado por bloco é 16× maior |
| `npm run halving` | 5 blocos: mostra a recompensa caindo pela metade |
| `npm run extranonce` | Limita o nonce para mostrar o extranonce em ação |

Também dá para rodar direto com `node simulacao.js` e combinar opções:

```
node simulacao.js --zeros=5 --blocos=4 --pausa
```

| Opção | Padrão | Significado |
|---|---|---|
| `--zeros=N` | 4 | Dificuldade: zeros hexadecimais exigidos (1 a 8) |
| `--blocos=N` | 5 | Quantos blocos minerar |
| `--pausa` | — | Espera Enter entre as etapas |
| `--detalhe=N` | 8 | Quantas tentativas mostrar uma a uma |
| `--halving=N` | 4 | De quantos em quantos blocos o subsídio cai pela metade (no Bitcoin: 210.000) |
| `--nonce-max=N` | 4294967295 | Limite do nonce (no Bitcoin: 32 bits) |

## O que acontece na simulação

1. São criadas 15 carteiras e quatro nós, cada um com sua própria cópia da cadeia.
2. **Bloco 1:** só tem a coinbase. É assim que o Minerador 1 ganha as primeiras moedas.
3. **Bloco 2:** o Minerador 1 paga 10 BTC à Ana e 5 BTC à Bia.
4. **Bloco 3:** a Ana paga 2 BTC à Bia e a Bia paga 0,5 BTC à Ana.

Em cada bloco aparecem as seis etapas do fluxograma. A etapa 5 lista as dez
verificações que cada nó faz antes de aceitar o bloco.

## As fraudes (`npm run fraude`)

1. **Bia tenta gastar as moedas da Ana**: com a chave errada, com a chave pública da
   Ana e adulterando uma transação verdadeira. Todas são recusadas.
2. **Ana tenta gastar mais do que tem**: recusada por saldo insuficiente.
3. **Minerador ganancioso**: faz o Proof of Work, mas se paga 1.000 BTC. O bloco é recusado.
4. **Bloco sem Proof of Work**: e depois com um hash falso. Recusado com uma única conta.
5. **Reescrever o passado**: o Minerador tenta reduzir um pagamento antigo. A cada passo
   aparece o que quebra (assinatura, Merkle root, hash, elo com o bloco seguinte), até
   ele ter que refazer o Proof of Work de todos os blocos. Mesmo assim, a cópia dele
   fica diferente da de todos os outros nós.

## Sugestões de atividades

1. Rode com `--zeros=3`, `4`, `5` e `6` e anote o tempo. Cada zero a mais multiplica o
   trabalho médio por quanto? (Resposta: por 16.)
2. Com a velocidade (H/s) que aparece no seu computador, estime quanto tempo levaria
   para achar um hash com 19 zeros, como o do bloco 840.000 do Bitcoin.
3. Em `simulacao.js`, na função `transacoesAntesDoBloco()`, crie uma nova pessoa e novas
   transações.
4. Em `src/no.js`, comente uma das verificações de `validarBloco()` e rode
   `npm run fraude`. Qual fraude passa a ser aceita?
5. Mude o `maxTransacoes` em `montarBloco()` para 1. Qual transação o minerador escolhe
   primeiro, e por quê? (Resposta: a de maior taxa.)

## Simplificações em relação ao Bitcoin real

- **Saldos em vez de UTXOs:** aqui cada endereço tem um saldo, como uma conta. No Bitcoin,
  cada transação gasta "notas" recebidas antes (as entradas) e devolve o troco.
- **Cabeçalho em texto:** o cabeçalho é um texto com campos separados por `|`, para ficar
  legível. No Bitcoin ele tem 80 bytes em formato binário, e o hash é exibido com os
  bytes invertidos.
- **Endereço:** usa SHA-256 duplo e o prefixo `sim1`. No Bitcoin usa SHA-256 + RIPEMD-160
  e a codificação bech32 (`bc1…`).
- **Alvo fixo:** a dificuldade não se ajusta sozinha. No Bitcoin ela é recalculada a cada
  2.016 blocos para manter cerca de 10 minutos por bloco.
- **Rodízio de mineradores:** um minerador atua por bloco no roteiro principal. A simulação usa dificuldade fixa e os nós validam extensões da cadeia local.
- **Subsídio inicial de 50 BTC** (como em 2009), com halving a cada 4 blocos, para dar
  para ver o halving na aula.
