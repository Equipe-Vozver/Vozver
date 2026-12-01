// ===== Reconhecer produto =====

const videoReconhecer = document.getElementById('video-reconhecer');
const cartaoReconhecido = document.getElementById('cartao-reconhecido');

let modelo = null;
let cameraReconhecer = null;
let ultimoPalpite = '';
let vezesIguais = 0;

async function ligarReconhecimento() {
    try {
        if (!modelo) {
            modelo = await tmImage.load('modelo/model.json', 'modelo/metadata.json');
        }
        cameraReconhecer = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (telaAtual !== 'reconhecer') {
            desligarReconhecimento();
            return;
        }
        videoReconhecer.srcObject = cameraReconhecer;
        await videoReconhecer.play();
        olharACamera();
    } catch (erro) {
        falar(t('Não consegui ligar a câmera. Use o leitor de código de barras.'));
    }
}

function desligarReconhecimento() {
    if (cameraReconhecer) {
        cameraReconhecer.getTracks().forEach((parte) => parte.stop());
        cameraReconhecer = null;
    }
}

async function olharACamera() {
    if (!cameraReconhecer || !cartaoReconhecido.hidden) {
        return;
    }
    const notas = await modelo.predict(videoReconhecer);
    const melhor = notas.reduce((a, b) => (b.probability > a.probability ? b : a));

    // Só conta se for produto (a classe começa com o código de barras) e tiver 98% de certeza
    if (/^\d/.test(melhor.className) && melhor.probability >= 0.98) {
        vezesIguais = melhor.className === ultimoPalpite ? vezesIguais + 1 : 1;
        ultimoPalpite = melhor.className;
    } else {
        vezesIguais = 0;
    }

    // 4 olhadas seguidas com o mesmo produto: aí sim mostra
    if (vezesIguais === 4) {
        mostrarReconhecido(melhor.className.split(' ')[0]);
    } else {
        setTimeout(olharACamera, 500);
    }
}

async function mostrarReconhecido(codigo) {
    const produto = await buscarProdutoPorCodigo(codigo);
    if (!produto) {
        falar(t('Não achei esse produto. Use o leitor de código de barras.'));
        return;
    }
    cartaoReconhecido.innerHTML = `
        <p class="produto-info">${t('Parece ser')}</p>
        <p class="produto-nome">${escapar(produto.nome)}</p>
        <p class="produto-info">${escapar(produto.marca)} · ${escapar(produto.peso)}</p>
        <p class="produto-preco">${precoEmTexto(produto.preco)}</p>
        <div class="linha-botoes">
            <button class="botao-pequeno" type="button" data-acao="codigo">${t('Ler código de barras')}</button>
            <button class="botao-pequeno" type="button" data-acao="outro">${t('Reconhecer outro')}</button>
        </div>
    `;
    cartaoReconhecido.hidden = false;
    falar(t('Parece ser {nome}, {marca}. Preço: {preco}. Para confirmar e ouvir os detalhes, toque em Ler código de barras.',
            { nome: produto.nome, marca: produto.marca, preco: precoFalado(produto.preco) }));
}

cartaoReconhecido.addEventListener('click', (evento) => {
    const acao = evento.target.dataset.acao;
    if (acao === 'codigo') {
        irPara('ler_codigo');
    }
    if (acao === 'outro') {
        cartaoReconhecido.hidden = true;
        vezesIguais = 0;
        falar(t('Mostre a frente do próximo produto.'));
        olharACamera();
    }
});

registrarTela('reconhecer', {
    aoAbrir() {
        cartaoReconhecido.hidden = true;
        vezesIguais = 0;
        falar(t('Reconhecer produto. Mostre a frente da embalagem para a câmera, a um palmo de distância.'));
        ligarReconhecimento();
    },
    aoSair() {
        desligarReconhecimento();
    },
});
