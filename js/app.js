import { carregarConfiguracao } from './config.js';
import { somarParte, situacaoDaParte } from './calculos.js';
import { iniciarFoto, limparFoto } from './foto.js';
import { iniciarColarAnamnese } from './colar-anamnese.js';
import { ativarSetasNasAbas, marcarAbaAberta } from './abas.js';
import { desenharResultado } from './resultado.js';
import { mostrarIndicadores } from './indicadores.js';
import { montarMapa, atualizarMapa } from './mapa.js';
import { iniciarRelatorio } from './relatorio.js';
import { mostrarLateralidade } from './lateralidade.js';
import { aoMudarVersao, lerVersao } from './versao.js';
import { iniciarAnalises } from './analises.js';

const $ = (seletor) => document.querySelector(seletor);

const elementos = {
  status: $('#status-config'),
  etapa: $('#etapa'),
  etapaAtual: $('#etapa-atual'),
  progressoTexto: $('#progresso-texto'),
  progressoBarra: $('#progresso-barra'),
  abasRegioes: $('#abas-regioes'),
  cartaoRegiao: $('#cartao-regiao'),
  sobretituloRegiao: $('#sobretitulo-regiao'),
  tituloRegiao: $('#titulo-regiao'),
  botaoAnterior: $('#botao-anterior'),
  abasTracos: $('#abas-tracos'),
  blocoObservar: $('#bloco-observar'),
  tituloObservar: $('#titulo-observar'),
  criterios: $('#criterios'),
  gradeNotas: $('#grade-notas'),
  soma: $('#soma-parte'),
  lateralidade: $('#lateralidade'),
  lateralidadeDetalhes: $('#lateralidade-detalhes'),
  lateralidadeTraco: $('#lat-traco'),
  botaoProxima: $('#botao-proxima'),
  avisoNavegacao: $('#aviso-navegacao'),
  revisao: $('#revisao'),
  tituloRevisao: $('#titulo-revisao'),
  revisaoLinhas: $('#revisao-linhas'),
  revisaoSoma: $('#revisao-soma'),
  botaoConfirmar: $('#botao-confirmar'),
  botaoVoltarParte: $('#botao-voltar-parte'),
  resultado: $('#resultado'),
  tituloResultado: $('#titulo-resultado'),
  botaoVoltar: $('#botao-voltar'),
};

// As três camadas do guia, na ordem em que aparecem na tela.
const CAMADAS_DO_GUIA = [
  { chave: 'formato', titulo: 'O que observar' },
  { chave: 'sensacao', titulo: 'Sensação' },
  { chave: 'expressao', titulo: 'Expressão' },
];

// ---------- Estado (tudo o que muda enquanto a analista usa a tela) ----------

let config = null;
let pontos = {};        // pontos[idParte][idTraco] = inteiro, ou null se o que foi digitado é inválido
let lateralidade = {};  // lateralidade[idParte] = { evidente, lado, traco }
let indiceParte = 0;    // região aberta
let tracoAberto = null; // traço aberto nas abas
let destinoPendente = null; // para onde ir depois de confirmar a revisão

function parteAtual() {
  return config.partes[indiceParte];
}

function situacao(idParte) {
  return situacaoDaParte(pontos[idParte], config.pontosPorParte);
}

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

// Toda mudança de nota passa por aqui, venha da grade ou da revisão.
function definirPonto(idTraco, texto) {
  pontos[parteAtual().id][idTraco] = lerPontos(texto);
  atualizarNotas();
  atualizarSoma();
  atualizarAbasRegioes();
  atualizarMapa(config, pontos);
  if (!elementos.revisao.hidden) atualizarRevisao();
}

// ---------- Montagem (feita uma vez só, ao abrir a página) ----------

