// Busca a configuração do método.
// Tenta config/real.json; se não existir, usa config/exemplo.json.
async function carregarConfiguracao() {
  let respostaReal = null;

  try {
    respostaReal = await fetch('config/real.json');
  } catch (erro) {
    // Falha de rede: seguimos para o exemplo.
  }

  if (respostaReal && respostaReal.ok) {
    // Se o real.json existe mas tem erro de escrita, queremos ver o erro
    // em vez de cair escondido no exemplo.
    return { dados: await respostaReal.json(), origem: 'real' };
  }

  const respostaExemplo = await fetch('config/exemplo.json');
  if (!respostaExemplo.ok) {
    throw new Error('Não foi possível carregar config/exemplo.json');
  }
  return { dados: await respostaExemplo.json(), origem: 'exemplo' };
}

async function iniciar() {
  const status = document.querySelector('#status-config');

  try {
    const { origem } = await carregarConfiguracao();
    status.textContent = `Configuração carregada: ${origem}`;
  } catch (erro) {
    status.textContent = 'Erro ao carregar a configuração. Abra o projeto pelo Live Server.';
    status.classList.add('erro');
    console.error(erro);
  }
}

iniciar();
