// ===== Service worker do vozver =====

// Mudou algum arquivo do site? Troque o número da versão para os celulares baixarem tudo de novo.
const NOME_DA_CAIXA = 'vozver-v8';

// Criou um arquivo novo no frontend? Coloque nesta lista também.
const ARQUIVOS = [
    './',
    'index.html',
    'manifest.json',
    'css/base.css',
    'css/telas/inicio.css',
    'css/telas/menu.css',
    'css/telas/ajustes.css',
    'css/telas/ler_codigo.css',
    'css/telas/busca.css',
    'css/telas/resultado.css',
    'css/telas/politica.css',
    'js/icones.js',
    'js/config_e_voz.js',
    'js/idioma.js',
    'js/navegacao.js',
    'js/sem_internet.js',
    'js/api.js',
    'js/telas/inicio.js',
    'js/telas/menu.js',
    'js/telas/ajustes.js',
    'js/telas/ler_codigo.js',
    'js/telas/reconhecer.js',
    'js/telas/comparar.js',
    'js/telas/busca.js',
    'js/telas/resultado.js',
    'js/telas/politica.js',
    'js/app.js',
    'vendor/barcode-detector.js',
    'vendor/zxing_reader.wasm',
    'vendor/tf.min.js',
    'vendor/teachablemachine-image.min.js',
    'modelo/model.json',
    'modelo/metadata.json',
    'modelo/weights.bin',
    'fontes/Nunito_700Bold.ttf',
    'fontes/Nunito_800ExtraBold.ttf',
    'fontes/Poppins_500Medium.ttf',
    'fontes/Poppins_700Bold.ttf',
    'fontes/Poppins_800ExtraBold.ttf',
    'img/balanca.png',
    'img/favicon.png',
    'img/icone-192.png',
    'img/icone-512.png',
    'img/logo-claro.png',
    'img/logo-escuro.png',
    'dados/produtos_offline.json',
];

self.addEventListener('install', (evento) => {
    evento.waitUntil(
        caches.open(NOME_DA_CAIXA)
            .then((caixa) => caixa.addAll(ARQUIVOS.map((arquivo) => new Request(arquivo, { cache: 'reload' }))))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (evento) => {
    evento.waitUntil(
        caches.keys()
            .then((nomes) => Promise.all(nomes
                .filter((nome) => nome !== NOME_DA_CAIXA)
                .map((nome) => caches.delete(nome))))
            .then(() => self.clients.claim())
    );
});

function comTempoLimite(promessa, ms) {
    return new Promise((cumprir, falhar) => {
        const relogio = setTimeout(() => falhar(new Error('A internet demorou demais')), ms);
        promessa.then(
            (valor) => { clearTimeout(relogio); cumprir(valor); },
            (erro) => { clearTimeout(relogio); falhar(erro); }
        );
    });
}

self.addEventListener('fetch', (evento) => {
    const pedido = evento.request;
    const endereco = new URL(pedido.url);
    if (pedido.method !== 'GET' || endereco.origin !== self.location.origin ||
        endereco.pathname.startsWith('/api/')) {
        return;
    }

    const daInternet = fetch(pedido, { cache: 'no-cache' }).then((resposta) => {
        if (resposta.ok) {
            const copia = resposta.clone();
            caches.open(NOME_DA_CAIXA).then((caixa) => caixa.put(pedido, copia));
        }
        return resposta;
    });

    evento.respondWith(
        comTempoLimite(daInternet, 3000)
            .catch(() => caches.match(pedido))
            .then((resposta) => resposta || daInternet)
            .catch(() => caches.match('./'))
    );
});
