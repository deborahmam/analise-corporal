// Versão feminina ou masculina dos textos, escolhida em "Informações da pessoa".

export function lerVersao() {
  return document.querySelector('input[name="versao-texto"]:checked')?.value;
}

// No JSON, {mesma|mesmo} guarda as duas formas: feminina | masculina.
export function ajustarTexto(texto = '', versao = lerVersao()) {
  return texto.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, feminina, masculina) =>
    versao === 'masculina' ? masculina : feminina
  );
}

export function aoMudarVersao(acao) {
  for (const opcao of document.querySelectorAll('input[name="versao-texto"]')) {
    opcao.addEventListener('change', acao);
  }
}
