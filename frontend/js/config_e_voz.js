// ===== Configurações do vozver e a voz (config_e_voz.js) =====

const tamanhosDoTexto = [0.85, 1, 1.15, 1.3, 1.45];
const velocidadesDaVoz = [0.6, 0.85, 1, 1.25, 1.5];

const configPadrao = {
    tema: 'claro',
    nivelFonte: 1,
    nivelVoz: 2,
    jaConfigurou: false,
    aceitouPoliticaEm: null,
    idioma: 'pt',
};

const CHAVE = 'vozver-ajustes';

// ---------- Ler as escolhas salvas ----------
function carregarConfig() {
    try {
        const salvo = localStorage.getItem(CHAVE);
        if (salvo) {
            return { ...configPadrao, ...JSON.parse(salvo) };
        }
    } catch (erro) {}
    return { ...configPadrao };
}

let config = carregarConfig();

// ---------- Mudar e salvar uma escolha ----------
function mudarConfig(nome, valor) {
    config[nome] = valor;
    try {
        localStorage.setItem(CHAVE, JSON.stringify(config));
    } catch (erro) {}
    aplicarAjustes();
}

// ---------- Mostrar as escolhas na tela ----------
function aplicarAjustes() {
    document.body.dataset.tema = config.tema;
    document.documentElement.style.setProperty('--tamanho', tamanhosDoTexto[config.nivelFonte]);

    const logo = config.tema === 'escuro' ? 'img/logo-escuro.png' : 'img/logo-claro.png';
    document.querySelectorAll('.logo-tema').forEach((imagem) => {
        imagem.src = logo;
    });

    // Quem já usou o app e escolheu o tema claro vê a tela de Olá branca, com o logo azul.
    // Na 1ª vez ela continua azul-escura, porque a pessoa ainda não escolheu o tema.
    const olaClaro = config.jaConfigurou && config.tema === 'claro';
    document.body.classList.toggle('ola-claro', olaClaro);
    document.querySelector('.logo-boas-vindas').src = olaClaro ? 'img/logo-claro.png' : 'img/logo-escuro.png';

    const corDaBarra = config.tema === 'escuro' ? '#000a30' : '#0e1d3d';
    document.querySelector('meta[name="theme-color"]').content = corDaBarra;

    aplicarIdioma();
}

// ---------- Falar em voz alta ----------
// O navegador só deixa o site falar depois do 1º toque: a fala bloqueada espera esse toque.
let falaPendente = null;

function falar(texto, nivelVoz = config.nivelVoz) {
    falaPendente = null;

    if (!('speechSynthesis' in window)) {
        return;
    }

    speechSynthesis.cancel();

    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = config.idioma === 'en' ? 'en-US' : 'pt-BR';
    fala.rate = velocidadesDaVoz[nivelVoz];

    // Prefere a voz de dentro do aparelho (localService): ela funciona sem internet
    const vozes = speechSynthesis.getVoices().filter((voz) =>
        config.idioma === 'en' ? voz.lang.startsWith('en') : voz.lang === 'pt-BR');
    const vozEscolhida = vozes.find((voz) => voz.localService && voz.lang === fala.lang)
        || vozes.find((voz) => voz.localService) || vozes[0];
    if (vozEscolhida) {
        fala.voice = vozEscolhida;
    }

    fala.onerror = (evento) => {
        if (evento.error === 'not-allowed') {
            falaPendente = texto;
        }
    };

    speechSynthesis.speak(fala);
}

function pararDeFalar() {
    if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
    }
}

document.addEventListener('click', () => {
    const textoGuardado = falaPendente;
    if (textoGuardado) {
        setTimeout(() => {
            if (falaPendente === textoGuardado) {
                falar(textoGuardado);
            }
        }, 0);
    }
}, true);