function criarCampoDeNota(idCampo, traco) {
  const entrada = document.createElement('input');
  entrada.id = idCampo;
  entrada.type = 'number';
  entrada.inputMode = 'numeric';
  entrada.min = '0';
  entrada.max = String(config.pontosPorParte);
  entrada.step = '1';
  entrada.dataset.traco = traco.id;
  entrada.addEventListener('input', () => definirPonto(traco.id, entrada.value));
  // Ao clicar na caixinha, seleciona o número para digitar por cima.
  entrada.addEventListener('focus', () => entrada.select());
  return entrada;
}

function montarAbasRegioes() {
  for (const [indice, parte] of config.partes.entries()) {
    const aba = document.createElement('button');
    aba.type = 'button';
    aba.id = `aba-regiao-${parte.id}`;
    aba.className = 'aba-regiao';
    aba.setAttribute('role', 'tab');
    aba.setAttribute('aria-controls', 'cartao-regiao');
    aba.dataset.id = parte.id;

    const nome = document.createElement('span');
    nome.textContent = parte.nome;

    // ✓ das regiões já feitas (o texto escondido é lido pelo leitor de tela)
    const feita = document.createElement('span');
    feita.className = 'aba-feita';
    feita.hidden = true;
    feita.innerHTML = '<span aria-hidden="true">✓</span><span class="visualmente-oculto"> (feita)</span>';

    aba.append(nome, feita);
    aba.addEventListener('click', () => tentarIrPara(indice));
    elementos.abasRegioes.append(aba);
  }

  ativarSetasNasAbas(elementos.abasRegioes, null, false);
}

function montarAbasTracos() {
  for (const traco of config.tracos) {
    const aba = document.createElement('button');
    aba.type = 'button';
    aba.id = `aba-traco-${traco.id}`;
    aba.className = 'aba-traco';
    aba.setAttribute('role', 'tab');
    aba.setAttribute('aria-controls', 'bloco-observar');
    aba.dataset.id = traco.id;
    aba.dataset.traco = traco.id; // cor do traço na borda da letra

    const letra = document.createElement('span');
    letra.className = 'letra-traco';
    letra.setAttribute('aria-hidden', 'true');
    letra.textContent = traco.nome[0];

    aba.append(letra, traco.nome);
    aba.addEventListener('click', () => abrirTraco(traco.id));
    elementos.abasTracos.append(aba);
  }

  ativarSetasNasAbas(elementos.abasTracos, abrirTraco, true);
}

function montarGradeNotas() {
  for (const traco of config.tracos) {
    const celula = document.createElement('div');
    celula.className = 'celula-nota';
    celula.dataset.traco = traco.id;

    const letra = document.createElement('span');
    letra.className = 'letra-nota';
    letra.setAttribute('aria-hidden', 'true');
    letra.textContent = traco.nome[0];

    const idCampo = `nota-${traco.id}`;
    const rotulo = document.createElement('label');
    rotulo.htmlFor = idCampo;
    rotulo.textContent = traco.nome;

    const entrada = criarCampoDeNota(idCampo, traco);
    // Ao entrar na nota de um traço, o guia desse traço aparece.
    entrada.addEventListener('focus', () => abrirTraco(traco.id));

    celula.append(letra, rotulo, entrada);
    elementos.gradeNotas.append(celula);
  }
}

function montarRevisao() {
  for (const traco of config.tracos) {
    const linha = document.createElement('tr');
    const nome = document.createElement('th');
    nome.scope = 'row';
    const idCampo = `revisao-${traco.id}`;
    const rotulo = document.createElement('label');
    rotulo.htmlFor = idCampo;
    rotulo.textContent = traco.nome;
    nome.append(rotulo);

    const celula = document.createElement('td');
    celula.append(criarCampoDeNota(idCampo, traco));

    linha.append(nome, celula);
    elementos.revisaoLinhas.append(linha);
  }

  elementos.botaoConfirmar.addEventListener('click', () => {
    const destino = destinoPendente;
    fecharRevisao();
    tentarIrPara(destino);
  });
  elementos.botaoVoltarParte.addEventListener('click', () => {
    fecharRevisao();
    $(`#nota-${config.tracos[0].id}`).focus();
  });
}

