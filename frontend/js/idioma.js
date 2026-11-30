// ===== Idioma: português ou inglês (idioma.js) =====
// O app foi escrito em português. Para o inglês, este arquivo tem um DICIONÁRIO:
// a frase em português de um lado e a mesma frase em inglês do outro.
//
//   t('Ajustes')  -> 'Settings' (em inglês) ou 'Ajustes' (em português)
//   t('Corredor {numero}', { numero: 2 })  -> 'Aisle 2'
//      As partes entre chaves {} mudam a cada vez (número, nome do produto, preço...).
//
// Os textos fixos do index.html são trocados sozinhos pela função aplicarIdioma().
// Os textos que o JavaScript escreve ou fala passam pela função t().
// Os produtos vêm do banco em português: traduzirProduto() troca o nome, o peso,
// a tabela nutricional e o caminho. Os INGREDIENTES ficam em português de propósito:
// são o texto oficial da embalagem, que no Brasil é sempre em português.

const EM_INGLES = {
    // ---------- Telas do começo ----------
    'Carregando o vozver': 'Loading vozver',
    'Logo do vozver': 'vozver logo',
    'Olá! Bem-vindo ao vozver. Toque em qualquer lugar da tela para começar.':
        'Hello! Welcome to vozver. Tap anywhere on the screen to start.',
    'Olá': 'Hello',
    'Toque na tela para começar': 'Tap the screen to start',
    'Prepare seu vozver': 'Set up your vozver',
    'Personalize sua experiência': 'Customize your experience',
    'Abre os ajustes de tema, fonte e voz': 'Opens the theme, font and voice settings',
    'Começar agora': 'Start now',
    'O vozver não pede nenhum dado pessoal.': 'vozver does not ask for any personal data.',
    'Ao continuar, você aceita a': 'By continuing, you accept the',
    ['Prepare seu vozver. Primeiro botão: personalize sua experiência. Segundo botão: começar agora. ' +
    'Ao tocar em um deles, você concorda com a Política de Privacidade.']:
        'Set up your vozver. First button: customize your experience. Second button: start now. ' +
        'By tapping one of them, you agree to the Privacy Policy.',

    // ---------- Menu ----------
    'vozver, menu': 'vozver, menu',
    'Buscar por voz': 'Voice search',
    'Diga o nome do produto e ouça em qual corredor ele fica.': 'Say the product name and hear which aisle it is in.',
    'Reconhecer produto': 'Recognize product',
    'Mostre a frente da embalagem e ouça qual produto parece ser.':
        'Show the front of the package and hear which product it looks like.',
    'Ler código de barras': 'Read barcode',
    'Aponte a câmera para o código e ouça o produto e o preço.':
        'Point the camera at the barcode and hear the product and the price.',
    'Ajustes': 'Settings',
    'Mude o tema, o tamanho da letra, a velocidade da voz e o idioma.':
        'Change the theme, the text size, the voice speed and the language.',
    'Toque aqui para abrir ›': 'Tap here to open ›',
    'Menu. Toque em um botão para ouvir o que ele faz. Toque de novo para abrir.':
        'Menu. Tap a button to hear what it does. Tap again to open.',
    '{nome}. {explicacao} Toque de novo para abrir.': '{nome}. {explicacao} Tap again to open.',
    'Abrir {nome}': 'Open {nome}',

    // ---------- Ajustes, Fonte e Voz ----------
    'AJUSTES': 'SETTINGS',
    'Claro': 'Light',
    'Escuro': 'Dark',
    'Tema escuro ligado. Toque para trocar para o claro.': 'Dark theme on. Tap to switch to light.',
    'Tema claro ligado. Toque para trocar para o escuro.': 'Light theme on. Tap to switch to dark.',
    'Tema claro ligado.': 'Light theme on.',
    'Tema escuro ligado.': 'Dark theme on.',
    'Fonte': 'Font',
    'Abre o ajuste do tamanho da letra': 'Opens the text size setting',
    'Voz': 'Voice',
    'Abre o ajuste da velocidade da voz': 'Opens the voice speed setting',
    'Política de Privacidade': 'Privacy Policy',
    'Ajustes. Botões: tema, fonte, voz e idioma.': 'Settings. Buttons: theme, font, voice and language.',
    'VOLTAR': 'BACK',
    'Volta para a tela anterior': 'Goes back to the previous screen',
    'FONTE': 'FONT',
    'Tamanho da letra': 'Text size',
    'muito pequeno': 'very small',
    'pequeno': 'small',
    'médio': 'medium',
    'grande': 'large',
    'muito grande': 'very large',
    'Fonte. Tamanho da letra: {nome}. Toque ou arraste na barra para mudar.':
        'Font. Text size: {nome}. Tap or drag the bar to change it.',
    'Letra {nome}': 'Text {nome}',
    'VOZ': 'VOICE',
    'Velocidade da voz': 'Voice speed',
    'muito lenta': 'very slow',
    'lenta': 'slow',
    'normal': 'normal',
    'rápida': 'fast',
    'muito rápida': 'very fast',
    'Voz. Velocidade: {nome}. Toque ou arraste na barra para mudar.':
        'Voice. Speed: {nome}. Tap or drag the bar to change it.',
    'Voz {nome}. É assim que eu vou falar.': 'Voice {nome}. This is how I will speak.',

    // ---------- Ler código de barras ----------
    'Ligar lanterna': 'Turn on flashlight',
    'Desligar lanterna': 'Turn off flashlight',
    'Lanterna ligada.': 'Flashlight on.',
    'Lanterna desligada.': 'Flashlight off.',
    'Não consegui ligar a câmera.': "I couldn't turn on the camera.",
    'Ligar câmera': 'Turn on camera',
    'Digitar o código': 'Type the code',
    'Número do código de barras': 'Barcode number',
    'Ex.: 7890000000011': 'E.g.: 7890000000011',
    'Buscar': 'Search',
    'A câmera só funciona com endereço seguro (https). Use o campo Digitar o código.':
        'The camera only works on a secure address (https). Use the Type the code field.',
    'O vozver precisa usar a câmera. Toque em Ligar câmera e depois em Permitir.':
        'vozver needs to use the camera. Tap Turn on camera and then Allow.',
    'Não consegui ligar a câmera. Toque em Ligar câmera para tentar de novo.':
        "I couldn't turn on the camera. Tap Turn on camera to try again.",
    'Se estiver escuro, toque em Ligar lanterna.': 'If it is dark, tap Turn on flashlight.',
    ['Ainda não achei o código. Ele costuma ficar atrás ou embaixo da embalagem. ' +
    'Gire o produto devagar, a um palmo da câmera.']:
        "I haven't found the code yet. It is usually on the back or the bottom of the package. " +
        "Turn the product slowly, a hand's length from the camera.",
    'Não consegui falar com o servidor do vozver. Confira a internet.':
        "I couldn't reach the vozver server. Check the internet.",
    'Produto não encontrado. Confira os números e tente de novo.':
        'Product not found. Check the numbers and try again.',
    'Produto não encontrado. Vou tentar de novo em 3 segundos.':
        'Product not found. I will try again in 3 seconds.',
    '{nome}, {marca}, {peso}. Preço: {preco}. Embaixo tem os botões: ouvir detalhes, comparar preços e ler outro.':
        '{nome}, {marca}, {peso}. Price: {preco}. Below are the buttons: hear details, compare prices and read another.',
    'Ouvir detalhes': 'Hear details',
    'Comparar preços': 'Compare prices',
    'Ler outro': 'Read another',
    'Fala os ingredientes e a tabela nutricional': 'Reads the ingredients and the nutrition facts',
    'Ingredientes: {ingredientes} Tabela nutricional: {nutricional}':
        'Ingredients, in Portuguese, as on the package: {ingredientes} Nutrition facts: {nutricional}',
    'Aponte a câmera para o próximo código de barras.': 'Point the camera at the next barcode.',
    'Digite os números do código de barras.': 'Type the barcode numbers.',
    'Ler código de barras. Aponte a câmera para o código de barras do produto, devagar, a um palmo de distância.':
        "Read barcode. Point the camera at the product's barcode, slowly, a hand's length away.",
    '{nome}. Embaixo tem os botões: ouvir detalhes, comparar preços e ler outro.':
        '{nome}. Below are the buttons: hear details, compare prices and read another.',

    // ---------- Reconhecer produto ----------
    'Não consegui ligar a câmera. Use o leitor de código de barras.':
        "I couldn't turn on the camera. Use the barcode reader.",
    'Não achei esse produto. Use o leitor de código de barras.':
        "I couldn't find this product. Use the barcode reader.",
    'Parece ser': 'It looks like',
    'Reconhecer outro': 'Recognize another',
    'Parece ser {nome}, {marca}. Preço: {preco}. Para confirmar e ouvir os detalhes, toque em Ler código de barras.':
        'It looks like {nome}, {marca}. Price: {preco}. To confirm and hear the details, tap Read barcode.',
    'Mostre a frente do próximo produto.': 'Show the front of the next product.',
    'Reconhecer produto. Mostre a frente da embalagem para a câmera, a um palmo de distância.':
        "Recognize product. Show the front of the package to the camera, a hand's length away.",

    // ---------- Comparar preços ----------
    'COMPARAR': 'COMPARE',
    'Leia o código de um produto primeiro.': 'Read the barcode of a product first.',
    'Comparar preços. Leia o código de barras de um produto primeiro.':
        'Compare prices. Read the barcode of a product first.',
    '{categoria}: do mais barato para o mais caro': '{categoria}: from the cheapest to the most expensive',
    '{numero}º': '#{numero}',
    'você escolheu': 'your choice',
    'Este é o produto que você escolheu.': 'This is the product you chose.',
    '{numero}º: {nome}, {marca}, {peso}, {preco}.': 'Number {numero}: {nome}, {marca}, {peso}, {preco}.',
    'Comparar preços de {categoria}, do mais barato para o mais caro. {frases}':
        'Comparing prices of {categoria}, from the cheapest to the most expensive. {frases}',

    // ---------- Buscar por voz ----------
    'BUSCAR': 'SEARCH',
    'Toque e fale o produto': 'Tap and say the product',
    'Ouvindo... toque para parar': 'Listening... tap to stop',
    'Nome do produto': 'Product name',
    'Ou digite o produto': 'Or type the product',
    'Exemplos:': 'Examples:',
    'sal': 'salt',
    'miojo': 'noodles',
    'sabão': 'soap',
    'Onde você está agora?': 'Where are you now?',
    'Na entrada': 'At the entrance',
    'No corredor 1': 'In aisle 1',
    'No corredor 2': 'In aisle 2',
    'No corredor 3': 'In aisle 3',
    'No corredor 4': 'In aisle 4',
    'Este navegador não tem ditado. Digite o nome do produto no campo de busca.':
        'This browser has no dictation. Type the product name in the search field.',
    'Certo, você está na entrada.': 'OK, you are at the entrance.',
    'Certo, você está no corredor {numero}.': 'OK, you are in aisle {numero}.',
    'Você está no corredor {numero}.': 'You are in aisle {numero}.',
    ['Buscar por voz. {ondeEsta}Toque no microfone e fale o nome do produto, por exemplo: Toddy, sal ou miojo. ' +
    'Para dizer onde você está, fale: estou no corredor 2.']:
        'Voice search. {ondeEsta}Tap the microphone and say the product name, for example: Toddy, salt or noodles. ' +
        'To say where you are, say: I am in aisle 2.',
    'Buscar. {ondeEsta}{semDitado}': 'Search. {ondeEsta}{semDitado}',
    'O vozver precisa do microfone. Permita o uso do microfone no navegador, ou digite o produto.':
        'vozver needs the microphone. Allow the microphone in the browser, or type the product.',
    'Sem internet o microfone não funciona. Digite o nome do produto no campo de busca.':
        'Without internet the microphone does not work. Type the product name in the search field.',
    'Não ouvi nada. Toque no microfone e fale de novo.': "I didn't hear anything. Tap the microphone and speak again.",
    'Não entendi. Toque no microfone e fale de novo, ou digite o produto.':
        "I didn't understand. Tap the microphone and speak again, or type the product.",
    'Fale ou digite o nome de um produto.': 'Say or type the name of a product.',
    'Esse corredor não existe. O mercado tem os corredores de 1 a {ultimo}.':
        "This aisle doesn't exist. The store has aisles 1 to {ultimo}.",
    'Não encontrei "{texto}".': 'I didn\'t find "{texto}".',
    'Não encontrei {texto}. Tente falar de outro jeito, por exemplo: Toddy, sal ou miojo.':
        "I didn't find {texto}. Try saying it another way, for example: Toddy, salt or noodles.",

    // ---------- Resultado e mapa ----------
    'RESULTADO': 'RESULT',
    'Produtos encontrados': 'Products found',
    'Ouvir o caminho de novo': 'Hear the way again',
    'Ver no mapa': 'See on the map',
    'BUSCAR OUTRO PRODUTO': 'SEARCH ANOTHER PRODUCT',
    'Corredor {numero}{secao}': 'Aisle {numero}{secao}',
    '{preco} o {medida}': '{preco} per {medida}',
    'quilo': 'kilo',
    'litro': 'liter',
    'Resultado. {nome}, corredor {numero}.': 'Result. {nome}, aisle {numero}.',
    'um produto': 'one product',
    '{quantos} produtos': '{quantos} products',
    'Encontrei um produto.': 'I found one product.',
    'Encontrei {quantos}, do mais em conta para o mais caro.': 'I found {quantos}, from the best value to the most expensive.',
    'Encontrei {quantos}. O mais em conta é {nome}, {marca}, {preco}. {ondeFica} Toque em um produto da lista para ouvir mais.':
        'I found {quantos}. The best value is {nome}, {marca}, {preco}. {ondeFica} Tap a product in the list to hear more.',
    'Sai {preco} o {medida}.': 'It costs {preco} per {medida}.',
    '{nome}, {marca}, {peso}. Preço: {preco}.': '{nome}, {marca}, {peso}. Price: {preco}.',
    'MAPA DA LOJA': 'STORE MAP',
    'Mapa da loja': 'Store map',
    '▲ ENTRADA': '▲ ENTRANCE',
    '1 · Bebidas': '1 · Drinks',
    '2 · Matinais': '2 · Breakfast',
    '3 · Mercearia': '3 · Groceries',
    '4 · Limpeza': '4 · Cleaning',
    'à esquerda, o primeiro a partir da entrada': 'on the left, the first one from the entrance',
    'à esquerda, o segundo a partir da entrada': 'on the left, the second one from the entrance',
    'à esquerda, no fundo da loja': 'on the left, at the back of the store',
    'à direita, no fundo da loja': 'on the right, at the back of the store',
    'branco': 'white',
    'azul': 'blue',
    'Mapa da loja. O corredor {numero}{secao} está pintado de {cor}, {posicao}.':
        'Store map. Aisle {numero}{secao} is painted {cor}, {posicao}.',

    // ---------- Preço falado ----------
    // "real" e "reais" ficam iguais: é o nome do dinheiro do Brasil
    '{reais} {moeda} e {centavos} {unidade}': '{reais} {moeda} and {centavos} {unidade}',
    'centavo': 'cent',
    'centavos': 'cents',

    // ---------- Política ----------
    ['Política de Privacidade do vozver. Em resumo: você usa o vozver sem criar conta. ' +
    'A câmera e o microfone só funcionam quando você permite. ' +
    'No Chrome, a sua voz vira texto pelo Google. Nós não guardamos áudio nem imagens ' +
    'e não vendemos os seus dados. O texto completo está na tela.']:
        'vozver Privacy Policy. In short: you use vozver without creating an account. ' +
        'The camera and the microphone only work when you allow them. ' +
        'In Chrome, your voice is turned into text by Google. We do not keep audio or images ' +
        'and we do not sell your data. The full text is on the screen.',

    // ---------- Dados dos produtos (vêm do banco em português) ----------
    // Seções dos corredores
    'Bebidas': 'Drinks',
    'Matinais': 'Breakfast',
    'Mercearia': 'Groceries',
    'Limpeza': 'Cleaning',
    // Categorias
    'Água': 'Water',
    'Suco': 'Juice',
    'Achocolatado': 'Chocolate drink',
    'Cereal': 'Cereal',
    'Iogurte': 'Yogurt',
    'Açúcar': 'Sugar',
    'Sal': 'Salt',
    'Macarrão Instantâneo': 'Instant noodles',
    'Multiuso': 'Multipurpose cleaner',
    'Desinfetante': 'Disinfectant',
    'Detergente': 'Dish soap',
    'Amaciante': 'Fabric softener',
    'Lava-Roupas': 'Laundry detergent',
    // Nomes dos produtos (sem a marca)
    'Água Mineral sem Gás': 'Still Mineral Water',
    'Suco 100% de Laranja': '100% Orange Juice',
    'Suco 100% de Uva': '100% Grape Juice',
    'Suco de Maracujá': 'Passion Fruit Juice',
    'Achocolatado em Pó': 'Chocolate Drink Powder',
    'Cereal Matinal Sucrilhos': 'Sucrilhos Breakfast Cereal',
    'Cereal Matinal Crunch': 'Crunch Breakfast Cereal',
    'Iogurte Whey Sabor Morango': 'Strawberry Whey Yogurt',
    'Iogurte Grego Protein Sabor Cappuccino': 'Cappuccino Protein Greek Yogurt',
    'Açúcar Refinado': 'Refined Sugar',
    'Sal Marinho Refinado Iodado': 'Refined Iodized Sea Salt',
    'Macarrão Instantâneo Sabor Galinha Caipira': 'Free-Range Chicken Instant Noodles',
    'Limpador Multiuso Paixão': 'Paixão Multipurpose Cleaner',
    'Limpador Multiuso Gold': 'Gold Multipurpose Cleaner',
    'Desinfetante Lavanda': 'Lavender Disinfectant',
    'Desinfetante para Superfícies Suave Odor': 'Mild Scent Surface Disinfectant',
    'Detergente Lava-Louças Neutro': 'Neutral Dishwashing Liquid',
    'Detergente Lava-Louças Clear': 'Clear Dishwashing Liquid',
    'Amaciante Explosão Azul': 'Blue Burst Fabric Softener',
    'Amaciante Aconchego Ultra': 'Aconchego Ultra Fabric Softener',
    'Lava-Roupas Lavagem Perfeita': 'Perfect Wash Laundry Detergent',
    'Lava-Roupas Biopower Tradicional': 'Biopower Traditional Laundry Detergent',
};

