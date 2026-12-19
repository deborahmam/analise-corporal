// Tabela de lateralidade na tela de resultado (não vai para o PDF).
const tabela = document.querySelector('#resultado-lateralidade');
const linhas = document.querySelector('#lateralidade-linhas');
const aviso = document.querySelector('#lateralidade-vazia');

function criarLinha(parte, dados, tracos) {
  const linha = document.createElement('tr');
  const nome = document.createElement('th');
  nome.scope = 'row';
  nome.textContent = parte.nome;

  const lado = document.createElement('td');
  lado.textContent = dados.lado || 'Não informado';
  const traco = document.createElement('td');
  traco.textContent = tracos.find((item) => item.id === dados.traco)?.nome ?? 'Não informado';

  linha.append(nome, lado, traco);
  return linha;
}

// Só entram as regiões em que a lateralidade é evidente.
export function mostrarLateralidade(config, lateralidade) {
  const evidentes = config.partes.filter((parte) => lateralidade[parte.id]?.evidente === 'Sim');
  linhas.replaceChildren(
    ...evidentes.map((parte) => criarLinha(parte, lateralidade[parte.id], config.tracos))
  );
  tabela.hidden = evidentes.length === 0;
  aviso.hidden = evidentes.length > 0;
}