function montarLateralidade() {
  for (const traco of config.tracos) {
    const opcao = document.createElement('option');
    opcao.value = traco.id;
    opcao.textContent = traco.nome;
    elementos.lateralidadeTraco.append(opcao);
  }

  // Qualquer mudança nos campos guarda os dados da região aberta.
  elementos.lateralidade.addEventListener('change', () => {
    const marcado = (nome) => elementos.lateralidade.querySelector(`input[name="${nome}"]:checked`)?.value ?? '';
    lateralidade[parteAtual().id] = {
      evidente: marcado('lat-evidente'),
      lado: marcado('lat-lado'),
      traco: elementos.lateralidadeTraco.value,
    };
    atualizarLateralidade();
  });
}

// ---------- Atualização da tela a partir do estado ----------

function atualizarAbasRegioes() {
  marcarAbaAberta(elementos.abasRegioes, parteAtual().id);
  for (const parte of config.partes) {
    const feita = $(`#aba-regiao-${parte.id} .aba-feita`);
    feita.hidden = situacao(parte.id) !== 'completa';
  }
}

function criarCriterio(titulo, texto) {
  const caixa = document.createElement('div');
  caixa.className = 'criterio';

  const nome = document.createElement('p');
  nome.className = 'criterio-titulo';
  nome.textContent = titulo;

  const conteudo = document.createElement('p');
  if (texto) {
    conteudo.textContent = texto;
  } else {
    conteudo.className = 'vazio';
    conteudo.textContent = 'Sem indicação para esta parte.';
  }

  caixa.append(nome, conteudo);
  return caixa;
}

function abrirTraco(idTraco) {
  tracoAberto = idTraco;
  const parte = parteAtual();
  const traco = config.tracos.find((item) => item.id === idTraco);

  marcarAbaAberta(elementos.abasTracos, idTraco);
  elementos.blocoObservar.setAttribute('aria-labelledby', `aba-traco-${idTraco}`);
  elementos.tituloObservar.textContent = `${parte.nome} · ${traco.nome}`;

  let textos = config.guia?.[parte.id]?.[idTraco] ?? {};
  if (typeof textos === 'string') textos = { formato: textos }; // formato antigo
  elementos.criterios.replaceChildren(
    ...CAMADAS_DO_GUIA.map((camada) => criarCriterio(camada.titulo, textos[camada.chave]))
  );

  // Destaca a célula de nota do traço aberto.
  for (const celula of elementos.gradeNotas.children) {
    celula.classList.toggle('aberta', celula.dataset.traco === idTraco);
  }
}

// Coloca nos campos os valores guardados. Não mexe no campo em que a pessoa
// está digitando, para não atrapalhar.
function atualizarNotas() {
  const pontosDaParte = pontos[parteAtual().id];
  for (const entrada of document.querySelectorAll('#grade-notas input, #revisao-linhas input')) {
    const valor = pontosDaParte[entrada.dataset.traco];
    entrada.setAttribute('aria-invalid', String(valor === null));
    if (entrada !== document.activeElement && valor !== null) {
      entrada.value = String(valor);
    }
  }
}

function descreverSoma(pontosDaParte) {
  const maximo = config.pontosPorParte;
  if (Object.values(pontosDaParte).includes(null)) {
    return { texto: 'Soma da região', selo: `Use números inteiros de 0 a ${maximo}`, situacao: 'erro' };
  }
  const soma = somarParte(pontosDaParte);
  const texto = `Soma da região ${soma} de ${maximo}`;
  if (soma === maximo) return { texto, selo: 'Certo', situacao: 'ok' };
  if (soma < maximo) {
    const faltam = maximo - soma;
    return { texto, selo: faltam === 1 ? 'Falta 1 ponto' : `Faltam ${faltam} pontos`, situacao: 'pendente' };
  }
  const sobram = soma - maximo;
  return { texto, selo: sobram === 1 ? 'Sobra 1 ponto' : `Sobram ${sobram} pontos`, situacao: 'erro' };
}