// (As frases compridas, partidas em duas linhas com "+", ficam entre [ ]:
//  é assim que o JavaScript aceita uma chave montada com pedaços.)

// ---------- t(): a tradução de uma frase ----------
function emIngles() {
    return config.idioma === 'en';
}

function t(texto, valores = {}) {
    let frase = emIngles() && EM_INGLES[texto] !== undefined ? EM_INGLES[texto] : texto;
    for (const nome in valores) {
        frase = frase.split('{' + nome + '}').join(valores[nome]);
    }
    return frase;
}

// ---------- Os textos fixos do index.html ----------
// Na abertura do app, guardamos cada texto em português que tem tradução,
// para poder trocar para o inglês e voltar para o português quando a pessoa quiser.
const textosDaPagina = [];      // { no, original }
const atributosDaPagina = [];   // { elemento, atributo, original }
const ATRIBUTOS = ['aria-label', 'placeholder', 'alt', 'data-explicacao'];

function guardarTextosDaPagina() {
    // Cada pedacinho de texto da página (TreeWalker = "andar" por todos eles)
    const andarilho = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (andarilho.nextNode()) {
        const no = andarilho.currentNode;
        if (EM_INGLES[no.textContent.trim()] !== undefined) {
            textosDaPagina.push({ no, original: no.textContent });
        }
    }
    ATRIBUTOS.forEach((atributo) => {
        document.querySelectorAll(`[${atributo}]`).forEach((elemento) => {
            const original = elemento.getAttribute(atributo);
            if (EM_INGLES[original] !== undefined) {
                atributosDaPagina.push({ elemento, atributo, original });
            }
        });
    });
}

