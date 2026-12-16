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
