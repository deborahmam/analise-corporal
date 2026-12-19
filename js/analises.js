// Rascunho automático, botão "Salvar análise" e lista de análises salvas.
import * as armazenamento from './armazenamento.js';
import { atualizarLembrete, iniciarCopia } from './copia.js';

const $ = (seletor) => document.querySelector(seletor);

const elementos = {
  acoes: $('#topo-acoes'),
  estado: $('#estado-rascunho'),
  botaoSalvar: $('#botao-salvar'),
  cartao: $('#analises-salvas'),
  quantidade: $('#analises-quantidade'),
  lista: $('#analises-lista'),
  vazia: $('#analises-vazia'),
  botaoNova: $('#botao-nova'),
  nome: $('#nome-cliente'),
  tituloPessoa: $('#titulo-pessoa'),
};

let acoes = null;      // { coletar, aplicar, contarCompletas }, que vêm do app.js
let idAberto = null;   // id da análise aberta, ou null se ela ainda não foi salva
let alterada = false;  // mudou depois do último "Salvar análise"?

function mostrarEstado(texto, situacao = 'ok') {
  // Só troca se mudou, para o leitor de tela não repetir a cada tecla.
  if (elementos.estado.textContent !== texto) elementos.estado.textContent = texto;
  elementos.estado.dataset.situacao = situacao;
}

function horaAtual() {
  return new Date().toLocaleTimeString('pt-BR', { timeStyle: 'short' });
}

// Faz uma ação de guardar e avisa na tela se o navegador não deixar.
function tentar(acao, mensagemDeErro) {
  try {
    acao();
    return true;
  } catch (erro) {
    console.error(erro);
    mostrarEstado(mensagemDeErro, 'erro');
    return false;
  }
}

// ---------- Rascunho ----------

function guardarRascunho() {
  return tentar(
    () => armazenamento.gravarRascunho({ ...acoes.coletar(), id: idAberto, alterada }),
    'Não foi possível salvar o rascunho'
  );
}

function aoMudar(evento) {
  if (evento.target.type === 'file') return; // a foto não é salva
  alterada = true;
  if (guardarRascunho()) mostrarEstado(`Rascunho salvo às ${horaAtual()}`);
}

function recuperarRascunho() {
  tentar(() => {
    const rascunho = armazenamento.lerRascunho();
    if (!rascunho) return;
    acoes.aplicar(rascunho);
    idAberto = rascunho.id ?? null;
    alterada = Boolean(rascunho.alterada);
    mostrarEstado('Rascunho recuperado');
  }, 'Não foi possível recuperar o rascunho');
}

// ---------- Salvar, abrir, excluir e começar outra ----------

function salvar() {
  if (elementos.nome.value.trim() === '') {
    mostrarEstado('Escreva o nome antes de salvar', 'erro');
    elementos.nome.focus();
    return;
  }

  const id = idAberto ?? String(Date.now());
  const analise = { ...acoes.coletar(), id, salvaEm: new Date().toISOString() };
  if (!tentar(() => armazenamento.gravarAnalise(analise), 'Não foi possível salvar a análise')) return;

  idAberto = id;
  alterada = false;
  if (guardarRascunho()) mostrarEstado(`Análise salva às ${horaAtual()}`);
  atualizarLista();
}

// Antes de trocar de análise, confirma se há mudanças que não foram salvas.
function podeTrocar() {
  return !alterada || window.confirm(
    'A análise aberta tem mudanças que não foram salvas. Deseja continuar e perder essas mudanças?'
  );
}

// analise = uma análise salva, ou null para começar em branco
function trocarPara(analise) {
  acoes.aplicar(analise ?? {});
  idAberto = analise?.id ?? null;
  alterada = false;
  elementos.cartao.open = false;
  const guardou = analise
    ? guardarRascunho()
    : tentar(armazenamento.apagarRascunho, 'Não foi possível apagar o rascunho');
  if (guardou) mostrarEstado(analise ? 'Análise aberta' : 'Nova análise');
  atualizarLista();
  elementos.tituloPessoa.focus();
}

function excluir(analise) {
  const certeza = window.confirm(`Excluir a análise de ${analise.nome}? Não dá para desfazer.`);
  if (!certeza) return;
  if (!tentar(() => armazenamento.excluirAnalise(analise.id), 'Não foi possível excluir')) return;

  // Se era a que está aberta, ela continua na tela como rascunho não salvo.
  if (analise.id === idAberto) {
    idAberto = null;
    alterada = true;
    guardarRascunho();
  }
  mostrarEstado('Análise excluída');
  atualizarLista();
  elementos.botaoNova.focus(); // o botão clicado sumiu junto com a linha
}

// ---------- Lista ----------

function criarBotao(texto, analise, aoClicar) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'botao-texto';
  botao.textContent = texto;
  botao.setAttribute('aria-label', `${texto} a análise de ${analise.nome}`);
  botao.addEventListener('click', aoClicar);
  return botao;
}

function criarLinha(analise) {
  const linha = document.createElement('li');

  const nome = document.createElement('p');
  nome.className = 'analise-nome';
  nome.textContent = analise.id === idAberto ? `${analise.nome} (aberta)` : analise.nome;

  const { completas, total } = acoes.contarCompletas(analise.pontos);
  const data = new Date(analise.salvaEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  const detalhe = document.createElement('p');
  detalhe.className = 'dica';
  detalhe.textContent = `Salva em ${data} · ${completas} de ${total} regiões`;

  const texto = document.createElement('div');
  texto.append(nome, detalhe);

  const botoes = document.createElement('div');
  botoes.className = 'analise-botoes';
  botoes.append(
    criarBotao('Abrir', analise, () => { if (podeTrocar()) trocarPara(analise); }),
    criarBotao('Excluir', analise, () => excluir(analise))
  );

  linha.append(texto, botoes);
  return linha;
}

function atualizarLista() {
  tentar(() => {
    const analises = armazenamento.lerAnalises();
    elementos.lista.replaceChildren(...analises.map(criarLinha));
    elementos.quantidade.textContent = `(${analises.length})`;
    elementos.vazia.hidden = analises.length > 0;
    atualizarLembrete(analises);
  }, 'Não foi possível ler as análises salvas');
}

// Depois de restaurar: se a cópia trouxe uma versão mais nova da análise aberta,
// mostra a nova. Se havia mudanças não salvas, elas ficam na tela como uma
// análise separada, para nenhuma das duas se perder.
function aoRestaurar(atualizadas) {
  const nova = atualizadas.find((analise) => analise.id === idAberto);
  if (nova && alterada) {
    idAberto = null;
    guardarRascunho();
  } else if (nova) {
    acoes.aplicar(nova);
    guardarRascunho();
  }
  atualizarLista();
}

export function iniciarAnalises(acoesDoApp) {
  acoes = acoesDoApp;
  elementos.acoes.hidden = false;
  elementos.cartao.hidden = false;

  recuperarRascunho();
  atualizarLista();
  iniciarCopia(aoRestaurar);

  // Um ouvinte só, no conteúdo todo: qualquer campo alterado guarda o rascunho.
  const conteudo = $('.conteudo');
  conteudo.addEventListener('input', aoMudar);
  conteudo.addEventListener('change', aoMudar);

  elementos.botaoSalvar.addEventListener('click', salvar);
  elementos.botaoNova.addEventListener('click', () => { if (podeTrocar()) trocarPara(null); });
}
