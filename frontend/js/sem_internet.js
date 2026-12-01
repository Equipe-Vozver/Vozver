// ===== Busca sem internet (plano reserva do Demoday) =====

// As regras da busca são as MESMAS do backend/produtos_teste.py: mudou lá, mude aqui também.
let dadosSemInternet = null;

async function carregarDadosSemInternet() {
    if (dadosSemInternet === null) {
        const resposta = await fetch('dados/produtos_offline.json');
        if (!resposta.ok) {
            throw new Error('Não achei a cópia dos produtos');
        }
        dadosSemInternet = await resposta.json();
    }
    return dadosSemInternet;
}

function simplificar(texto) {
    return String(texto)
        .normalize('NFD')
        .replace(/\p{Mn}/gu, '')
        .replace(/[^\p{L}\p{N}_\s]/gu, ' ')
        .toLowerCase()
        .trim();
}

function separarPalavras(texto) {
    return texto.split(/\s+/).filter((palavra) => palavra !== '');
}

function palavrasDaBusca(texto, dados) {
    const palavras = [];
    for (const palavra of separarPalavras(simplificar(texto))) {
        if (dados.palavras_ignoradas.includes(palavra)) {
            continue;
        }
        palavras.push(...separarPalavras(dados.apelidos[palavra] || palavra));
    }
    return palavras;
}

function palavraAparece(palavra, texto) {
    return separarPalavras(texto).some((doTexto) =>
        palavra === doTexto || palavra === doTexto + 's' || palavra + 's' === doTexto);
}

function ordemDePreco(produto) {
    return produto.preco_por_quilo !== null ? produto.preco_por_quilo : produto.preco;
}

function maisParecidos(produtos, texto, dados) {
    const palavras = palavrasDaBusca(texto, dados);
    const encontrados = [];
    for (const produto of produtos) {
        const ondeProcurar = simplificar(`${produto.nome} ${produto.marca} ${produto.categoria}`);
        const acertos = palavras.filter((palavra) => palavraAparece(palavra, ondeProcurar)).length;
        if (acertos > 0) {
            encontrados.push({ acertos, produto });
        }
    }
    const melhor = Math.max(0, ...encontrados.map((item) => item.acertos));
    return encontrados
        .filter((item) => item.acertos === melhor)
        .map((item) => item.produto)
        .sort((a, b) => ordemDePreco(a) - ordemDePreco(b));
}

function comOndeFica(produto, de, dados) {
    const caminhosDaqui = dados.caminhos[de] || dados.caminhos[0];
    const secao = produto.secao ? `, ${produto.secao}` : '';
    return {
        ...produto,
        onde_fica: `${produto.categoria} fica no corredor ${produto.corredor}${secao}. ` +
            caminhosDaqui[produto.corredor],
    };
}

// ---------- As 3 buscas (as mesmas da API) ----------

async function codigoSemInternet(codigo) {
    const dados = await carregarDadosSemInternet();
    const produto = dados.produtos.find((item) => item.codigo === codigo);
    return produto ? comOndeFica(produto, 0, dados) : null;
}

async function nomeSemInternet(texto, de) {
    const dados = await carregarDadosSemInternet();
    return maisParecidos(dados.produtos, texto, dados).map((produto) => comOndeFica(produto, de, dados));
}

async function categoriaSemInternet(categoria) {
    const dados = await carregarDadosSemInternet();
    const procurada = simplificar(categoria);
    return dados.produtos
        .filter((produto) => simplificar(produto.categoria) === procurada)
        .sort((a, b) => ordemDePreco(a) - ordemDePreco(b))
        .map((produto) => comOndeFica(produto, 0, dados));
}
