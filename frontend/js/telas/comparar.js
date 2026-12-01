// ===== Comparar preços (a balança do Figma) =====

const listaComparar = document.getElementById('lista-comparar');
const subtituloComparar = document.getElementById('comparar-subtitulo');

function fraseDoProduto(produto, posicao) {
    return t('{ordem}: {nome}, {marca}, {peso}, {preco}.', {
        ordem: ordinal(posicao + 1), nome: produto.nome, marca: produto.marca,
        peso: produto.peso, preco: precoFalado(produto.preco),
    });
}

registrarTela('comparar', {
    async aoAbrir() {
        listaComparar.innerHTML = '';

        if (!produtoParaComparar) {
            subtituloComparar.textContent = t('Leia o código de um produto primeiro.');
            falar(t('Comparar preços. Leia o código de barras de um produto primeiro.'));
            return;
        }

        const { categoria, codigo } = produtoParaComparar;
        subtituloComparar.textContent = t('{categoria}: do mais barato para o mais caro', { categoria: t(categoria) });

        let lista;
        try {
            lista = await buscarProdutosDaCategoria(categoria);
        } catch (erro) {
            falar(t('Não consegui falar com o servidor do vozver. Confira a internet.'));
            return;
        }

        lista.forEach((produto, posicao) => {
            const ehOEscolhido = produto.codigo === codigo;
            const item = document.createElement('li');
            item.className = 'item-produto' + (ehOEscolhido ? ' escolhido' : '');
            item.innerHTML = `
                <span class="item-posicao" aria-hidden="true">${ordinal(posicao + 1)}</span>
                <span class="item-textos" aria-hidden="true">
                    <span class="item-marca">${escapar(produto.marca)}</span>
                    <span class="item-nome">${escapar(produto.nome)}</span>
                    <span class="item-detalhe">${escapar(produto.peso)}${ehOEscolhido ? ' · ' + t('você escolheu') : ''}</span>
                    <span class="item-preco">${precoEmTexto(produto.preco)}</span>
                </span>
                <span class="so-leitor">${escapar(fraseDoProduto(produto, posicao))}${ehOEscolhido ? ' ' + t('Este é o produto que você escolheu.') : ''}</span>
            `;
            listaComparar.appendChild(item);
        });

        const frases = lista.map(fraseDoProduto);
        falar(t('Comparar preços de {categoria}, do mais barato para o mais caro. {frases}',
                { categoria: t(categoria), frases: frases.join(' ') }));
    },
});
