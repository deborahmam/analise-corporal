import { carregarConfiguracao } from './config.js';
import { somarParte, calcularResultado } from './calculos.js';

const elementos = {
  status: document.querySelector('#status-config'),
  nomeCliente: document.querySelector('#nome-cliente'),
  resumoCliente: document.querySelector('#resumo-cliente'),
  etapa: document.querySelector('#etapa'),
  tituloParte: document.querySelector('#titulo-parte'),
  listaTracos: document.querySelector('#lista-tracos'),
  soma: document.querySelector('#soma-parte'),
  botaoAnterior: document.querySelector('#botao-anterior'),
  botaoProxima: document.querySelector('#botao-proxima'),
  resultado: document.querySelector('#resultado'),
  tituloResultado: document.querySelector('#titulo-resultado'),
  listaResultado: document.querySelector('#lista-resultado'),
  grafico: document.querySelector('#grafico'),
  avisoGrafico: document.querySelector('#aviso-grafico'),
  botaoVoltar: document.querySelector('#botao-voltar'),
};

let config = null;
// pontos[idParte][idTraco] = número inteiro, ou null quando o que foi digitado é inválido
let pontos = {};
let indiceParte = 0;

// ---------- Estado ----------

function criarPontosZerados() {
  const novosPontos = {};
  for (const parte of config.partes) {
    novosPontos[parte.id] = {};
    for (const traco of config.tracos) {
      novosPontos[parte.id][traco.id] = 0;
    }
  }
  return novosPontos;
}

// Converte o texto digitado num inteiro de 0 a 10. Se não der, devolve null.
function lerPontos(texto) {
  if (texto.trim() === '') return 0;
  const numero = Number(texto);
  if (!Number.isInteger(numero) || numero < 0 || numero > config.pontosPorParte) {
    return null;
  }
  return numero;
}

function parteTemValorInvalido(idParte) {
  return Object.values(pontos[idParte]).includes(null);
}

function parteEstaCompleta(idParte) {
  if (parteTemValorInvalido(idParte)) return false;
  return somarParte(pontos[idParte]) === config.pontosPorParte;
}

function ehUltimaParte() {
  return indiceParte === config.partes.length - 1;
}

// ---------- Tela da etapa ----------

// As três camadas do guia, na ordem em que aparecem na tela.
const CAMADAS_DO_GUIA = [
  { chave: 'formato', rotulo: 'O que observar' },
  { chave: 'sensacao', rotulo: 'Sensação' },
  { chave: 'expressao', rotulo: 'Expressão' },
];

// Monta o bloco com formato, sensação e expressão desta parte para este traço.
function criarGuia(parte, traco, idGuia) {
  let textos = config.guia?.[parte.id]?.[traco.id] ?? {};
  // Formato antigo (um texto só) vira só o "formato".
  if (typeof textos === 'string') textos = { formato: textos };

  const guia = document.createElement('div');
  guia.id = idGuia;
  guia.className = 'guia';

  for (const camada of CAMADAS_DO_GUIA) {
    const texto = textos[camada.chave];
    if (!texto) continue; // camada vazia não aparece

    const linha = document.createElement('p');
    const rotulo = document.createElement('strong');
    rotulo.textContent = `${camada.rotulo}: `;
    linha.append(rotulo, texto);
    guia.append(linha);
  }

  if (!guia.hasChildNodes()) {
    const aviso = document.createElement('p');
    aviso.className = 'vazio';
    aviso.textContent = 'Texto ainda não preenchido.';
    guia.append(aviso);
  }

  return guia;
}

function criarCartaoTraco(parte, traco) {
  const idCampo = `pontos-${parte.id}-${traco.id}`;
  const idGuia = `guia-${parte.id}-${traco.id}`;

  const cartao = document.createElement('li');
  cartao.className = 'cartao traco';
  cartao.dataset.traco = traco.id; // liga o cartão à cor do traço no CSS

  const titulo = document.createElement('h3');
  titulo.textContent = traco.nome;

  const guia = criarGuia(parte, traco, idGuia);

  const campo = document.createElement('div');
  campo.className = 'campo campo-pontos';

  const rotulo = document.createElement('label');
  rotulo.htmlFor = idCampo;
  rotulo.textContent = `Pontos de ${traco.nome}`;

  // Se ficou um valor inválido ao sair da parte, volta para 0.
  if (pontos[parte.id][traco.id] === null) {
    pontos[parte.id][traco.id] = 0;
  }

  const entrada = document.createElement('input');
  entrada.id = idCampo;
  entrada.type = 'number';
  entrada.inputMode = 'numeric';
  entrada.min = '0';
  entrada.max = String(config.pontosPorParte);
  entrada.step = '1';
  entrada.value = String(pontos[parte.id][traco.id]);
  entrada.setAttribute('aria-describedby', idGuia);

  entrada.addEventListener('input', () => {
    const valor = lerPontos(entrada.value);
    pontos[parte.id][traco.id] = valor;
    entrada.setAttribute('aria-invalid', valor === null ? 'true' : 'false');
    atualizarSoma();
  });

  // Ao clicar na caixinha, seleciona o número para digitar por cima.
  entrada.addEventListener('focus', () => entrada.select());

  campo.append(rotulo, entrada);
  cartao.append(titulo, guia, campo);
  return cartao;
}