// Troca todos os textos fixos para o idioma escolhido (chamada pelo aplicarAjustes)
function aplicarIdioma() {
    const ingles = emIngles();
    document.documentElement.lang = ingles ? 'en' : 'pt-BR';   // o leitor de tela lê com a pronúncia certa
    document.body.dataset.idioma = ingles ? 'en' : 'pt';      // o CSS mostra a Política no idioma certo

    textosDaPagina.forEach(({ no, original }) => {
        const frase = original.trim();
        no.textContent = ingles ? original.replace(frase, EM_INGLES[frase]) : original;
    });
    atributosDaPagina.forEach(({ elemento, atributo, original }) => {
        elemento.setAttribute(atributo, ingles ? EM_INGLES[original] : original);
    });
}

// ---------- Produtos em inglês ----------
// O banco manda as frases prontas em português. Em inglês, refazemos as que dá para refazer.

// "370 gramas" -> "370 grams"; "1,8 litros" -> "1.8 liters"
// A ordem importa: "miligramas" antes de "gramas", "gramas" antes de "grama"...
const MEDIDAS = [
    ['miligramas', 'milligrams'], ['mililitros', 'milliliters'], ['gramas', 'grams'], ['grama', 'gram'],
    ['quilos', 'kilos'], ['quilo', 'kilo'], ['litros', 'liters'], ['litro', 'liter'],
    ['unidades', 'units'], ['unidade', 'unit'],
];

