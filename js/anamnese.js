// O número real fica em config/contato.json, fora do Git:
//   { "whatsapp": "55DDDNUMERO" }   (55 + DDD + número, só dígitos)
// Sem esse arquivo (como no GitHub Pages), usa um número fictício e mostra
// o aviso de demonstração, para ninguém mandar respostas reais por engano.
const NUMERO_FICTICIO = '5500000000000';

async function carregarNumero() {
  try {
    const resposta = await fetch('config/contato.json');
    if (!resposta.ok) return null;
    const { whatsapp } = await resposta.json();
    return /^\d{12,13}$/.test(whatsapp) ? whatsapp : null;
  } catch (erro) {
    return null; // sem o arquivo ou com erro de escrita: fica a demonstração
  }
}

const numeroReal = await carregarNumero();
const NUMERO_WHATSAPP = numeroReal ?? NUMERO_FICTICIO;
document.querySelector('#aviso-demonstracao').hidden = Boolean(numeroReal);

const formulario = document.querySelector('#form-anamnese');
const perguntaGestante = document.querySelector('#pergunta-gestante');
const aviso = document.querySelector('#aviso-envio');

// Mostra ou esconde um bloco.
// Bloco desativado (disabled) não é conferido pelo navegador nem entra na mensagem.
function mostrarBloco(bloco, mostrar) {
  bloco.hidden = !mostrar;
  bloco.disabled = !mostrar;
}

// Atualiza o que aparece na tela de acordo com as respostas.
function atualizarTela() {
  const campos = formulario.elements;

  mostrarBloco(perguntaGestante, campos.sexo.value === 'Feminino');

  for (const detalhes of formulario.querySelectorAll('[data-detalhes]')) {
    const nomePergunta = detalhes.dataset.detalhes;
    mostrarBloco(detalhes, campos[nomePergunta].value === 'Sim');
  }
}

// Junta as respostas num texto para o WhatsApp.
// No WhatsApp, *texto* aparece em negrito.
function montarMensagem() {
  const campos = formulario.elements;

  const linhas = [
    '*Anamnese – Análise Corporal*',
    '',
    `*Nome:* ${campos.nome.value.trim()}`,
    `*Idade:* ${campos.idade.value}`,
    `*Sexo:* ${campos.sexo.value}`,
  ];

  for (const pergunta of formulario.querySelectorAll('.pergunta')) {
    if (pergunta.disabled) continue; // pergunta escondida (ex.: gestante)

    const resposta = campos[pergunta.dataset.pergunta].value;
    linhas.push('', `*${pergunta.dataset.titulo}:* ${resposta}`);

    const detalhes = pergunta.querySelector('[data-detalhes]');
    if (!detalhes || detalhes.disabled) continue;

    for (const campo of detalhes.querySelectorAll('input, textarea')) {
      const valor = campo.value.trim();
      if (valor) {
        linhas.push(`• ${campo.labels[0].textContent.trim()} ${valor}`);
      }
    }
  }

  const observacoes = campos.observacoes.value.trim();
  if (observacoes) {
    linhas.push('', `*Observações:* ${observacoes}`);
  }

  // Lembra a cliente de mandar as fotos e o vídeo logo depois
  linhas.push('', 'A seguir, envio as fotos e o vídeo conforme as orientações.');

  return linhas.join('\n');
}

// O "submit" só acontece se os campos obrigatórios estiverem preenchidos.
function enviarPeloWhatsApp(evento) {
  evento.preventDefault(); // não recarrega a página

  const texto = encodeURIComponent(montarMensagem());
  const link = `https://wa.me/${NUMERO_WHATSAPP}?text=${texto}`;

  window.open(link, '_blank', 'noopener');

  // Plano B, caso o navegador bloqueie a nova aba.
  aviso.innerHTML = '';
  aviso.append('Abrimos o WhatsApp com suas respostas. Falta só tocar em enviar. ');
  const linkReserva = document.createElement('a');
  linkReserva.href = link;
  linkReserva.target = '_blank';
  linkReserva.rel = 'noopener';
  linkReserva.textContent = 'Se não abriu, toque aqui.';
  aviso.append(linkReserva);
}

formulario.addEventListener('change', atualizarTela);
formulario.addEventListener('submit', enviarPeloWhatsApp);
atualizarTela();
