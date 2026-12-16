// Contas do método. Aqui não tem nada de tela, só números.

// Soma dos pontos de uma parte do corpo (precisa dar exatamente 10).
export function somarParte(pontosDaParte) {
  return Object.values(pontosDaParte).reduce((soma, valor) => soma + valor, 0);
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
