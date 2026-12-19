// Cópia de segurança: baixa as análises num arquivo e traz de volta.
import * as armazenamento from './armazenamento.js';

const TIPO_DO_ARQUIVO = 'analise-corporal-copia'; // identifica os nossos arquivos

const $ = (seletor) => document.querySelector(seletor);

const elementos = {
  botaoBaixar: $('#botao-baixar-copia'),
  botaoRestaurar: $('#botao-restaurar-copia'),
  arquivo: $('#arquivo-copia'),
  ultima: $('#copia-ultima'),
  mensagem: $('#copia-mensagem'),
};

function mostrarMensagem(texto, erro = false) {
  elementos.mensagem.textContent = texto;
  elementos.mensagem.classList.toggle('erro', erro);
}

// ---------- Baixar ----------

// Data de hoje como 2026-12-19, para o nome do arquivo (sv-SE usa esse formato).
function dataParaNome() {
  return new Date().toLocaleDateString('sv-SE');
}

function baixar() {
  try {
    const criadaEm = new Date().toISOString();
    const analises = armazenamento.lerAnalises();
    const conteudo = JSON.stringify({ tipo: TIPO_DO_ARQUIVO, formato: 1, criadaEm, analises }, null, 2);

    // Cria um arquivo na memória e "clica" num link para baixá-lo.
    const endereco = URL.createObjectURL(new Blob([conteudo], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = endereco;
    link.download = `analises-${dataParaNome()}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(endereco), 10000);

    armazenamento.gravarDataDaCopia(criadaEm);
    mostrarMensagem('Cópia enviada para a pasta de downloads.');
    atualizarLembrete(analises);
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('Não foi possível baixar a cópia.', true);
  }
}

// ---------- Restaurar ----------

function analiseValida(analise) {
  return typeof analise?.id === 'string'
    && typeof analise.nome === 'string'
    && !Number.isNaN(Date.parse(analise.salvaEm))
    && typeof analise.pontos === 'object' && analise.pontos !== null;
}

// Lê o texto do arquivo e devolve as análises. Se algo estiver errado, dá erro
// e nada é alterado na lista.
export function lerCopia(texto) {
  const copia = JSON.parse(texto);
  if (copia?.tipo !== TIPO_DO_ARQUIVO || !Array.isArray(copia.analises) || !copia.analises.every(analiseValida)) {
    throw new Error('O arquivo não é uma cópia válida');
  }
  return copia.analises;
}

// Junta as duas listas. A mesma análise nos dois lugares: fica a salva por último.
export function juntarAnalises(atuais, daCopia) {
  const porId = new Map(atuais.map((analise) => [analise.id, analise]));
  const atualizadas = [];
  let novas = 0;

  for (const analise of daCopia) {
    const atual = porId.get(analise.id);
    if (atual && Date.parse(atual.salvaEm) >= Date.parse(analise.salvaEm)) continue;
    if (atual) atualizadas.push(analise);
    else novas += 1;
    porId.set(analise.id, analise);
  }

  const lista = [...porId.values()].sort((a, b) => Date.parse(b.salvaEm) - Date.parse(a.salvaEm));
  return { lista, novas, atualizadas };
}

async function restaurar(aoRestaurar) {
  const arquivo = elementos.arquivo.files[0];
  if (!arquivo) return;

  let daCopia;
  try {
    daCopia = lerCopia(await arquivo.text());
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('Este arquivo não é uma cópia válida. Nada foi alterado.', true);
    return;
  } finally {
    elementos.arquivo.value = ''; // permite escolher o mesmo arquivo de novo
  }

  try {
    const { lista, novas, atualizadas } = juntarAnalises(armazenamento.lerAnalises(), daCopia);
    armazenamento.gravarLista(lista);
    aoRestaurar(atualizadas);
    mostrarMensagem(
      novas + atualizadas.length === 0
        ? 'A lista já estava em dia com a cópia.'
        : `Cópia restaurada. Novas: ${novas}. Atualizadas: ${atualizadas.length}.`
    );
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('Não foi possível restaurar a cópia.', true);
  }
}

// ---------- Lembrete ----------

export function atualizarLembrete(analises) {
  elementos.botaoBaixar.disabled = analises.length === 0;

  const ultima = armazenamento.lerDataDaCopia();
  const semCopia = analises.filter((analise) => !ultima || analise.salvaEm > ultima).length;

  const partes = [ultima
    ? `Última cópia: ${new Date(ultima).toLocaleDateString('pt-BR')}.`
    : 'Nenhuma cópia de segurança feita ainda.'];
  if (ultima && semCopia > 0) {
    partes.push(semCopia === 1 ? '1 análise salva depois dela.' : `${semCopia} análises salvas depois dela.`);
  }
  elementos.ultima.textContent = partes.join(' ');
  elementos.ultima.classList.toggle('copia-pendente', semCopia > 0);
}

export function iniciarCopia(aoRestaurar) {
  elementos.botaoBaixar.addEventListener('click', baixar);
  elementos.botaoRestaurar.addEventListener('click', () => elementos.arquivo.click());
  elementos.arquivo.addEventListener('change', () => restaurar(aoRestaurar));
}
