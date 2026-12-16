// Teclado nas abas (padrão de acessibilidade para abas):
// setas esquerda/direita, Home e End passam de uma aba para outra.
// - ativarAoMover = true: a aba já abre ao chegar nela (abas dos traços).
// - ativarAoMover = false: só move o foco; Enter ou espaço abrem (abas das regiões).
export function ativarSetasNasAbas(lista, aoEscolher, ativarAoMover) {
  lista.addEventListener('keydown', (evento) => {
    const abas = [...lista.querySelectorAll('[role="tab"]')];
    const atual = abas.indexOf(document.activeElement);
    if (atual === -1) return;

    let novo = null;
    if (evento.key === 'ArrowRight') novo = (atual + 1) % abas.length;
    if (evento.key === 'ArrowLeft') novo = (atual - 1 + abas.length) % abas.length;
    if (evento.key === 'Home') novo = 0;
    if (evento.key === 'End') novo = abas.length - 1;
    if (novo === null) return;

    evento.preventDefault();
    abas[novo].focus();
    if (ativarAoMover) aoEscolher(abas[novo].dataset.id);
  });
}

// Marca qual aba está aberta. Só a aba aberta entra na ordem do Tab.
export function marcarAbaAberta(lista, idAberto) {
  for (const aba of lista.querySelectorAll('[role="tab"]')) {
    const aberta = aba.dataset.id === idAberto;
    aba.setAttribute('aria-selected', String(aberta));
    aba.tabIndex = aberta ? 0 : -1;
  }
}
