// ===== Comparar preços (a balança do Figma) =====
// Abre a partir do cartão do produto. Mostra os produtos da mesma categoria,
// do mais barato para o mais caro, e fala a lista.
// O produto escolhido vem da tela Ler código (variável produtoParaComparar).

const listaComparar = document.getElementById('lista-comparar');
const subtituloComparar = document.getElementById('comparar-subtitulo');

// A frase de um produto da lista: "1º: Achocolatado em Pó, Toddy, 370 gramas, 9 reais e 49 centavos."
function fraseDoProduto(produto, posicao) {
    return t('{numero}º: {nome}, {marca}, {peso}, {preco}.', {
        numero: posicao + 1, nome: produto.nome, marca: produto.marca,
        peso: produto.peso, preco: precoFalado(produto.preco),
    });
}

registrarTela('comparar', {
    async aoAbrir() {
        listaComparar.innerHTML = '';

        // Abriu pelo endereço, sem escolher um produto antes
        if (!produtoParaComparar) {
            subtituloComparar.textContent = t('Leia o código de um produto primeiro.');
            falar(t('Comparar preços. Leia o código de barras de um produto primeiro.'));
            return;
        }

        // A categoria fica em português para pedir a lista ao servidor;
        // na tela e na fala ela aparece traduzida: t(categoria)
        const { categoria, codigo } = produtoParaComparar;
        subtituloComparar.textContent = t('{categoria}: do mais barato para o mais caro', { categoria: t(categoria) });

        let lista;
        try {
            lista = await buscarProdutosDaCategoria(categoria);
        } catch (erro) {
            falar(t('Não consegui falar com o servidor do vozver. Confira a internet.'));
            return;
        }

        // Um item da lista para cada produto. O escolhido fica destacado.
        lista.forEach((produto, posicao) => {
            const ehOEscolhido = produto.codigo === codigo;
            const item = document.createElement('li');
            item.className = 'item-produto' + (ehOEscolhido ? ' escolhido' : '');
            item.innerHTML = `
                <span class="item-posicao" aria-hidden="true">${t('{numero}º', { numero: posicao + 1 })}</span>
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

        // Monta a frase: "1º: Café 3 Corações, 500 gramas, 17 reais e 90 centavos. 2º: ..."
        const frases = lista.map(fraseDoProduto);
        falar(t('Comparar preços de {categoria}, do mais barato para o mais caro. {frases}',
                { categoria: t(categoria), frases: frases.join(' ') }));
    },
});
