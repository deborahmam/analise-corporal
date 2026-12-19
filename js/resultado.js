import { calcularResultado } from './calculos.js';

// Cada traço tem uma variável de cor no CSS (--trait-e, --trait-o...).
const VARIAVEL_DE_COR = {
  esquizoide: '--trait-e',
  oral: '--trait-o',
  psicopata: '--trait-p',
  masoquista: '--trait-m',
  rigido: '--trait-r',
};
const FONTE = '"Source Sans 3", "Segoe UI", system-ui, sans-serif';

const elementos = {
  listaResultado: document.querySelector('#lista-resultado'),
  grafico: document.querySelector('#grafico'),
  avisoGrafico: document.querySelector('#aviso-grafico'),
};

let grafico = null; // guardamos o gráfico para poder apagar e desenhar de novo
let graficoNoPapel = null;

export function formatarPorcentagem(valor) {
  return `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
}

function lerCorDoCss(nome) {
  return getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
}

function corDoTraco(idTraco) {
  return lerCorDoCss(VARIAVEL_DE_COR[idTraco] ?? '--navy-700');
}

// Plugin nosso: escreve a porcentagem em cima de cada barra.
const pluginNumerosNasBarras = {
  id: 'numerosNasBarras',
  afterDatasetsDraw(graficoAtual) {
    const { ctx } = graficoAtual;
    const valores = graficoAtual.data.datasets[0].data;
    const barras = graficoAtual.getDatasetMeta(0).data;

    ctx.save();
    ctx.fillStyle = lerCorDoCss('--ink');
    ctx.font = `600 14px ${FONTE}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    barras.forEach((barra, indice) => {
      ctx.fillText(formatarPorcentagem(valores[indice]), barra.x, barra.y - 4);
    });
    ctx.restore();
  },
};

// Receita do gráfico, usada na tela e no papel.
function montarReceitaDoGrafico(resultado) {
  const corTexto = lerCorDoCss('--ink');
  const corGrade = lerCorDoCss('--sand-300');
  const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.Chart.defaults.font.family = FONTE;

  // Topo do eixo um pouco acima da maior barra, para caber o número.
  const maiorPorcentagem = resultado[0].porcentagem;
  const topoDoEixo = Math.min(100, Math.ceil((maiorPorcentagem + 5) / 10) * 10);

  return {
    type: 'bar', // barras verticais
    data: {
      labels: resultado.map((item) => item.traco.nome),
      datasets: [{
        label: 'Porcentagem',
        data: resultado.map((item) => item.porcentagem),
        backgroundColor: resultado.map((item) => corDoTraco(item.traco.id)),
        borderRadius: 6,
      }],
    },
    options: {
      maintainAspectRatio: false,
      animation: menosMovimento ? false : undefined, // sem animação para quem pede menos movimento
      layout: { padding: { top: 24 } },
      scales: {
        y: {
          beginAtZero: true,
          max: topoDoEixo,
          ticks: { color: corTexto, callback: (valor) => `${valor}%` },
          grid: { color: corGrade },
        },
        x: {
          ticks: { color: corTexto },
          grid: { display: false },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: { label: (contexto) => formatarPorcentagem(contexto.parsed.y) },
        },
      },
    },
    plugins: [pluginNumerosNasBarras],
  };
}

// Descrição do gráfico para leitores de tela.
function descreverGrafico(canvas, resultado) {
  const resumo = resultado
    .map((item) => `${item.traco.nome} ${formatarPorcentagem(item.porcentagem)}`)
    .join(', ');
  canvas.setAttribute('aria-label', `Gráfico de barras: ${resumo}`);
}

function desenharGrafico(resultado) {
  // O Chart.js vem da internet; sem conexão ele não carrega.
  if (!window.Chart) {
    elementos.avisoGrafico.hidden = false;
    return;
  }

  if (grafico) grafico.destroy(); // apaga o anterior (ao voltar e corrigir)
  grafico = new window.Chart(elementos.grafico, montarReceitaDoGrafico(resultado));
  descreverGrafico(elementos.grafico, resultado);
}

// Versão para imprimir: tamanho fixo, sem animação e com o dobro de nitidez.
export function desenharGraficoNoPapel(canvas, resultado) {
  canvas.hidden = !window.Chart; // sem o Chart.js, as porcentagens saem nos resumos
  if (!window.Chart) return;

  if (graficoNoPapel) graficoNoPapel.destroy();
  const receita = montarReceitaDoGrafico(resultado);
  Object.assign(receita.options, { responsive: false, animation: false, devicePixelRatio: 2 });
  graficoNoPapel = new window.Chart(canvas, receita);
  descreverGrafico(canvas, resultado);
}

function mostrarListaDeTotais(resultado) {
  elementos.listaResultado.replaceChildren(
    ...resultado.map(({ traco, total, porcentagem }) => {
      const item = document.createElement('li');

      const marcador = document.createElement('span');
      marcador.className = 'marcador';
      marcador.dataset.traco = traco.id; // a cor vem do CSS
      marcador.setAttribute('aria-hidden', 'true');

      item.append(marcador, `${traco.nome}: ${total} pontos · ${formatarPorcentagem(porcentagem)}`);
      return item;
    })
  );
}

export function obterResultado(config, pontos) {
  const maximo = config.pontosPorParte * config.partes.length; // 60
  return calcularResultado(config.tracos, pontos, maximo);
}

// Desenha o gráfico e a lista. A seção do resultado precisa estar visível antes.
export function desenharResultado(config, pontos) {
  const resultado = obterResultado(config, pontos);
  desenharGrafico(resultado);
  mostrarListaDeTotais(resultado);
}
