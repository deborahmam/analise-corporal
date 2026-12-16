# Painel de análise corporal

Painel para uma analista corporal pontuar 5 traços (Esquizoide, Oral,
Psicopata, Masoquista, Rígido) em 6 partes do corpo (Cabeça, Olhos, Boca,
Tronco, Quadril, Pernas), ver as porcentagens em gráfico e gerar um PDF.

## Quem está programando
- Sou iniciante em front-end: terminei JavaScript e estou montando meu primeiro projeto de portfólio.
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
  O número fica em js/anamnese.js.
- Futuro: publicar o projeto (GitHub Pages) para a cliente receber o link.
- Futuro (talvez): guardar as anamneses num serviço. São dados de saúde (LGPD).
- Painel (index.html): no topo, bloco que abre e fecha com o nome da cliente
  e as anotações da anamnese (a analista digita o que for relevante).
- Pontuação por etapas: uma parte do corpo por tela. Em cada parte, cada traço
  mostra o guia e uma caixinha de 0 a 10. O guia tem três camadas:
  guia[parte][traco] = { formato, sensacao, expressao } ("formato" = o que observar).
  "Próxima" só funciona quando a parte soma 10; "Anterior" sempre funciona.
- O método não tem faixas.
- Gráfico de barras VERTICAIS (Chart.js) com a porcentagem de cada traço,
  da maior para a menor, com o número escrito em cima de cada barra.
  Uma cor por traço, no campo "cor" de cada traço no JSON.
- Uma análise por vez: nada é salvo, ao fechar a página os dados somem.
- Resultado: descrição de cada traço, em ordem da maior para a menor porcentagem.
- Empate de porcentagem: segue a ordem fixa Esquizoide, Oral, Psicopata, Masoquista, Rígido.
- PDF de dois jeitos: botão de imprimir (CSS de impressão, "Salvar como PDF")
  e botão de baixar direto com jsPDF.
- Para testar, abrir com a extensão Live Server do VS Code (o fetch do JSON não funciona abrindo o arquivo direto).

## Nunca
- Nunca copie textos reais do método para o código ou para o exemplo.json.
  O exemplo.json usa só textos de exemplo.
- Nunca use nomes ou dados de clientes reais. Use clientes fictícios.
- Nunca adicione config/real.json ao Git.