function preencherSoma(elemento) {
  const { texto, selo, situacao: tipo } = descreverSoma(pontos[parteAtual().id]);
  const rotulo = document.createElement('span');
  rotulo.textContent = texto;
  const marca = document.createElement('span');
  marca.className = `selo ${tipo}`;
  marca.textContent = selo;
  elemento.replaceChildren(rotulo, marca);
}

function atualizarSoma() {
  preencherSoma(elementos.soma);
}

function atualizarLateralidade() {
  const parte = parteAtual();
  elementos.lateralidade.hidden = !parte.lateralidade;
  if (!parte.lateralidade) return;

  const dados = lateralidade[parte.id] ?? { evidente: '', lado: '', traco: '' };
  for (const opcao of elementos.lateralidade.querySelectorAll('input[name="lat-evidente"]')) {
    opcao.checked = opcao.value === dados.evidente;
  }
  for (const opcao of elementos.lateralidade.querySelectorAll('input[name="lat-lado"]')) {
    opcao.checked = opcao.value === dados.lado;
  }
  elementos.lateralidadeTraco.value = dados.traco;
  elementos.lateralidadeDetalhes.hidden = dados.evidente !== 'Sim';
}

function atualizarTela() {
  const parte = parteAtual();
  const total = config.partes.length;
  const ultima = indiceParte === total - 1;

  elementos.etapaAtual.textContent = `Etapa atual: ${parte.nome}`;
  elementos.progressoTexto.textContent = `Região ${indiceParte + 1} de ${total}`;
  elementos.progressoBarra.style.width = `${((indiceParte + 1) / total) * 100}%`;
  elementos.sobretituloRegiao.textContent = `Região ${indiceParte + 1} · ${parte.nome}`;
  elementos.cartaoRegiao.setAttribute('aria-labelledby', `aba-regiao-${parte.id}`);

  elementos.botaoAnterior.disabled = indiceParte === 0;
  elementos.botaoProxima.textContent = ultima
    ? 'Ver resultado'
    : `Próxima: ${config.partes[indiceParte + 1].nome} →`;

  atualizarAbasRegioes();
  abrirTraco(tracoAberto ?? config.tracos[0].id);
  atualizarNotas();
  atualizarSoma();
  atualizarLateralidade();
}

// ---------- Revisão da soma ----------

function atualizarRevisao() {
  preencherSoma(elementos.revisaoSoma);
  elementos.botaoConfirmar.disabled = situacao(parteAtual().id) !== 'completa';
}

function abrirRevisao(destino) {
  destinoPendente = destino;
  const parte = parteAtual();
  const { texto } = descreverSoma(pontos[parte.id]);
  elementos.tituloRevisao.textContent = `${parte.nome}: ${texto.replace('Soma da região ', 'soma ')}`;
  elementos.revisao.hidden = false;
  atualizarNotas();
  atualizarRevisao();
  elementos.tituloRevisao.focus(); // leva a tela até o painel
}

function fecharRevisao() {
  elementos.revisao.hidden = true;
  destinoPendente = null;
}

// ---------- Navegação ----------

// destino: o número da região, ou 'resultado'.
function tentarIrPara(destino) {
  // Região começada e sem soma 10: não sai, abre a revisão.
  if (situacao(parteAtual().id) === 'incompleta') {
    abrirRevisao(destino);
    return;
  }
  fecharRevisao();

  if (destino === 'resultado') {
    const faltando = config.partes.filter((parte) => situacao(parte.id) !== 'completa');
    if (faltando.length > 0) {
      elementos.avisoNavegacao.textContent =
        `Para ver o resultado, falta pontuar: ${faltando.map((parte) => parte.nome).join(', ')}.`;
      return;
    }
    mostrarResultado();
    return;
  }

  irParaParte(destino);
}

function irParaParte(novoIndice) {
  const mudouDeRegiao = novoIndice !== indiceParte;
  indiceParte = novoIndice;
  if (mudouDeRegiao) tracoAberto = config.tracos[0].id; // nova região começa no 1º traço

  elementos.avisoNavegacao.textContent = '';
  elementos.resultado.hidden = true;
  elementos.etapa.hidden = false;
  atualizarTela();
}

