// Guarda os dados no próprio navegador (localStorage). Nada vai para a internet.
// O localStorage só aceita texto, por isso o JSON.stringify e o JSON.parse.
const CHAVE_RASCUNHO = 'analise-corporal:rascunho';
const CHAVE_ANALISES = 'analise-corporal:analises';
const CHAVE_COPIA = 'analise-corporal:ultima-copia';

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

// Data da última cópia de segurança
export const lerDataDaCopia = () => ler(CHAVE_COPIA);
export const gravarDataDaCopia = (data) => gravar(CHAVE_COPIA, data);

// Se a lista guardada estiver danificada, dá erro em vez de devolver uma lista
// vazia: assim nunca gravamos por cima do que ainda pode ser recuperado.
export function lerAnalises() {
  const lista = ler(CHAVE_ANALISES) ?? [];
  if (!Array.isArray(lista)) throw new Error('Lista de análises danificada');
  return lista;
}

// Troca a lista inteira (usada ao restaurar uma cópia).
export const gravarLista = (lista) => gravar(CHAVE_ANALISES, lista);

// Coloca a análise na lista. Se o id já existe, troca a antiga pela nova.
export function gravarAnalise(analise) {
  const outras = lerAnalises().filter((item) => item.id !== analise.id);
  gravarLista([analise, ...outras]);
}

export function excluirAnalise(id) {
  gravarLista(lerAnalises().filter((item) => item.id !== id));
}
