// Número da analista no formato internacional: 55 + DDD + número, só dígitos.
const NUMERO_WHATSAPP = '5500000000000';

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
