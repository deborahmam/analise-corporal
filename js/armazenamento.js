// Guarda os dados no próprio navegador (localStorage). Nada vai para a internet.
// O localStorage só aceita texto, por isso o JSON.stringify e o JSON.parse.
const CHAVE_RASCUNHO = 'analise-corporal:rascunho';
const CHAVE_ANALISES = 'analise-corporal:analises';

function ler(chave) {
  const texto = localStorage.getItem(chave);
  return texto === null ? null : JSON.parse(texto);
}

function gravar(chave, dados) {
  localStorage.setItem(chave, JSON.stringify(dados));
}

export const lerRascunho = () => ler(CHAVE_RASCUNHO);
export const gravarRascunho = (analise) => gravar(CHAVE_RASCUNHO, analise);
export const apagarRascunho = () => localStorage.removeItem(CHAVE_RASCUNHO);

// Se a lista guardada estiver danificada, dá erro em vez de devolver uma lista
// vazia: assim nunca gravamos por cima do que ainda pode ser recuperado.
export function lerAnalises() {
  const lista = ler(CHAVE_ANALISES) ?? [];
  if (!Array.isArray(lista)) throw new Error('Lista de análises danificada');
  return lista;
}

// Coloca a análise na lista. Se o id já existe, troca a antiga pela nova.
export function gravarAnalise(analise) {
  const outras = lerAnalises().filter((item) => item.id !== analise.id);
  gravar(CHAVE_ANALISES, [analise, ...outras]);
}

export function excluirAnalise(id) {
  gravar(CHAVE_ANALISES, lerAnalises().filter((item) => item.id !== id));
}
