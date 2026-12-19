// Mostra os indicadores extras (ordens de resposta, polaridades...) no resultado.
// Os nomes, as fórmulas e os limites das faixas vêm do JSON.
import { calcularIndicador, acharFaixa, corDaFaixa } from './calculos.js';
import { formatarPorcentagem } from './resultado.js';
import { ajustarTexto } from './versao.js';

const area = document.querySelector('#indicadores');

// Escreve a fórmula com a letra de cada traço: "O + M + R ÷ 2"
export function descreverFormula(tracos, pesos) {
  return tracos
    .filter((traco) => pesos[traco.id])
    .map((traco) => {
      const letra = traco.nome[0];
      const peso = pesos[traco.id];
      if (peso === 1) return letra;
      return peso === 0.5 ? `${letra} ÷ 2` : `${letra} × ${peso.toLocaleString('pt-BR')}`;
    })
    .join(' + ');
}

function criarTexto(etiqueta, classe, texto) {
  const elemento = document.createElement(etiqueta);
  elemento.className = classe;
  elemento.textContent = texto;
  return elemento;
}

function criarCartao({ indicador, valor }, config, comFormula) {
  const faixa = acharFaixa(valor, config.faixas);

  const selo = criarTexto('p', 'indicador-faixa', faixa.nome);
  selo.dataset.faixa = corDaFaixa(faixa, config.faixas, indicador.invertido); // a cor vem do CSS

  const cartao = document.createElement('li');
  cartao.className = 'indicador';
  cartao.append(
    criarTexto('p', 'indicador-nome', ajustarTexto(indicador.nome)),
    criarTexto('p', 'indicador-valor', formatarPorcentagem(valor)),
    selo
  );
  if (comFormula) {
    cartao.append(
      criarTexto('p', 'indicador-formula', descreverFormula(config.tracos, indicador.pesos))
    );
  }
  return cartao;
}

// Um bloco por grupo. Serve para a tela (com a fórmula) e para o PDF (sem).
export function criarBlocosDeIndicadores(config, pontos, { comFormula }) {
  const maximo = config.pontosPorParte * config.partes.length; // 60

  return (config.indicadores ?? []).map((grupo) => {
    const itens = grupo.itens.map((indicador) => ({
      indicador,
      valor: calcularIndicador(indicador.pesos, pontos, maximo),
    }));
    // "ordenar": true no JSON = da maior para a menor (no empate, a ordem do JSON)
    if (grupo.ordenar) itens.sort((a, b) => b.valor - a.valor);

    const bloco = document.createElement('section');
    const titulo = document.createElement('h3');
    titulo.textContent = grupo.nome;
    const lista = document.createElement('ul');
    lista.className = 'indicadores-lista';
    lista.append(...itens.map((item) => criarCartao(item, config, comFormula)));
    bloco.append(titulo, lista);
    return bloco;
  });
}

export function mostrarIndicadores(config, pontos) {
  area.replaceChildren(...criarBlocosDeIndicadores(config, pontos, { comFormula: true }));
}
