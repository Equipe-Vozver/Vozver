// ===== Troca de telas =====

const telas = {};
let telaAtual = null;

function registrarTela(nome, funcoes) {
    telas[nome] = funcoes;
}

function mostrarTela(nome, voltando = false) {
    if (!document.getElementById(nome)) {
        nome = 'menu';
    }

    if (telaAtual && telas[telaAtual] && telas[telaAtual].aoSair) {
        telas[telaAtual].aoSair();
    }

    document.querySelectorAll('.tela').forEach((tela) => tela.classList.remove('ativa'));
    const novaTela = document.getElementById(nome);
    novaTela.classList.add('ativa');
    telaAtual = nome;

    const titulo = novaTela.querySelector('[tabindex="-1"]');
    if (titulo) {
        titulo.focus({ preventScroll: true });
    }

    if (telas[nome] && telas[nome].aoAbrir) {
        telas[nome].aoAbrir({ voltando });
    }
}

function irPara(nome) {
    history.pushState({ dentroDoApp: true }, '', '#' + nome);
    mostrarTela(nome);
}

function trocarPara(nome) {
    history.replaceState(history.state, '', '#' + nome);
    mostrarTela(nome);
}

function voltar() {
    if (history.state && history.state.dentroDoApp) {
        history.back();
    } else {
        trocarPara('menu');
    }
}

function telaDoEndereco() {
    return location.hash.replace('#', '');
}

window.addEventListener('popstate', () => {
    mostrarTela(telaDoEndereco(), true);
});
