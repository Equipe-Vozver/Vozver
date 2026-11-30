// ===== Ajustes, Fonte e Voz =====

// ---------- 5. Ajustes ----------
// Quatro botões grandes:
//   - Claro / Escuro: troca o tema na hora (vale para o app inteiro)
//   - Fonte: abre a tela do tamanho da letra
//   - Voz: abre a tela da velocidade da voz
//   - Idioma: troca o app inteiro entre português e inglês (js/idioma.js)
const botaoTema = document.getElementById('botao-tema');

// O botão mostra o tema que está ligado agora, igual ao Figma
function mostrarTema() {
    const escuro = config.tema === 'escuro';
    document.getElementById('texto-tema').textContent = t(escuro ? 'Escuro' : 'Claro');
    botaoTema.setAttribute(
        'aria-label',
        t(escuro ? 'Tema escuro ligado. Toque para trocar para o claro.' : 'Tema claro ligado. Toque para trocar para o escuro.')
    );
}

// O botão de idioma mostra o idioma ligado agora, escrito na própria língua.
// Assim, quem não entende o idioma atual ainda reconhece o seu: "Português" ou "English".
const botaoIdioma = document.getElementById('botao-idioma');

function mostrarIdioma() {
    const ingles = emIngles();
    document.getElementById('texto-idioma').textContent = ingles ? 'English' : 'Português';
    botaoIdioma.setAttribute(
        'aria-label',
        ingles ? 'Language: English. Tap to switch to Portuguese.' : 'Idioma: português. Toque para trocar para o inglês.'
    );
}

registrarTela('ajustes', {
    aoAbrir() {
        mostrarTema();
        mostrarIdioma();
        falar(t('Ajustes. Botões: tema, fonte, voz e idioma.'));
    },
});

botaoTema.addEventListener('click', () => {
    if (config.tema === 'escuro') {
        mudarConfig('tema', 'claro');
        falar(t('Tema claro ligado.'));
    } else {
        mudarConfig('tema', 'escuro');
        falar(t('Tema escuro ligado.'));
    }
    mostrarTema();
});

// Troca o idioma. mudarConfig já chama o aplicarAjustes, que troca os textos da tela.
// A frase sai no idioma NOVO, para a pessoa ouvir como o app vai falar daqui para a frente.
botaoIdioma.addEventListener('click', () => {
    if (emIngles()) {
        mudarConfig('idioma', 'pt');
        falar('Idioma: português.');
    } else {
        mudarConfig('idioma', 'en');
        falar('Language: English.');
    }
    mostrarTema();
    mostrarIdioma();
});

// ---------- Barra deslizante (usada na Fonte e na Voz) ----------
// O <input type="range"> vai de 0 a 4. Esta função pinta a parte cheia do trilho
// e diz ao leitor de tela o nome da posição (ex.: "médio").
function atualizarBarra(barra, nomes) {
    const porcento = (barra.value / 4) * 100;
    barra.style.setProperty('--porcento', porcento + '%');
    barra.setAttribute('aria-valuetext', t(nomes[barra.value]));
}

// ---------- 6. Fonte ----------
const nomesDosTamanhos = ['muito pequeno', 'pequeno', 'médio', 'grande', 'muito grande'];
const barraFonte = document.getElementById('barra-fonte');

registrarTela('fonte', {
    aoAbrir() {
        barraFonte.value = config.nivelFonte;
        atualizarBarra(barraFonte, nomesDosTamanhos);
        falar(t('Fonte. Tamanho da letra: {nome}. Toque ou arraste na barra para mudar.',
            { nome: t(nomesDosTamanhos[config.nivelFonte]) }));
    },
});

// "input": enquanto arrasta, a letra já muda de tamanho
barraFonte.addEventListener('input', () => {
    mudarConfig('nivelFonte', Number(barraFonte.value));
    atualizarBarra(barraFonte, nomesDosTamanhos);
});

// "change": quando solta a barra, fala o tamanho escolhido
barraFonte.addEventListener('change', () => {
    falar(t('Letra {nome}', { nome: t(nomesDosTamanhos[barraFonte.value]) }));
});

// ---------- 7. Voz ----------
const nomesDasVelocidades = ['muito lenta', 'lenta', 'normal', 'rápida', 'muito rápida'];
const barraVoz = document.getElementById('barra-voz');

registrarTela('voz', {
    aoAbrir() {
        barraVoz.value = config.nivelVoz;
        atualizarBarra(barraVoz, nomesDasVelocidades);
        falar(t('Voz. Velocidade: {nome}. Toque ou arraste na barra para mudar.',
            { nome: t(nomesDasVelocidades[config.nivelVoz]) }));
    },
});

barraVoz.addEventListener('input', () => {
    atualizarBarra(barraVoz, nomesDasVelocidades);
});

// Quando solta a barra, salva e já fala na velocidade nova para a pessoa ouvir como ficou
barraVoz.addEventListener('change', () => {
    const novo = Number(barraVoz.value);
    mudarConfig('nivelVoz', novo);
    falar(t('Voz {nome}. É assim que eu vou falar.', { nome: t(nomesDasVelocidades[novo]) }), novo);
});
