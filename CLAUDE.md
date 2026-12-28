# Painel de análise corporal

Painel para uma analista corporal pontuar 5 traços (Esquizoide, Oral,
Psicopata, Masoquista, Rígido) em 6 partes do corpo (Cabeça, Olhos, Boca,
Tronco, Quadril, Pernas), ver as porcentagens em gráfico e gerar um PDF.

## Quem está programando
- Sou iniciante em front-end: terminei JavaScript e este é um projeto do meu portfólio.
- Explique cada mudança em português simples antes de aplicar.
- Faça uma etapa por vez e pare para eu testar.

## Regras de código
- Só HTML, CSS e JavaScript puro. Sem frameworks e sem npm.
- Chart.js e jsPDF entram por CDN, com tags script no index.html.
- JavaScript em módulos (type="module"), com nomes de variáveis e funções em português.
- Comentários curtos em português nas partes menos óbvias.
- HTML semântico e acessível: label em todo campo, botões de verdade, contraste bom.
- Mobile first: funcionar bem no celular.

## Regras do método
- Em cada parte do corpo, os pontos dos 5 traços somam exatamente 10.
- Cada traço recebe de 0 a 10, só números inteiros.
- Porcentagem de cada traço = total do traço / 60 x 100.
- Os textos do método vêm de config/real.json (se existir) ou config/exemplo.json.

## Decisões do projeto
- Anamnese: quem preenche é a própria cliente (no celular ou no computador).
  Campos: nome, idade, perguntas de anamnese e observações da cliente.
  As perguntas são da analista (não são do método) e podem ficar no código.
  Cada pergunta tem Sim/Não; no "Sim" aparecem os campos de detalhe.
  A pergunta de gestante só aparece para mulheres.
  A anamnese serve de guia para a analista e NÃO entra no PDF.
- A anamnese fica em anamnese.html (separada do painel, que é o index.html).
  A cliente envia pelo botão "Enviar pelo WhatsApp" (link wa.me com o texto pronto).
  O número real fica em config/contato.json ({"whatsapp": "55..."}), fora do Git.
  Sem o arquivo (GitHub Pages), usa um número fictício e mostra "versão de
  demonstração". A anamnese real para as clientes fica fora do GitHub (ex.: VPS).
- Antes do botão de envio, o cartão "Fotos e vídeo" (6 fotos do rosto, 4 do corpo, imagens de modelo em img/ + vídeo do rosto:
  sério 5 s, sorrindo 5 s, sério). Texto da analista, não do método. A cliente
  manda as fotos e o vídeo na mesma conversa (o link wa.me só leva texto), e a
  mensagem termina lembrando disso.
- Anamnese real publicada no Netlify (pasta anamnese-publicar/ e o .zip, fora do Git).
  A VPS não é usada: o CRM OilHub está no ar lá.
- Painel: botão "Colar anamnese do WhatsApp" (js/colar-anamnese.js) lê a mensagem
  e preenche nome, versão do texto e campos da anamnese. Perguntas pelo número
  (1. a 7.). A idade vai na primeira linha de Observações. Pergunta antes de
  substituir outra cliente aberta. Se o formato da mensagem mudar, ajustar os dois.
- Futuro: publicar o projeto (GitHub Pages) para a cliente receber o link.
- Futuro (talvez): guardar as anamneses num serviço. São dados de saúde (LGPD).
- Painel (index.html), estrutura do layout da analista: topo com a marca
  (sinal "A" + "Análise Corporal"), abertura, cartão "Informações da pessoa"
  (nome + um campo por assunto da anamnese, a analista digita o que for
  relevante) e cartão "Foto de rosto" (só na tela, não é salva nem enviada).
- Topo: estado do rascunho e "Salvar análise". "Voltar" fica escondido (hidden)
  até existirem outras telas.
- Menu (barra lateral) só quando houver outras telas.
- Pontuação em abas (mesma tela no computador e no celular):
  abas das regiões > cartão da região > abas dos traços > bloco com 3 caixas
  (O que observar, Sensação, Expressão) > grade com as 5 notas > soma > botão.
  O guia tem três camadas: guia[parte][traco] = { formato, sensacao, expressao }.
- Navegação entre regiões (abas, Anterior e Próxima, sempre ativos):
  região vazia (tudo 0) ou completa (soma 10) deixa sair para qualquer região;
  região começada e sem soma 10 abre o painel de revisão e não deixa sair.
  "Ver resultado" só abre com todas as regiões completas.
- Lateralidade em Olhos, Boca e Tronco ("lateralidade": true no JSON):
  é evidente? (Sim/Não) > qual lado? (Direito/Esquerdo) > qual traço?
- Não existe campo "Observações da analista" por região.
- Mapa de Caracteres (js/mapa.js): ao lado do cartão a partir de 1200px.
  Ordem fixa E, O, P, M, R. Conta só as regiões completas (soma 10).
  Porcentagem sempre sobre 60, igual ao resultado final.
