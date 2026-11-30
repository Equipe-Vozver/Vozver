// ===== Conversa com a API (o servidor em Python) =====
// O site pede os produtos ao servidor (backend/main.py) usando fetch().
// O servidor responde em JSON (um texto com o formato de um objeto do JavaScript).
//
// Rotas da API:
//   GET api/produtos/codigo/7890000000011   -> um produto pelo código de barras
//   GET api/produtos/busca?texto=arroz      -> produtos pelo nome (busca por voz)
//   GET api/produtos/categoria/Café         -> produtos da mesma categoria (comparar preços)
//
// SEM INTERNET: se o servidor não responder em 4 segundos (ou der erro),
// a resposta vem da cópia dos produtos guardada no celular (js/sem_internet.js).
//
// EM INGLÊS: o servidor só fala português. Os produtos que chegam passam pelo
// traduzirProduto() e a busca passa pelo buscaEmPortugues() (os dois estão em js/idioma.js).

// Pergunta ao servidor. Se não der, usa o plano reserva "semInternet".
async function perguntarAoServidor(endereco, semInternet) {
    try {
        // AbortSignal.timeout: desiste depois de 4 segundos (Wi-Fi ligado, mas sem internet)
        const resposta = await fetch(endereco, { signal: AbortSignal.timeout(4000) });
        // 404 em JSON = a nossa API respondeu "não encontrado".
        // 404 sem JSON = não tem API nesse endereço (ex.: Live Server): usa a cópia guardada.
        const tipo = resposta.headers.get('content-type') || '';
        if (resposta.status === 404 && tipo.includes('json')) {
            return null;
        }
        if (resposta.ok) {
            return await resposta.json();
        }
    } catch (erro) {
        // Sem internet ou demorou demais: segue para a cópia guardada
    }
    return semInternet();
}

// Procura um produto pelo código de barras. Devolve null se não achar.
async function buscarProdutoPorCodigo(codigo) {
    const produto = await perguntarAoServidor('api/produtos/codigo/' + encodeURIComponent(codigo),
        () => codigoSemInternet(codigo));
    return traduzirProduto(produto);
}

// Procura pelo que a pessoa falou ou digitou. Devolve uma lista (do mais barato ao mais caro).
async function buscarProdutosPorNome(texto) {
    const busca = buscaEmPortugues(texto);   // em inglês: "salt" vira "sal"
    const de = corredorAtual;                // o caminho começa de onde a pessoa está
    const lista = await perguntarAoServidor('api/produtos/busca?texto=' + encodeURIComponent(busca) + '&de=' + de,
        () => nomeSemInternet(busca, de));
    return lista.map((produto) => traduzirProduto(produto, de));
}

// Produtos da mesma categoria, do mais barato para o mais caro (a balança)
async function buscarProdutosDaCategoria(categoria) {
    const lista = await perguntarAoServidor('api/produtos/categoria/' + encodeURIComponent(categoria),
        () => categoriaSemInternet(categoria));
    return lista.map((produto) => traduzirProduto(produto));
}

// ---------- Ajudantes para mostrar e falar preços ----------
// O preço vem em centavos (1890 = R$ 18,90) para não ter erro de conta com vírgula.

// 1890 vira "R$ 18,90" (para mostrar na tela). Em inglês o centavo vem depois do ponto: "R$ 18.90"
function precoEmTexto(centavos) {
    const numero = (centavos / 100).toFixed(2);
    return 'R$ ' + (emIngles() ? numero : numero.replace('.', ','));
}

// 1890 vira "18 reais e 90 centavos" (para o app falar certinho)
function precoFalado(centavos) {
    const reais = Math.floor(centavos / 100);
    const resto = centavos % 100;
    // 1 real (no singular); 2 reais, 3 reais... (no plural)
    const moeda = reais === 1 ? t('real') : t('reais');
    if (resto === 0) {
        return `${reais} ${moeda}`;
    }
    return t('{reais} {moeda} e {centavos} {unidade}', {
        reais, moeda, centavos: resto, unidade: t(resto === 1 ? 'centavo' : 'centavos'),
    });
}

// Protege o HTML: troca < > & " por códigos, para um texto nunca virar código na página
function escapar(texto) {
    return String(texto)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
// ---------- Onde a pessoa provavelmente está ----------
// 0 = entrada; 1 a 4 = um corredor. O app "deduz": quando a pessoa acha um produto
// (pela busca ou pelo leitor de código), ela vai até o corredor dele.
// Fica só na memória do app e some quando ele fecha: não salvamos por onde a pessoa anda (LGPD).
let corredorAtual = 0;