function pesoEmIngles(peso) {
    let traduzido = peso.replace(/(\d),(\d)/g, '$1.$2');   // vírgula do número vira ponto
    MEDIDAS.forEach(([portugues, ingles]) => {
        traduzido = traduzido.split(portugues).join(ingles);   // troca TODAS as vezes que aparece
    });
    return traduzido;
}

// A frase da tabela nutricional, parte por parte
function nutricionalEmIngles(frase) {
    const trocas = [
        ['Não é alimento. Não ingerir. Mantenha longe de crianças.', 'Not food. Do not swallow. Keep away from children.'],
        ['Este produto não tem tabela nutricional cadastrada.', 'This product has no nutrition facts.'],
        ['Este produto não tem tabela nutricional.', 'This product has no nutrition facts.'],
        ['Porção de', 'Serving of'],
        ['calorias', 'calories'],
        ['de carboidratos', 'of carbohydrates'],
        ['de açúcares', 'of sugars'],
        ['de proteínas', 'of protein'],
        ['de gorduras', 'of fat'],
        ['de sódio', 'of sodium'],
        [' e ', ' and '],
        ['Não contém glúten.', 'Gluten free.'],
        ['Contém glúten.', 'Contains gluten.'],
    ];
    let traduzida = frase;
    trocas.forEach(([portugues, ingles]) => {
        traduzida = traduzida.split(portugues).join(ingles);
    });
    return pesoEmIngles(traduzida);   // as medidas: gramas, mililitros, miligramas...
}

