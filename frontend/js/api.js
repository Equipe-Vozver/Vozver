// ===== Conversa com a API (o servidor em Python) =====
// Explicação completa: docs/GUIA-COMPLETO.md, seção 5.1.9

// Pergunta ao servidor; sem resposta em 4 s (ou com erro), usa a cópia do celular (sem_internet.js)
async function perguntarAoServidor(endereco, semInternet) {
    try {
        const resposta = await fetch(endereco, { signal: AbortSignal.timeout(4000) });
        const tipo = resposta.headers.get('content-type') || '';
        if (resposta.status === 404 && tipo.includes('json')) {
            return null;
        }
        if (resposta.ok) {
            return await resposta.json();
        }
    } catch (erro) {}
    return semInternet();
}

async function buscarProdutoPorCodigo(codigo) {
    const produto = await perguntarAoServidor('api/produtos/codigo/' + encodeURIComponent(codigo),
        () => codigoSemInternet(codigo));
    return traduzirProduto(produto);
}

async function buscarProdutosPorNome(texto) {
    const busca = buscaEmPortugues(texto);
    const de = corredorAtual;
    const lista = await perguntarAoServidor('api/produtos/busca?texto=' + encodeURIComponent(busca) + '&de=' + de,
        () => nomeSemInternet(busca, de));
    return lista.map((produto) => traduzirProduto(produto, de));
}

async function buscarProdutosDaCategoria(categoria) {
    const lista = await perguntarAoServidor('api/produtos/categoria/' + encodeURIComponent(categoria),
        () => categoriaSemInternet(categoria));
    return lista.map((produto) => traduzirProduto(produto));
}

// ---------- Ajudantes para mostrar e falar preços ----------

// O preço vem em CENTAVOS (1890 = R$ 18,90): conta com número inteiro não tem erro de arredondamento
function precoEmTexto(centavos) {
    const numero = (centavos / 100).toFixed(2);
    return 'R$ ' + (emIngles() ? numero : numero.replace('.', ','));
}

function precoFalado(centavos) {
    const reais = Math.floor(centavos / 100);
    const resto = centavos % 100;
    const moeda = reais === 1 ? t('real') : t('reais');
    if (resto === 0) {
        return `${reais} ${moeda}`;
    }
    return t('{reais} {moeda} e {centavos} {unidade}', {
        reais, moeda, centavos: resto, unidade: t(resto === 1 ? 'centavo' : 'centavos'),
    });
}

// Segurança (XSS): todo texto que vai para o innerHTML passa por aqui
function escapar(texto) {
    return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// ---------- Onde a pessoa provavelmente está ----------
// 0 = entrada. Fica só na memória: não salvamos por onde a pessoa anda (LGPD)
let corredorAtual = 0;
