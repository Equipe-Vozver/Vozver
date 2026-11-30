// ===== Resultado da busca por voz =====
// Abre quando a busca acha produtos (a busca guarda a lista em "resultados").
// Mostra em letras grandes o corredor e o caminho, e a lista do mais em conta
// para o mais caro. Assim a tela da busca fica limpa e ninguém precisa rolar.
// O botão de baixo (BUSCAR OUTRO PRODUTO) volta para a busca por voz.

const resumoResultado = document.getElementById('resultado-resumo');
const corredorResultado = document.getElementById('resultado-corredor');
const caminhoResultado = document.getElementById('resultado-caminho');
const listaResultado = document.getElementById('lista-resultado');

let produtoDoCaminho = null;   // o produto que está no cartão do caminho

// Escreve no cartão o corredor e como chegar até ele
function mostrarCaminho(produto) {
    produtoDoCaminho = produto;
    const secao = produto.secao ? ` · ${t(produto.secao)}` : '';   // a seção vem do banco
    corredorResultado.textContent = t('Corredor {numero}{secao}', { numero: produto.corredor, secao });
    caminhoResultado.textContent = produto.onde_fica;
}

// "R$ 24,98 o quilo" (só quando o produto veio do banco, que calcula o preço por quilo)
function precoPorQuiloEmTexto(produto) {
    if (!produto.preco_por_quilo) {
        return '';
    }
    return t('{preco} o {medida}', { preco: precoEmTexto(produto.preco_por_quilo), medida: t(produto.medida_comparacao) });
}

// Um botão para cada produto encontrado. O primeiro (o mais em conta) já vem destacado.
function mostrarListaDoResultado() {
    listaResultado.innerHTML = '';
    resultados.forEach((produto, posicao) => {
        const quilo = precoPorQuiloEmTexto(produto);
        const item = document.createElement('li');
                // Marca em cima (é ela que diferencia "Açúcar Refinado" de "Açúcar Refinado"),
        // e o preço embaixo do nome, para nunca sair do quadro, nem com a letra grande
        item.innerHTML = `
            <button class="item-produto${posicao === 0 ? ' escolhido' : ''}" type="button" data-posicao="${posicao}">
                <span class="item-posicao" aria-hidden="true">${t('{numero}º', { numero: posicao + 1 })}</span>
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
        // Abriu pelo endereço (#resultado) sem ter buscado nada: volta para a busca
        if (resultados.length === 0) {
            trocarPara('busca');
            return;
        }
        // Voltou do mapa: a tela continua como estava, só avisa onde a pessoa está
        if (voltando && produtoDoCaminho) {
            falar(t('Resultado. {nome}, corredor {numero}.', { nome: produtoDoCaminho.nome, numero: produtoDoCaminho.corredor }));
            return;
        }

        const maisEmConta = resultados[0];   // a lista já vem do mais em conta para o mais caro
        const quantos = resultados.length === 1 ? t('um produto') : t('{quantos} produtos', { quantos: resultados.length });
        // "do mais em conta para o mais caro" só faz sentido quando tem mais de um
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

// Toque num produto: destaca, troca o caminho do cartão e fala os detalhes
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

// Quem não guardou o caminho de primeira pode ouvir de novo
document.getElementById('botao-ouvir-caminho').addEventListener('click', () => {
    if (produtoDoCaminho) {
        falar(produtoDoCaminho.onde_fica);
    }
});

// ---------- Mapa da loja ----------
// Onde cada corredor fica no desenho (para a fala e para o leitor de tela)
const posicaoNoMapa = {
    1: 'à esquerda, o primeiro a partir da entrada',
    2: 'à esquerda, o segundo a partir da entrada',
    3: 'à esquerda, no fundo da loja',
    4: 'à direita, no fundo da loja',
};

document.getElementById('botao-ver-mapa').addEventListener('click', () => irPara('mapa'));

registrarTela('mapa', {
    aoAbrir() {
        // Abriu pelo endereço (#mapa) sem ter buscado nada: volta para a busca
        if (!produtoDoCaminho) {
            trocarPara('busca');
            return;
        }
        const produto = produtoDoCaminho;
        document.getElementById('mapa-corredor-nome').textContent = corredorResultado.textContent;

        // Pinta no mapa o corredor do produto
        document.querySelectorAll('.mapa-corredor').forEach((corredor) => {
            corredor.classList.toggle('destaque', Number(corredor.dataset.corredor) === produto.corredor);
        });

        // A mesma frase é falada e vira a descrição do mapa para o leitor de tela
        const secao = produto.secao ? `, ${t(produto.secao)},` : '';   // "corredor 2, Matinais, está"
        const cor = t(config.tema === 'escuro' ? 'branco' : 'azul');
        const descricao = t('Mapa da loja. O corredor {numero}{secao} está pintado de {cor}, {posicao}.', {
            numero: produto.corredor, secao, cor, posicao: t(posicaoNoMapa[produto.corredor]),
        });
        document.getElementById('mapa-loja').setAttribute('aria-label', descricao);
        falar(descricao);
    },
});
