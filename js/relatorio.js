// Monta o relatório que sai no papel (ou no "Salvar como PDF" do navegador).
// Na tela ele fica escondido: quem mostra é o CSS de impressão.
import { desenharGraficoNoPapel, formatarPorcentagem, obterResultado } from './resultado.js';
import { criarBlocosDeIndicadores } from './indicadores.js';
import { ajustarTexto } from './versao.js';

const elementos = {
  nomeCliente: document.querySelector('#nome-cliente'),
  resultado: document.querySelector('#resultado'),
  botaoImprimir: document.querySelector('#botao-imprimir'),
  nome: document.querySelector('#relatorio-nome'),
  data: document.querySelector('#relatorio-data'),
  introducao: document.querySelector('#relatorio-introducao'),
  indicadores: document.querySelector('#relatorio-indicadores'),
  tabela: document.querySelector('#relatorio-tabela'),
  grafico: document.querySelector('#relatorio-grafico'),
  resumos: document.querySelector('#relatorio-resumos'),
  importante: document.querySelector('#relatorio-importante'),
};

const TITULO_DA_PAGINA = document.title;

function criarElemento(etiqueta, texto) {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  return elemento;
}

function criarLinhaDaTabela(traco) {
  const linha = document.createElement('tr');
  linha.dataset.traco = traco.id;
  const nome = criarElemento('th', traco.nome);
  nome.scope = 'row';
  linha.append(
    nome,
    ...['voz', 'fase', 'recurso', 'dor'].map((campo) => criarElemento('td', ajustarTexto(traco[campo])))
  );
  return linha;
}

// Parágrafo com o título em negrito: "Necessidades: conexão, atenção..."
function criarParagrafoComTitulo(titulo, texto) {
  const paragrafo = document.createElement('p');
  paragrafo.append(criarElemento('strong', `${titulo}: `), texto);
  return paragrafo;
}

function criarResumo({ traco, porcentagem }) {
  const bloco = document.createElement('section');
  bloco.className = 'relatorio-traco';
  bloco.dataset.traco = traco.id;

  const titulo = traco.resumo ? `${traco.nome} — ${ajustarTexto(traco.resumo)}` : traco.nome;
  const cabecalho = document.createElement('div');
  cabecalho.className = 'relatorio-traco-cabecalho';
  cabecalho.append(criarElemento('h3', titulo), criarElemento('strong', formatarPorcentagem(porcentagem)));
  bloco.append(cabecalho);

  const partes = [
    ['Características e recursos', traco.caracteristicas],
    ['Necessidades', traco.necessidades],
    ['Pontos de atenção', traco.atencao],
  ];
  for (const [nome, texto] of partes) {
    if (texto) bloco.append(criarParagrafoComTitulo(nome, ajustarTexto(texto)));
  }
  if (traco.nota) {
    const nota = criarElemento('p', ajustarTexto(traco.nota));
    nota.className = 'relatorio-nota';
    bloco.append(nota);
  }
  return bloco;
}

function montarRelatorio(config, pontos) {
  const resultado = obterResultado(config, pontos);

  elementos.nome.textContent = elementos.nomeCliente.value.trim() || 'Análise Corporal';
  elementos.data.textContent = new Date().toLocaleDateString('pt-BR', { dateStyle: 'long' });

  elementos.introducao.replaceChildren(
    ...(config.introducao ?? []).map((paragrafo) => criarElemento('p', ajustarTexto(paragrafo)))
  );
  elementos.indicadores.replaceChildren(
    ...criarBlocosDeIndicadores(config, pontos, { comFormula: false })
  );
  elementos.tabela.replaceChildren(
    ...config.tracos.map((traco) => criarLinhaDaTabela(traco))
  );
  desenharGraficoNoPapel(elementos.grafico, resultado);
  elementos.resumos.replaceChildren(...resultado.map((item) => criarResumo(item)));

  elementos.importante.textContent = ajustarTexto(config.importante);
  elementos.importante.hidden = !config.importante;
}

// lerPontos é uma função que devolve os pontos do momento.
export function iniciarRelatorio(config, lerPontos) {
  elementos.botaoImprimir.addEventListener('click', () => window.print());

  // O navegador avisa antes de imprimir, pelo botão ou pelo atalho (Cmd+P).
  window.addEventListener('beforeprint', () => {
    const temResultado = !elementos.resultado.hidden;
    document.body.classList.toggle('imprimir-relatorio', temResultado);
    if (!temResultado) return; // sem resultado, imprime a tela normal

    montarRelatorio(config, lerPontos());
    // O título da página vira o nome sugerido para o arquivo PDF.
    const nome = elementos.nomeCliente.value.trim();
    if (nome) document.title = `${TITULO_DA_PAGINA} - ${nome}`;
  });

  window.addEventListener('afterprint', () => {
    document.body.classList.remove('imprimir-relatorio');
    document.title = TITULO_DA_PAGINA;
  });
}