- Os 5 traços NÃO têm faixas. Faixas (Super baixa, Baixa, Moderada, Alta,
  Super alta) existem só nos indicadores extras (ex.: ambição, dependência
  emocional).
- Polaridades em ordem de porcentagem, a maior primeiro ("ordenar": true no JSON).
- Indicadores extras: nomes, pesos e limites das faixas ficam no JSON
  ("indicadores" e "faixas"); as fórmulas reais só no real.json.
  Sem arredondar no meio: a faixa usa o valor exato, só a exibição arredonda.
  "invertido": true troca só a cor (quanto maior, pior), não o nome da faixa.
  Cor da faixa só no quadradinho (--faixa-* do CSS), com o nome sempre escrito.
- Gráfico de barras VERTICAIS (Chart.js) com a porcentagem de cada traço,
  da maior para a menor, com o número escrito em cima de cada barra.
  Cores dos traços nas variáveis --trait-* do CSS (não no JSON).
- Salvar: tudo fica no navegador (localStorage), nada vai para a internet.
  Rascunho automático a cada mudança + "Salvar análise" na lista "Análises salvas".
  Guarda nome, versão, anamnese, notas e lateralidade. A foto NÃO é salva e some
  ao trocar de análise. Só se salva com o nome preenchido.
- Cópia de segurança (js/copia.js): arquivo analises-AAAA-MM-DD.json, sem senha.
  Restaurar junta com a lista, sem apagar; na repetida, fica a salva por último.
  Esses arquivos têm dados de clientes: nunca vão para o Git (.gitignore).
- Resultado: descrição de cada traço, em ordem da maior para a menor porcentagem.
- Empate de porcentagem: segue a ordem fixa Esquizoide, Oral, Psicopata, Masoquista, Rígido.
- PDF de dois jeitos: botão de imprimir (CSS de impressão, "Salvar como PDF")
  e botão de baixar direto com jsPDF.
- Ordem do PDF: introdução > indicadores (sem a fórmula) > tabela dos 5 traços (voz, fase, recurso, dor) >
  gráfico > resumo de cada traço (resumo, características, necessidades,
  atenção, nota), da maior para a menor porcentagem > texto "importante".
  Os textos só aparecem no PDF, não no painel.
- PDF pela impressão: js/relatorio.js preenche o #relatorio (escondido na tela).
  Falta o botão de baixar direto com jsPDF.
- Lateralidade no resultado: só na tela (js/lateralidade.js), só as regiões em
  que é evidente. Não vai para o PDF.
- Textos em duas versões, feminina e masculina, escolhidas em
  "Informações da pessoa". No JSON: {feminino|masculino}, ex.: {mesma|mesmo}.
- Não vai existir traço com 0%: o PDF mostra sempre os 5 traços.
- Para testar, abrir com a extensão Live Server do VS Code (o fetch do JSON não funciona abrindo o arquivo direto).

## Visual
- Guia completo em docs/guia-visual.md (fora do Git). Siga o guia, mas as
  decisões da analista acima valem mais que ele.
- Sóbrio, azul-marinho e areia. Títulos em Cormorant Garamond (serifa só de
  20px para cima), texto em Source Sans 3. Nenhum texto abaixo de 13px.
- Use só as variáveis do :root em css/style.css. Nada de cor, espaço ou canto solto.
- A cor do traço entra só como borda, filete ou barra (atributo data-traco).
  Texto e letras dos traços sempre em --ink.
- Dourado --gold-500 nunca como texto pequeno; texto dourado usa --gold-700.
- Um botão primário por tela. Foco sempre visível. Contraste de texto de pelo menos 4,5:1.
- O gráfico sempre mostra o nome e o valor de cada traço, além da cor.
- Pontos de quebra: barra lateral fixa a partir de 960px, mapa ao lado a partir
  de 1200px, anamnese e foto lado a lado a partir de 1100px, uma coluna até 679px.

## Próximas etapas (combinadas com a analista)
- Feitas: A (visual), B (topo, anamnese, foto), C (abas, notas, revisão,
  lateralidade), D (Mapa de Caracteres).
- Menu (barra lateral) quando houver outras telas.
- E: lateralidade e indicadores no resultado, indicadores no PDF.
- Feito: salvar análises no navegador e cópia de segurança em arquivo.

## Nunca
- Nunca copie textos reais do método para o código ou para o exemplo.json.
  O exemplo.json usa só textos de exemplo.
- Nunca use nomes ou dados de clientes reais. Use clientes fictícios.
- Nunca adicione config/real.json nem config/contato.json ao Git.
- Nunca escreva o número de WhatsApp real no código.
- Nunca coloque o nome da analista no projeto (nem no topo, nem no título).