function atualizarSoma() {
  const parte = config.partes[indiceParte];
  const maximo = config.pontosPorParte;
  let mensagem;
  let situacao;

  if (parteTemValorInvalido(parte.id)) {
    mensagem = `Use só números inteiros de 0 a ${maximo}.`;
    situacao = 'erro';
  } else {
    const soma = somarParte(pontos[parte.id]);
    if (soma === maximo) {
      mensagem = `${parte.nome}: ${soma} de ${maximo} ✓`;
      situacao = 'ok';
    } else if (soma < maximo) {
      mensagem = `${parte.nome}: ${soma} de ${maximo} · faltam ${maximo - soma}`;
      situacao = 'pendente';
    } else {
      mensagem = `${parte.nome}: ${soma} de ${maximo} · passou ${soma - maximo}`;
      situacao = 'erro';
    }
  }

  elementos.soma.textContent = mensagem;
  elementos.soma.className = `soma ${situacao}`;
  elementos.botaoProxima.disabled = !parteEstaCompleta(parte.id);
}

function mostrarParte() {
  const parte = config.partes[indiceParte];

  elementos.tituloParte.textContent =
    `Parte ${indiceParte + 1} de ${config.partes.length} · ${parte.nome}`;

  elementos.listaTracos.replaceChildren(
    ...config.tracos.map((traco) => criarCartaoTraco(parte, traco))
  );

  elementos.botaoAnterior.disabled = indiceParte === 0;
  elementos.botaoProxima.textContent = ehUltimaParte() ? 'Ver resultado' : 'Próxima parte →';
  atualizarSoma();
}

function irParaParte(novoIndice) {
  indiceParte = novoIndice;
  elementos.resultado.hidden = true;
  elementos.etapa.hidden = false;
  mostrarParte();
  // Leva o foco (e a tela) para o título da nova parte.
  elementos.tituloParte.focus();
}

// ---------- Resultado ----------

// Cada traço tem uma variável de cor no CSS (--trait-e, --trait-o...).
const VARIAVEL_DE_COR = {
  esquizoide: '--trait-e',
  oral: '--trait-o',
  psicopata: '--trait-p',
  masoquista: '--trait-m',
  rigido: '--trait-r',
};
const FONTE = '"Source Sans 3", "Segoe UI", system-ui, sans-serif';
let grafico = null; // guardamos o gráfico para poder apagar e desenhar de novo

function formatarPorcentagem(valor) {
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

function desenharGrafico(resultado) {
  // O Chart.js vem da internet; sem conexão ele não carrega.
  if (!window.Chart) {
    elementos.avisoGrafico.hidden = false;
    return;
  }

  if (grafico) grafico.destroy(); // apaga o anterior (ao voltar e corrigir)

  const corTexto = lerCorDoCss('--ink');
  const corGrade = lerCorDoCss('--sand-300');
  const menosMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.Chart.defaults.font.family = FONTE;
  // Topo do eixo um pouco acima da maior barra, para caber o número.
  const maiorPorcentagem = resultado[0].porcentagem;
  const topoDoEixo = Math.min(100, Math.ceil((maiorPorcentagem + 5) / 10) * 10);

  grafico = new window.Chart(elementos.grafico, {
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
  });

  // Descrição do gráfico para leitores de tela.
  const resumo = resultado
    .map((item) => `${item.traco.nome} ${formatarPorcentagem(item.porcentagem)}`)
    .join(', ');
  elementos.grafico.setAttribute('aria-label', `Gráfico de barras: ${resumo}`);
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

function mostrarResultado() {
  const maximo = config.pontosPorParte * config.partes.length; // 60
  const resultado = calcularResultado(config.tracos, pontos, maximo);

  elementos.etapa.hidden = true;
  elementos.resultado.hidden = false; // precisa estar visível antes de desenhar

  desenharGrafico(resultado);
  mostrarListaDeTotais(resultado);
  elementos.tituloResultado.focus();
}

// ---------- Cliente ----------

// Mostra o nome da cliente no título do bloco que abre e fecha.
function atualizarResumoCliente() {
  const nome = elementos.nomeCliente.value.trim();
  elementos.resumoCliente.textContent = nome ? `Cliente: ${nome}` : 'Cliente e anamnese';
}

// ---------- Início ----------

async function iniciar() {
  try {
    const { dados, origem } = await carregarConfiguracao();
    config = dados;
    elementos.status.textContent = `Configuração carregada: ${origem}`;
  } catch (erro) {
    elementos.status.textContent =
      'Erro ao carregar a configuração. Abra o projeto pelo Live Server.';
    elementos.status.classList.add('erro');
    console.error(erro);
    return;
  }

  pontos = criarPontosZerados();

  elementos.nomeCliente.addEventListener('input', atualizarResumoCliente);
  elementos.botaoAnterior.addEventListener('click', () => irParaParte(indiceParte - 1));
  elementos.botaoProxima.addEventListener('click', () => {
    if (ehUltimaParte()) {
      mostrarResultado();
    } else {
      irParaParte(indiceParte + 1);
    }
  });
  elementos.botaoVoltar.addEventListener('click', () => irParaParte(indiceParte));

  elementos.etapa.hidden = false;
  mostrarParte();
}

iniciar();
