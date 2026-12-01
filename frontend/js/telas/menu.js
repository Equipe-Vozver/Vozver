// ===== Menu =====

const botoesDoMenu = document.querySelectorAll('.cartao-menu');
const pilula = document.getElementById('pilula');
let botaoEscolhido = null;

function limparEscolha() {
    botaoEscolhido = null;
    botoesDoMenu.forEach((botao) => botao.classList.remove('escolhido'));
    pilula.hidden = true;
}

registrarTela('menu', {
    aoAbrir() {
        limparEscolha();
        falar(t('Menu. Toque em um botão para ouvir o que ele faz. Toque de novo para abrir.'));
    },
});

botoesDoMenu.forEach((botao) => {
    botao.addEventListener('click', () => {
        if (botaoEscolhido === botao) {
            irPara(botao.dataset.tela);
            return;
        }

        limparEscolha();
        botaoEscolhido = botao;
        botao.classList.add('escolhido');

        const nome = botao.querySelector('.nome-menu').textContent;
        document.getElementById('pilula-nome').textContent = nome;
        pilula.setAttribute('aria-label', t('Abrir {nome}', { nome }));
        pilula.hidden = false;

        falar(t('{nome}. {explicacao} Toque de novo para abrir.', { nome, explicacao: botao.dataset.explicacao }));
    });
});

pilula.addEventListener('click', () => {
    if (botaoEscolhido) {
        irPara(botaoEscolhido.dataset.tela);
    }
});
