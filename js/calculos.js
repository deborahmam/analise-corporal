// Contas do método. Aqui não tem nada de tela, só números.

// Soma dos pontos de uma parte do corpo (precisa dar exatamente 10).
export function somarParte(pontosDaParte) {
  return Object.values(pontosDaParte).reduce((soma, valor) => soma + valor, 0);
}

// Situação de uma parte do corpo:
// - 'vazia': nada pontuado ainda (tudo 0)
// - 'completa': soma exatamente 10
// - 'incompleta': começou, mas a soma não dá 10 (ou tem valor inválido)
export function situacaoDaParte(pontosDaParte, maximo) {
  if (Object.values(pontosDaParte).includes(null)) return 'incompleta';
  const soma = somarParte(pontosDaParte);
  if (soma === maximo) return 'completa';
  return soma === 0 ? 'vazia' : 'incompleta';
}

// Total de um traço: soma dos pontos dele em todas as partes do corpo.
export function totalDoTraco(pontos, idTraco) {
  return Object.values(pontos).reduce((soma, parte) => soma + parte[idTraco], 0);
}

// Porcentagem do traço = total do traço / máximo possível x 100.
// O máximo é 60 (10 pontos x 6 partes).
export function calcularPorcentagem(total, maximo) {
  return (total / maximo) * 100;
}

// Lista dos traços com total e porcentagem, da maior para a menor.
// No empate, mantém a ordem fixa dos traços (o sort do JavaScript não troca
// a ordem de itens iguais).
export function calcularResultado(tracos, pontos, maximo) {
  return tracos
    .map((traco) => {
      const total = totalDoTraco(pontos, traco.id);
      return { traco, total, porcentagem: calcularPorcentagem(total, maximo) };
    })
    .sort((a, b) => b.total - a.total);
}

// Indicador extra: soma dos totais dos traços, cada um com o seu peso
// (1 = inteiro, 0.5 = metade). Só divide no fim, sem arredondar no meio.
export function calcularIndicador(pesos, pontos, maximo) {
  const soma = Object.entries(pesos).reduce(
    (parcial, [idTraco, peso]) => parcial + totalDoTraco(pontos, idTraco) * peso,
    0
  );
  return calcularPorcentagem(soma, maximo);
}

// Faixa do valor: a última cujo mínimo já foi alcançado.
// As faixas vêm em ordem, da menor para a maior.
export function acharFaixa(valor, faixas) {
  return faixas.findLast((faixa) => valor >= faixa.minimo);
}

// Id da faixa que dá a cor. No indicador invertido (quanto maior, pior) a cor
// vem da faixa oposta: a mais alta usa a cor da mais baixa.
export function corDaFaixa(faixa, faixas, invertido = false) {
  const indice = faixas.indexOf(faixa);
  return faixas[invertido ? faixas.length - 1 - indice : indice].id;
}
