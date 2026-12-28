# Painel de Análise Corporal

Aplicação web para apoiar uma analista corporal no atendimento: a cliente responde uma anamnese pelo celular, e a analista pontua cinco traços de caráter em seis partes do corpo, vê as porcentagens em gráfico e gera um relatório em PDF.

Feito só com **HTML, CSS e JavaScript puro**, sem frameworks e sem etapa de build. Projeto do meu portfólio em front-end, criado a partir de um problema real do meu trabalho como analista corporal.

**Ver online:** [painel](https://deborahmam.github.io/analise-corporal/) · [anamnese](https://deborahmam.github.io/analise-corporal/anamnese.html)

![Pontuação por região, com o Mapa de Caracteres ao lado](img/painel.png)

![Resultado com o gráfico de barras e os totais por traço](img/resultado.png)

> A versão publicada usa apenas **textos de exemplo**. Os textos reais do método ficam fora do repositório.

## Funcionalidades

### Anamnese (`anamnese.html`)
- Formulário para a cliente, pensado para o celular.
- Perguntas de Sim/Não; os campos de detalhe só aparecem no "Sim".
- A pergunta de gestante aparece só para quem marca "Feminino".
- Orientações de fotos e vídeo antes do envio.
- Envio pelo WhatsApp com a mensagem já formatada (link `wa.me`). Nenhum dado passa por servidor.
- O número de destino fica em `config/contato.json`, fora do repositório. Sem ele, a página funciona como demonstração, com um número fictício.

### Painel da analista (`index.html`)
- **Colar anamnese:** a analista cola a mensagem do WhatsApp e o painel preenche os dados da cliente sozinho.
- **Pontuação em abas:** seis regiões do corpo e, em cada uma, cinco traços, com o guia de observação de cada combinação.
- **Regra da soma:** cada região distribui exatamente 10 pontos. Se a soma não fecha, um painel de revisão impede de seguir.
- **Mapa de Caracteres:** porcentagens parciais ao lado do cartão, atualizadas a cada região completa.
- **Resultado:** gráfico de barras verticais (Chart.js), indicadores com faixas de cor e tabela de lateralidade.
- **Relatório em PDF** pelo "Salvar como PDF" do navegador, com CSS de impressão.
- **Textos em duas versões**, feminina e masculina.
- **Salvamento no navegador** (`localStorage`): rascunho automático, lista de análises e cópia de segurança em arquivo JSON.

## Tecnologias e decisões

- **JavaScript em módulos** (`type="module"`), separando as contas (`calculos.js`) da tela.
- **Sem dependências instaladas:** o Chart.js entra por CDN.
- **Conteúdo separado do código:** os textos e as fórmulas vêm de um JSON. O código só conhece a estrutura.
- **Acessibilidade:** abas com ARIA e navegação por setas, `label` em todo campo, foco visível, `role="status"` para avisos e respeito a `prefers-reduced-motion`.
- **Mobile first,** com pontos de quebra em 680, 1100 e 1200 px.
- **Privacidade:** nada é enviado para servidor; a foto de rosto aparece só na tela e não é salva.
- **Conferência das contas:** durante o desenvolvimento, um script comparou o resultado dos indicadores com as fórmulas originais em todas as combinações possíveis de totais. Esse script não está no repositório porque usa as fórmulas reais do método.

## Como foi feito

Desenvolvido com apoio de IA. O levantamento do problema, as regras e as decisões são meus, assim como a revisão e os testes.

## Como rodar no computador

1. Baixe o projeto:
   ```bash
   git clone https://github.com/deborahmam/analise-corporal.git
   ```
2. Abra a pasta no VS Code e clique em **Go Live** (extensão [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)).

O painel precisa de um servidor local porque carrega o JSON com `fetch`. Abrir o `index.html` direto no navegador não funciona.

## Textos de exemplo e textos reais

O painel procura `config/real.json` e, se ele não existir, usa `config/exemplo.json`. O `real.json` está no `.gitignore` e nunca vai para o repositório.

Para usar seus próprios textos, copie o `exemplo.json` com o nome `real.json` e troque os textos, mantendo a mesma estrutura.

O mesmo vale para o número de WhatsApp da anamnese: crie `config/contato.json` com `{ "whatsapp": "5511999999999" }` (55 + DDD + número). Esse arquivo também está no `.gitignore`.

## Estrutura

```
index.html          painel da analista
anamnese.html       formulário da cliente
css/style.css       visual, variáveis de cor e CSS de impressão
config/exemplo.json textos e fórmulas de exemplo
js/
  app.js            estado do painel e navegação entre regiões
  calculos.js       contas do método (sem nada de tela)
  resultado.js      gráfico e totais
  indicadores.js    indicadores com faixas
  relatorio.js      relatório para imprimir
  analises.js       rascunho, salvar e lista
  copia.js          cópia de segurança em arquivo
  anamnese.js       envio da anamnese pelo WhatsApp
  colar-anamnese.js lê a mensagem da anamnese no painel
```

## Aviso

Este painel é uma ferramenta de apoio ao atendimento e não é um instrumento de diagnóstico psicológico.
