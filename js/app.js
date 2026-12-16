import { carregarConfiguracao } from './config.js';
import { somarParte, totalDoTraco, calcularPorcentagem } from './calculos.js';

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

function criarCartaoTraco(parte, traco) {
  const idCampo = `pontos-${parte.id}-${traco.id}`;
  const idGuia = `guia-${parte.id}-${traco.id}`;

  const cartao = document.createElement('li');
  cartao.className = 'cartao traco';

  const titulo = document.createElement('h3');
  titulo.textContent = traco.nome;

  // Texto "o que observar" desta parte para este traço
  const textoGuia = config.guia?.[parte.id]?.[traco.id];
  const guia = document.createElement('p');
  guia.id = idGuia;
  guia.className = textoGuia ? 'guia' : 'guia vazio';
  const rotuloGuia = document.createElement('strong');
  rotuloGuia.textContent = 'O que observar: ';
  guia.append(rotuloGuia, textoGuia || 'Texto ainda não preenchido.');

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

// ---------- Resultado (por enquanto, só os totais) ----------

function mostrarResultado() {
  const maximo = config.pontosPorParte * config.partes.length; // 60

  elementos.listaResultado.replaceChildren(
    ...config.tracos.map((traco) => {
      const total = totalDoTraco(pontos, traco.id);
      const porcentagem = calcularPorcentagem(total, maximo);
      const item = document.createElement('li');
      item.textContent =
        `${traco.nome}: ${total} pontos · ` +
        `${porcentagem.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;
      return item;
    })
  );

  elementos.etapa.hidden = true;
  elementos.resultado.hidden = false;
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
