// ===== Resultado da busca por voz =====

const resumoResultado = document.getElementById('resultado-resumo');
const corredorResultado = document.getElementById('resultado-corredor');
const caminhoResultado = document.getElementById('resultado-caminho');
const listaResultado = document.getElementById('lista-resultado');

let produtoDoCaminho = null;

function mostrarCaminho(produto) {
    produtoDoCaminho = produto;
    const secao = produto.secao ? ` · ${t(produto.secao)}` : '';
    corredorResultado.textContent = t('Corredor {numero}{secao}', { numero: produto.corredor, secao });
    caminhoResultado.textContent = produto.onde_fica;
}

function precoPorQuiloEmTexto(produto) {
    if (!produto.preco_por_quilo) {
        return '';
    }
    return t('{preco} o {medida}', { preco: precoEmTexto(produto.preco_por_quilo), medida: t(produto.medida_comparacao) });
}

function mostrarListaDoResultado() {
    listaResultado.innerHTML = '';
    resultados.forEach((produto, posicao) => {
        const quilo = precoPorQuiloEmTexto(produto);
        const item = document.createElement('li');
        item.innerHTML = `
            <button class="item-produto${posicao === 0 ? ' escolhido' : ''}" type="button" data-posicao="${posicao}">
                <span class="item-posicao" aria-hidden="true">${ordinal(posicao + 1)}</span>
                <span class="item-textos">
                    <span class="item-marca">${escapar(produto.marca)}</span>
                    <span class="item-nome">${escapar(produto.nome)}</span>
                    <span class="item-detalhe">${escapar(produto.peso)}${quilo ? ' · ' + quilo : ''}</span>
                    <span class="item-preco">${precoEmTexto(produto.preco)}</span>
                </span>
            </button>
        `;
        listaResultado.appendChild(item);
    });
}

registrarTela('resultado', {
    aoAbrir({ voltando }) {
        if (resultados.length === 0) {
            trocarPara('busca');
            return;
        }
        if (voltando && produtoDoCaminho) {
            falar(t('Resultado. {nome}, corredor {numero}.', { nome: produtoDoCaminho.nome, numero: produtoDoCaminho.corredor }));
            return;
        }

        const maisEmConta = resultados[0];
        const quantos = resultados.length === 1 ? t('um produto') : t('{quantos} produtos', { quantos: resultados.length });
        resumoResultado.textContent = resultados.length === 1
            ? t('Encontrei um produto.')
            : t('Encontrei {quantos}, do mais em conta para o mais caro.', { quantos });
        mostrarCaminho(maisEmConta);
        mostrarListaDoResultado();

        falar(t('Encontrei {quantos}. O mais em conta é {nome}, {marca}, {preco}. {ondeFica} Toque em um produto da lista para ouvir mais.', {
            quantos, nome: maisEmConta.nome, marca: maisEmConta.marca,
            preco: precoFalado(maisEmConta.preco), ondeFica: maisEmConta.onde_fica,
        }));
    },
});

listaResultado.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button');
    if (!botao) {
        return;
    }
    listaResultado.querySelectorAll('.item-produto').forEach((b) => b.classList.remove('escolhido'));
    botao.classList.add('escolhido');

    const produto = resultados[botao.dataset.posicao];
    mostrarCaminho(produto);
    const quilo = produto.preco_por_quilo
        ? ' ' + t('Sai {preco} o {medida}.', { preco: precoFalado(produto.preco_por_quilo), medida: t(produto.medida_comparacao) })
        : '';
    falar(t('{nome}, {marca}, {peso}. Preço: {preco}.', {
        nome: produto.nome, marca: produto.marca, peso: produto.peso, preco: precoFalado(produto.preco),
    }) + quilo + ' ' + produto.onde_fica);
});

document.getElementById('botao-ouvir-caminho').addEventListener('click', () => {
    if (produtoDoCaminho) {
        falar(produtoDoCaminho.onde_fica);
    }
});

// ---------- Mapa da loja ----------
const posicaoNoMapa = {
    1: 'à esquerda, o primeiro a partir da entrada',
    2: 'à esquerda, o segundo a partir da entrada',
    3: 'à esquerda, no fundo da loja',
    4: 'à direita, no fundo da loja',
};

document.getElementById('botao-ver-mapa').addEventListener('click', () => irPara('mapa'));

registrarTela('mapa', {
    aoAbrir() {
        if (!produtoDoCaminho) {
            trocarPara('busca');
            return;
        }
        const produto = produtoDoCaminho;
        document.getElementById('mapa-corredor-nome').textContent = corredorResultado.textContent;

        document.querySelectorAll('.mapa-corredor').forEach((corredor) => {
            corredor.classList.toggle('destaque', Number(corredor.dataset.corredor) === produto.corredor);
        });

        const secao = produto.secao ? `, ${t(produto.secao)},` : '';
        const cor = t(config.tema === 'escuro' ? 'branco' : 'azul');
        const descricao = t('Mapa da loja. O corredor {numero}{secao} está pintado de {cor}, {posicao}.', {
            numero: produto.corredor, secao, cor, posicao: t(posicaoNoMapa[produto.corredor]),
        });
        document.getElementById('mapa-loja').setAttribute('aria-label', descricao);
        falar(descricao);
    },
});