// Como chegar (a mesma regra do backend/corredores.py, em inglês)
const CAMINHO_DA_ENTRADA = {
    1: 'From the entrance, it is the first aisle on your left.',
    2: 'From the entrance, go straight ahead and enter the second aisle on the left.',
    3: 'From the entrance, go straight ahead and enter the third aisle on the left.',
    4: 'From the entrance, go straight to the back of the store and turn right. It is the first aisle.',
};
const LADO_INDO_PARA_O_FUNDO = { 1: 'left', 2: 'left', 3: 'left', 4: 'right' };

function comoChegarEmIngles(de, para) {
    if (de === para) {
        return `You are already in aisle ${para}.`;
    }
    if (!de) {
        return CAMINHO_DA_ENTRADA[para];
    }
    let sentido = 'towards the back of the store';
    let lado = LADO_INDO_PARA_O_FUNDO[para];
    if (para < de) {
        sentido = 'towards the entrance';
        lado = lado === 'left' ? 'right' : 'left';   // andando para o outro lado, os lados se invertem
    }
    const noMeio = Math.abs(para - de) - 1;
    let contagem = `Aisle ${para} is the next one`;
    if (noMeio === 1) {
        contagem = `Pass 1 aisle. Aisle ${para} is the following one`;
    } else if (noMeio > 1) {
        contagem = `Pass ${noMeio} aisles. Aisle ${para} is the following one`;
    }
    return `You are in aisle ${de}. Go back to the main aisle and walk ${sentido}. ${contagem}, on your ${lado}.`;
}