function mostrarResultado() {
  elementos.etapa.hidden = true;
  elementos.resultado.hidden = false; // precisa estar visível antes de desenhar
  desenharResultado(config, pontos);
  mostrarLateralidade(config, lateralidade);
  mostrarIndicadores(config, pontos);
  elementos.tituloResultado.focus();
}

// ---------- Guardar e reabrir uma análise ----------

const camposDaAnamnese = document.querySelectorAll('textarea[id^="anamnese-"]');
const campoNome = $('#nome-cliente');

// Junta tudo o que deve ser salvo (a foto fica de fora).
function coletarAnalise() {
  return {
    nome: campoNome.value.trim(),
    versao: lerVersao(),
    anamnese: Object.fromEntries([...camposDaAnamnese].map((campo) => [campo.id, campo.value])),
    pontos,
    lateralidade,
    indiceParte,
  };
}

// Começa do zero e copia só as notas válidas do que estava salvo.
function recuperarPontos(salvos) {
  const novosPontos = criarPontosZerados();
  for (const [idParte, notas] of Object.entries(novosPontos)) {
    for (const idTraco of Object.keys(notas)) {
      notas[idTraco] = lerPontos(String(salvos?.[idParte]?.[idTraco] ?? '')) ?? 0;
    }
  }
  return novosPontos;
}

// Coloca na tela uma análise guardada. Com {} a tela volta a ficar em branco.
function aplicarAnalise(analise) {
  campoNome.value = analise.nome ?? '';
  $(`input[name="versao-texto"][value="${analise.versao === 'masculina' ? 'masculina' : 'feminina'}"]`).checked = true;
  for (const campo of camposDaAnamnese) campo.value = analise.anamnese?.[campo.id] ?? '';
  limparFoto(); // a foto é de outra pessoa

  pontos = recuperarPontos(analise.pontos);
  lateralidade = { ...analise.lateralidade };
  tracoAberto = config.tracos[0].id;
  fecharRevisao();
  irParaParte(config.partes[analise.indiceParte] ? analise.indiceParte : 0);
  atualizarMapa(config, pontos);
}

function contarCompletas(pontosSalvos) {
  const notas = recuperarPontos(pontosSalvos);
  const completas = config.partes.filter(
    (parte) => situacaoDaParte(notas[parte.id], config.pontosPorParte) === 'completa'
  );
  return { completas: completas.length, total: config.partes.length };
}

// ---------- Início ----------

async function iniciar() {
  iniciarFoto(); // a foto funciona mesmo se a configuração falhar
  iniciarColarAnamnese();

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

  montarAbasRegioes();
  montarAbasTracos();
  montarGradeNotas();
  montarRevisao();
  montarLateralidade();
  montarMapa(config);
  atualizarMapa(config, pontos);
  iniciarRelatorio(config, () => pontos);
  // Trocar a versão com o resultado aberto já atualiza os nomes na tela.
  aoMudarVersao(() => {
    if (!elementos.resultado.hidden) mostrarIndicadores(config, pontos);
  });

  elementos.botaoAnterior.addEventListener('click', () => {
    tentarIrPara(indiceParte - 1);
    if (elementos.revisao.hidden) elementos.tituloRegiao.focus();
  });
  elementos.botaoProxima.addEventListener('click', () => {
    const ultima = indiceParte === config.partes.length - 1;
    tentarIrPara(ultima ? 'resultado' : indiceParte + 1);
    if (elementos.revisao.hidden && !elementos.etapa.hidden) elementos.tituloRegiao.focus();
  });
  elementos.botaoVoltar.addEventListener('click', () => {
    irParaParte(indiceParte);
    elementos.tituloRegiao.focus();
  });

  elementos.etapa.hidden = false;
  atualizarTela();
  iniciarAnalises({ coletar: coletarAnalise, aplicar: aplicarAnalise, contarCompletas });
}

iniciar();
