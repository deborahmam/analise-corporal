// Foto de rosto da cliente.
// A foto só aparece na tela: não é salva nem enviada para lugar nenhum.
const botaoEscolher = document.querySelector('#botao-escolher-foto');
const entradaArquivo = document.querySelector('#arquivo-foto');
const imagem = document.querySelector('#foto-cliente');
const textoVazio = document.querySelector('#foto-vazia');
const botaoAmpliar = document.querySelector('#botao-ampliar-foto');
const dialogo = document.querySelector('#dialogo-foto');
const imagemAmpliada = document.querySelector('#foto-ampliada');
const botaoFechar = document.querySelector('#botao-fechar-foto');

let enderecoAtual = null;

// Tira a foto da tela, ao trocar de análise.
export function limparFoto() {
  if (enderecoAtual) URL.revokeObjectURL(enderecoAtual);
  enderecoAtual = null;
  entradaArquivo.value = ''; // permite escolher o mesmo arquivo de novo
  imagem.removeAttribute('src');
  imagemAmpliada.removeAttribute('src');
  imagem.hidden = true;
  textoVazio.hidden = false;
  botaoAmpliar.hidden = true;
  botaoEscolher.textContent = 'Escolher foto';
}

export function iniciarFoto() {
  // O campo de arquivo fica escondido; o botão abre a janela de escolha.
  botaoEscolher.addEventListener('click', () => entradaArquivo.click());

  entradaArquivo.addEventListener('change', () => {
    const arquivo = entradaArquivo.files[0];
    if (!arquivo) return;

    // Cria um endereço temporário para a foto, que só vale nesta página.
    // Antes, libera o endereço da foto anterior.
    if (enderecoAtual) URL.revokeObjectURL(enderecoAtual);
    enderecoAtual = URL.createObjectURL(arquivo);

    imagem.src = enderecoAtual;
    imagemAmpliada.src = enderecoAtual;
    imagem.hidden = false;
    textoVazio.hidden = true;
    botaoAmpliar.hidden = false;
    botaoEscolher.textContent = 'Trocar foto';
  });

  // showModal abre a janela por cima da página; a tecla Esc já fecha.
  botaoAmpliar.addEventListener('click', () => dialogo.showModal());
  botaoFechar.addEventListener('click', () => dialogo.close());

  // Fecha ao clicar no fundo escuro, fora da foto.
  dialogo.addEventListener('click', (evento) => {
    if (evento.target === dialogo) dialogo.close();
  });
}
