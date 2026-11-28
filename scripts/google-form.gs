/**
 * Cria o formulário de sugestão SEM conta (Google Forms) — com as mesmas perguntas do formulário do GitHub.
 *
 * Como usar (uma vez só):
 *   1. Abra https://script.google.com → "Novo projeto".
 *   2. Apague o que lá estiver, cole este ficheiro inteiro e carregue em ▶ Executar (função criarFormulario).
 *   3. Autorize. No "Registo de execução" aparecem 2 links: o do formulário e o da folha de respostas.
 *   4. Siga o resto em docs/FORMULARIO-GOOGLE.md.
 *
 * IMPORTANTE: os títulos das perguntas têm de ser iguais aos do formulário do GitHub
 * (.github/ISSUE_TEMPLATE/1-sugerir-marca.yml) — é assim que o robô as reconhece.
 */
function criarFormulario() {
  const form = FormApp.create('Sugerir uma marca portuguesa');
  form.setDescription('Sugira uma marca portuguesa com produção em Portugal. Use só informação PÚBLICA da marca. ' +
    'A sugestão é revista antes de aparecer no site. Não pedimos o seu nome nem email.')
    .setCollectEmail(false).setLimitOneResponsePerUser(false).setAllowResponseEdits(false)
    .setConfirmationMessage('Obrigado! A sugestão vai ser revista nos próximos dias.');

  form.addTextItem().setTitle('Nome da marca').setRequired(true);
  form.addParagraphTextItem().setTitle('Descrição curta').setHelpText('Uma ou duas frases, até 280 caracteres. O que fazem?').setRequired(true);
  form.addParagraphTextItem().setTitle('Descrição em inglês (opcional)').setHelpText('Para visitantes estrangeiros. Se não souber, deixe vazio.');
  form.addCheckboxItem().setTitle('Categorias').setRequired(true).setChoiceValues([
    'Moda & Têxtil', 'Calçado', 'Cozinha & Mesa', 'Têxteis-lar', 'Móveis & Colchões', 'Casa & Decoração', 'Beleza & Cuidado',
    'Alimentação', 'Bebidas', 'Papelaria & Arte', 'Desporto & Mobilidade', 'Crianças', 'Lojas multimarca', 'Outros']);
  form.addTextItem().setTitle('Produtos (palavras-chave)').setHelpText('O que vendem, separado por vírgulas. ex.: pantufas, chinelos, meias').setRequired(true);
  form.addTextItem().setTitle('Onde é produzido?').setHelpText('Cidade ou vila onde os produtos são feitos.').setRequired(true);
  form.addListItem().setTitle('Distrito / Região').setRequired(true).setChoiceValues([
    'Aveiro', 'Beja', 'Braga', 'Bragança', 'Castelo Branco', 'Coimbra', 'Évora', 'Faro', 'Guarda', 'Leiria', 'Lisboa',
    'Portalegre', 'Porto', 'Santarém', 'Setúbal', 'Viana do Castelo', 'Vila Real', 'Viseu', 'Açores', 'Madeira']);
  form.addMultipleChoiceItem().setTitle('Onde são fabricados os produtos?').setRequired(true)
    .setChoiceValues(['Numa fábrica da própria marca, em Portugal', 'Em Portugal, em fábricas de outras empresas', 'Não sei']);
  form.addTextItem().setTitle('Onde se confirma que é feito em Portugal?').setHelpText('Link para a página da marca, rótulo, artigo… Acelera muito a aprovação.');
  form.addTextItem().setTitle('Website');
  form.addMultipleChoiceItem().setTitle('Vende online?').setRequired(true).setChoiceValues(['Sim', 'Não', 'Não sei']);
  form.addTextItem().setTitle('Instagram').setHelpText('Só o nome de utilizador, sem @.');
  form.addTextItem().setTitle('Email comercial (opcional)').setHelpText('Apenas um email público da empresa (ex.: geral@, loja@).');
  form.addTextItem().setTitle('Telefone comercial (opcional)');
  form.addParagraphTextItem().setTitle('Lojas ou locais visitáveis (opcional)')
    .setHelpText('Uma por linha: Nome | tipo | morada. Tipo: loja, fabrica, atelier ou sede.\nex.: Loja do Porto | loja | Rua das Flores 22, Porto');
  form.addMultipleChoiceItem().setTitle('Qual é a sua relação com a marca?').setRequired(true)
    .setChoiceValues(['Sou da marca / tenho autorização para a representar', 'Sou cliente / fã da marca']);
  form.addCheckboxItem().setTitle('Confirmações').setRequired(true).setChoiceValues([
    'Os produtos são produzidos (no todo ou na maior parte) em Portugal, tanto quanto sei.',
    'Todos os dados acima são públicos e da empresa — não são dados pessoais de terceiros.',
    'Aceito que esta informação seja publicada no site sob a licença CC BY 4.0.']);

  const sheet = SpreadsheetApp.create('Sugestões de marcas (respostas)');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
  Logger.log('Formulário (para o site): ' + form.getPublishedUrl());
  Logger.log('Folha de respostas: ' + sheet.getUrl());
}
