// ===== Telas do começo: Carregamento, Boas-vindas e Prepare seu vozver =====

// ---------- 1. Carregamento ----------
// Fundo azul-marinho com o logo piscando (a piscada é feita no CSS).
// Depois de 3 segundos vai para as Boas-vindas.
let esperaDoCarregamento = null;

registrarTela('carregamento', {
    aoAbrir() {
        esperaDoCarregamento = setTimeout(() => {
            trocarPara('boas_vindas');   // "trocar": o voltar do celular não volta para cá
        }, 3000);
    },
    aoSair() {
        clearTimeout(esperaDoCarregamento);
    },
});

// ---------- 2. Boas-vindas ----------
// O navegador só deixa o site falar depois do primeiro toque.
// Por isso a tela inteira é um botão: tocou, a voz fica liberada para o app todo.
registrarTela('boas_vindas', {
    aoAbrir() {
        // Se o navegador deixar, já fala; se não deixar, fala no primeiro toque
        falar(t('Olá! Bem-vindo ao vozver. Toque em qualquer lugar da tela para começar.'));
    },
});

document.getElementById('botao-comecar').addEventListener('click', () => {
    // Primeira vez no app: mostra "Prepare seu vozver". Nas outras: vai direto ao menu.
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

// LGPD: tocar em um dos botões é o aceite da Política de Privacidade.
// Guardamos só a DATA do aceite, no próprio celular (prova do consentimento). Nenhum dado pessoal.
function aceitarPolitica() {
    mudarConfig('jaConfigurou', true);   // da próxima vez esta tela não aparece
    mudarConfig('aceitouPoliticaEm', new Date().toLocaleDateString('pt-BR'));   // ex.: "29/11/2026"
}

document.getElementById('botao-personalizar').addEventListener('click', () => {
    aceitarPolitica();
    trocarPara('menu');                  // o menu fica "embaixo", para o VOLTAR dos ajustes voltar a ele
    irPara('ajustes');
});

document.getElementById('botao-comecar-agora').addEventListener('click', () => {
    aceitarPolitica();
    trocarPara('menu');
});
