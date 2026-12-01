// ===== Liga tudo (este arquivo é carregado por último) =====

document.querySelectorAll('.botao-voltar').forEach((botao) => {
    botao.setAttribute('aria-describedby', 'dica-voltar');
    botao.addEventListener('click', voltar);
});
const dicaVoltar = document.createElement('span');
dicaVoltar.id = 'dica-voltar';
dicaVoltar.className = 'so-leitor';
dicaVoltar.textContent = 'Volta para a tela anterior';
document.body.appendChild(dicaVoltar);

guardarTextosDaPagina();
aplicarAjustes();
desenharIcones();

document.querySelectorAll('[data-ir]').forEach((botao) => {
    botao.addEventListener('click', () => irPara(botao.dataset.ir));
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (evento) => {
        evento.preventDefault();
        irPara(link.getAttribute('href').replace('#', ''));
    });
});

const primeiraTela = telaDoEndereco();
if (primeiraTela === '' || primeiraTela === 'carregamento' || primeiraTela === 'boas_vindas') {
    trocarPara('carregamento');
} else {
    mostrarTela(primeiraTela);
}

if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
}
