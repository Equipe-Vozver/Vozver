// ===== Telas do começo: Carregamento, Boas-vindas e Prepare seu vozver =====

// ---------- 1. Carregamento ----------
let esperaDoCarregamento = null;

registrarTela('carregamento', {
    aoAbrir() {
        esperaDoCarregamento = setTimeout(() => {
            trocarPara('boas_vindas');
        }, 3000);
    },
    aoSair() {
        clearTimeout(esperaDoCarregamento);
    },
});

// ---------- 2. Boas-vindas ----------
registrarTela('boas_vindas', {
    aoAbrir() {
        falar(t('Olá! Bem-vindo ao vozver. Toque em qualquer lugar da tela para começar.'));
    },
});

document.getElementById('botao-comecar').addEventListener('click', () => {
    if (config.jaConfigurou) {
        trocarPara('menu');
    } else {
        trocarPara('prepare');
    }
});

// ---------- 3. Prepare seu vozver (só na primeira vez) ----------
registrarTela('prepare', {
    aoAbrir() {
        falar(t('Prepare seu vozver. Primeiro botão: personalize sua experiência. Segundo botão: começar agora. ' +
                'Ao tocar em um deles, você concorda com a Política de Privacidade.'));
    },
});

function aceitarPolitica() {
    mudarConfig('jaConfigurou', true);
    mudarConfig('aceitouPoliticaEm', new Date().toLocaleDateString('pt-BR'));
}

document.getElementById('botao-personalizar').addEventListener('click', () => {
    aceitarPolitica();
    trocarPara('menu');
    irPara('ajustes');
});

document.getElementById('botao-comecar-agora').addEventListener('click', () => {
    aceitarPolitica();
    trocarPara('menu');
});
