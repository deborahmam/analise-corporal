import { situacaoDaParte, calcularPorcentagem } from './calculos.js';
import { formatarPorcentagem } from './resultado.js';

const lista = document.querySelector('#mapa-linhas');
const totalRegistrado = document.querySelector('#mapa-total');

// Cria uma linha por traço, na ordem fixa (E, O, P, M, R). Feito uma vez só.
export function montarMapa(config) {
  for (const traco of config.tracos) {
    const linha = document.createElement('li');
    linha.className = 'mapa-linha';
    linha.dataset.traco = traco.id; // cor da barra vem do CSS

    const letra = document.createElement('span');
    letra.className = 'mapa-letra';
    letra.setAttribute('aria-hidden', 'true');
    letra.textContent = traco.nome[0];

    const nome = document.createElement('span');
    nome.textContent = traco.nome;

    const valor = document.createElement('span');
    valor.className = 'mapa-valor';

    // A barra é só enfeite: o valor já está escrito ao lado.
    const barra = document.createElement('span');
    barra.className = 'mapa-barra';
    barra.setAttribute('aria-hidden', 'true');
    barra.append(document.createElement('span'));

    linha.append(letra, nome, valor, barra);
    lista.append(linha);
  }
}

// Soma só as regiões completas (soma 10). A porcentagem é sempre sobre 60.
export function atualizarMapa(config, pontos) {
  const maximo = config.pontosPorParte * config.partes.length; // 60
  const completas = config.partes.filter(
    (parte) => situacaoDaParte(pontos[parte.id], config.pontosPorParte) === 'completa'
  );

  let totalGeral = 0;
  for (const linha of lista.children) {
    const idTraco = linha.dataset.traco;
    const total = completas.reduce((soma, parte) => soma + pontos[parte.id][idTraco], 0);
    const porcentagem = calcularPorcentagem(total, maximo);
    totalGeral += total;

    linha.querySelector('.mapa-valor').textContent = formatarPorcentagem(porcentagem);
    linha.querySelector('.mapa-barra span').style.width = `${porcentagem}%`;
  }

  totalRegistrado.textContent = `${totalGeral} de ${maximo}`;
}
