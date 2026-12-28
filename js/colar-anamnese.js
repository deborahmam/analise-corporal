// Botão "Colar anamnese do WhatsApp": lê a mensagem que a cliente mandou
// (montada pelo js/anamnese.js) e preenche os campos de "Informações da pessoa".
// Tudo acontece só no navegador.

const $ = (seletor) => document.querySelector(seletor);

// Número da pergunta na mensagem > campo do painel.
// Pelo número, a leitura continua funcionando se o título da pergunta mudar.
const CAMPO_DA_PERGUNTA = {
  1: 'anamnese-procedimentos',
  2: 'anamnese-oculos',
  3: 'anamnese-aparelho',
  4: 'anamnese-facetas',
  5: 'anamnese-peso',
  6: 'anamnese-atividade',
  7: 'anamnese-gestante',
};

// Tira os asteriscos do negrito e, se a linha veio com data e nome
// do WhatsApp (ex.: "[15:30, 28/12/2026] Maria: "), tira isso também.
function limparLinha(linha) {
  return linha
    .replace(/^\[[^\]]*\d[^\]]*\]\s*[^:]*:\s*/, '')
    .replaceAll('*', '')
    .trim();
}

// Lê a mensagem e devolve o que encontrou. Não mexe na tela.
export function lerMensagem(texto) {
  const lido = { nome: '', idade: '', sexo: '', respostas: {}, observacoes: [] };
  let atual = null; // onde vão as linhas seguintes: { tipo, id }

  for (const linhaOriginal of texto.split(/\r?\n/)) {
    const linha = limparLinha(linhaOriginal);
    if (!linha) continue;

    // Cabeçalho e lembrete final não são respostas
    if (/^Anamnese\s*[–-]/i.test(linha) || /^A seguir, envio/i.test(linha)) {
      atual = null;
      continue;
    }

    const dado = linha.match(/^(Nome|Idade|Sexo|Observações)\s*:\s*(.*)$/i);
    if (dado) {
      const chave = dado[1].toLowerCase();
      const valor = dado[2].trim();
      if (chave === 'observações') {
        if (valor) lido.observacoes.push(valor);
        atual = { tipo: 'observacoes' };
      } else {
        lido[chave] = valor;
        atual = null;
      }
      continue;
    }

    // Ex.: "5. Mudança de peso (mais de 20 kg): Sim"
    const pergunta = linha.match(/^(\d+)\.\s*[^:]*:\s*(.*)$/);
    if (pergunta && CAMPO_DA_PERGUNTA[pergunta[1]]) {
      const id = CAMPO_DA_PERGUNTA[pergunta[1]];
      lido.respostas[id] = [pergunta[2].trim()];
      atual = { tipo: 'pergunta', id };
      continue;
    }

    // Detalhe do "Sim" (começa com •) ou continuação das observações
    if (atual?.tipo === 'pergunta') {
      lido.respostas[atual.id].push(linha.replace(/^[•\-]\s*/, ''));
    } else if (atual?.tipo === 'observacoes') {
      lido.observacoes.push(linha);
    }
  }

  return lido;
}

export function iniciarColarAnamnese() {
  const botaoAbrir = $('#botao-colar-anamnese');
  const dialogo = $('#dialogo-colar');
  const caixa = $('#texto-colado');
  const mensagem = $('#colar-mensagem');
  const aviso = $('#colar-aviso');
  const campoNome = $('#nome-cliente');

  botaoAbrir.addEventListener('click', () => {
    caixa.value = '';
    mensagem.textContent = '';
    dialogo.showModal();
    caixa.focus();
  });

  // Digitar na caixa não é mudança na análise: não dispara o rascunho
  caixa.addEventListener('input', (evento) => evento.stopPropagation());

  $('#botao-cancelar-colar').addEventListener('click', () => dialogo.close());

  $('#botao-preencher').addEventListener('click', () => {
    const lido = lerMensagem(caixa.value);
    const achouPerguntas = Object.keys(lido.respostas).length > 0;

    if (!lido.nome && !achouPerguntas) {
      mensagem.textContent =
        'Não encontrei a anamnese nesse texto. Copie a mensagem inteira que a cliente mandou.';
      return;
    }

    // Evita misturar duas clientes na mesma análise
    const nomeAberto = campoNome.value.trim();
    if (nomeAberto && lido.nome && nomeAberto !== lido.nome) {
      const continuar = window.confirm(
        `A análise aberta é de "${nomeAberto}". Para uma cliente nova, cancele e clique antes em "Nova análise".\n\nSubstituir mesmo assim?`
      );
      if (!continuar) return;
    }

    if (lido.nome) campoNome.value = lido.nome;

    // Sexo da anamnese > versão dos textos
    const versao = { feminino: 'feminina', masculino: 'masculina' }[lido.sexo.toLowerCase()];
    if (versao) {
      const opcao = $(`input[name="versao-texto"][value="${versao}"]`);
      opcao.checked = true;
      opcao.dispatchEvent(new Event('change', { bubbles: true }));
    }

    // Cada pergunta: "Sim" ou "Não" e, embaixo, os detalhes
    for (const id of Object.values(CAMPO_DA_PERGUNTA)) {
      $(`#${id}`).value = (lido.respostas[id] ?? []).join('\n');
    }

    // O painel não tem campo de idade: ela entra na primeira linha das observações
    const observacoes = [...lido.observacoes];
    if (lido.idade) observacoes.unshift(`Idade: ${lido.idade}`);
    $('#anamnese-observacoes').value = observacoes.join('\n');

    // Avisa o rascunho automático de que os campos mudaram
    campoNome.dispatchEvent(new Event('input', { bubbles: true }));

    dialogo.close();
    $('#area-anamnese').open = true; // abre a anamnese para revisar
    aviso.textContent = `Anamnese de ${lido.nome || 'cliente sem nome'} preenchida. Revise os campos abaixo.`;
    campoNome.focus();
  });
}
