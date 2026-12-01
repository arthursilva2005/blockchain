// Monta o "mundo" da simulação: carteiras, bloco gênese, nós e rede.

const { Carteira } = require('./carteira');
const { Transacao } = require('./transacao');
const { Bloco } = require('./bloco');
const { No } = require('./no');
const { Rede } = require('./rede');
const { montarBloco, minerar } = require('./minerador');

function criarAmbiente(cfg) {
  const carteiras = {
    minerador: new Carteira('Minerador 1'),
    ana: new Carteira('Ana'),
    bia: new Carteira('Bia'),
  };

  const mineradores = [carteiras.minerador];
  for (let numero = 2; numero <= 5; numero++) {
    const carteira = new Carteira('Minerador ' + numero);
    carteiras['minerador' + numero] = carteira;
    mineradores.push(carteira);
  }
  for (let numero = 3; numero <= 10; numero++) {
    carteiras['participante' + numero] = new Carteira('Participante ' + numero);
  }

  // Bloco gênese: o primeiro da cadeia, igual para todos os nós.
  const genesis = new Bloco({
    altura: 0,
    timestamp: Date.now(),
    alvo: cfg.alvo,
    transacoes: [Transacao.coinbase(null, 0, 0, 'IFTM - aula de blockchain')],
  });
  minerar(genesis);

  const nos = cfg.nomesNos.map((nome) => new No(nome, genesis, cfg));
  return { carteiras, mineradores, genesis, nos, rede: new Rede(nos) };
}

// Minera um bloco sem mostrar as etapas e transmite para a rede.
function minerarEmSilencio(ambiente, carteira, cfg) {
  const bloco = montarBloco(ambiente.nos[0], carteira, cfg);
  minerar(bloco, { nonceMax: cfg.nonceMax });
  const resultados = ambiente.rede.transmitirBloco(bloco);
  return { bloco, resultados };
}

module.exports = { criarAmbiente, minerarEmSilencio };