// Devolve uma cópia do produto em inglês. "de" = onde a pessoa estava quando buscou.
// A categoria NÃO muda no produto: a balança usa ela para pedir a lista ao servidor.
function traduzirProduto(produto, de = 0) {
    if (!produto || !emIngles()) {
        return produto;
    }
    const secao = produto.secao ? `, ${t(produto.secao)}` : '';
    return {
        ...produto,
        nome: t(produto.nome),
        peso: pesoEmIngles(produto.peso),
        nutricional: nutricionalEmIngles(produto.nutricional),
        onde_fica: `${t(produto.categoria)} is in aisle ${produto.corredor}${secao}. ` +
            comoChegarEmIngles(de, produto.corredor),
    };
}

// ---------- Busca em inglês ----------
// O banco só conhece as palavras em português. Antes de buscar, trocamos as palavras
// em inglês pelas em português ("salt" -> "sal"). As marcas (Toddy, Omo) são iguais.
const PALAVRAS_DA_BUSCA = [
    ['chocolate powder', 'achocolatado'], ['chocolate drink', 'achocolatado'], ['chocolate', 'achocolatado'],
    ['instant noodles', 'macarrao instantaneo'], ['noodles', 'macarrao instantaneo'],
    ['fabric softener', 'amaciante'], ['softener', 'amaciante'],
    ['laundry detergent', 'lava roupas'], ['laundry', 'lava roupas'], ['washing powder', 'lava roupas'],
    ['dish soap', 'detergente'], ['dishwashing', 'detergente'], ['detergent', 'detergente'],
    ['soap', 'lava roupas'],
    ['multipurpose', 'multiuso'], ['all purpose', 'multiuso'], ['cleaner', 'multiuso'],
    ['disinfectant', 'desinfetante'],
    ['passion fruit', 'maracuja'], ['orange', 'laranja'], ['grape', 'uva'], ['juice', 'suco'],
    ['water', 'agua'], ['yogurt', 'iogurte'], ['yoghurt', 'iogurte'],
    ['sugar', 'acucar'], ['salt', 'sal'], ['cereal', 'cereal'],
];

function buscaEmPortugues(texto) {
    if (!emIngles()) {
        return texto;
    }
    // minúsculo e sem pontuação: "Where is the salt?" vira " where is the salt "
    let busca = ' ' + texto.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ') + ' ';
    PALAVRAS_DA_BUSCA.forEach(([ingles, portugues]) => {
        busca = busca.split(' ' + ingles + ' ').join(' ' + portugues + ' ');
        busca = busca.split(' ' + ingles + 's ').join(' ' + portugues + ' ');   // plural: "juices"
    });
    return busca.trim();
}
