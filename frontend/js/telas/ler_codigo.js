// ===== Ler código de barras =====

const TIPOS_DE_CODIGO = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'];

const video = document.getElementById('video-camera');
const cartaoProduto = document.getElementById('cartao-produto');
const avisoSemCamera = document.getElementById('sem-camera');

let fluxoDaCamera = null;
let leitor = null;
let lendo = false;
let relogioDaProcura = null;
let produtoAtual = null;
let produtoParaComparar = null;
let relogioDaDica = null;
const botaoLanterna = document.getElementById('botao-lanterna');

BarcodeDetectionAPI.setZXingModuleOverrides({
    locateFile(arquivo, pasta) {
        if (arquivo.endsWith('.wasm')) {
            return new URL('vendor/zxing_reader.wasm', location.href).href;
        }
        return pasta + arquivo;
    },
});

async function criarLeitor() {
    if ('BarcodeDetector' in window) {
        try {
            const suportados = await BarcodeDetector.getSupportedFormats();
            const tipos = TIPOS_DE_CODIGO.filter((tipo) => suportados.includes(tipo));
            if (tipos.length > 0) {
                return new BarcodeDetector({ formats: tipos });
            }
        } catch (erro) {}
    }
    return new BarcodeDetectionAPI.BarcodeDetector({ formats: TIPOS_DE_CODIGO });
}

// ---------- Ligar e desligar a câmera ----------
async function ligarCamera() {
    avisoSemCamera.hidden = true;

    // A câmera só funciona em endereço seguro (https) ou no próprio computador (localhost)
    if (!window.isSecureContext || !navigator.mediaDevices) {
        mostrarSemCamera(t('A câmera só funciona com endereço seguro (https). Use o campo Digitar o código.'));
        return;
    }

    try {
        fluxoDaCamera = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: 'environment' },
                width: { ideal: 1280 },
                height: { ideal: 720 },
                advanced: [{ focusMode: 'continuous' }],
            },
            audio: false,
        });
        video.srcObject = fluxoDaCamera;
        await video.play();

        if (!leitor) {
            leitor = await criarLeitor();
        }
        const trilha = fluxoDaCamera.getVideoTracks()[0];
        const recursos = trilha.getCapabilities ? trilha.getCapabilities() : {};
        botaoLanterna.hidden = !recursos.torch;

        if (!produtoAtual) {
            comecarAProcurar();
        }
    } catch (erro) {
        if (erro.name === 'NotAllowedError') {
            mostrarSemCamera(t('O vozver precisa usar a câmera. Toque em Ligar câmera e depois em Permitir.'));
        } else {
            mostrarSemCamera(t('Não consegui ligar a câmera. Toque em Ligar câmera para tentar de novo.'));
        }
    }
}

function desligarCamera() {
    lendo = false;
    clearTimeout(relogioDaProcura);
    clearTimeout(relogioDaDica);
    mostrarLanterna(false);
    if (fluxoDaCamera) {
        fluxoDaCamera.getTracks().forEach((parte) => parte.stop());
        fluxoDaCamera = null;
    }
    video.srcObject = null;
}

function mostrarSemCamera(texto) {
    document.getElementById('sem-camera-texto').textContent = texto;
    avisoSemCamera.hidden = false;
    falar(texto);
}

document.getElementById('botao-ligar-camera').addEventListener('click', ligarCamera);

// ---------- Lanterna (a luz do celular) ----------
async function mostrarLanterna(ligada) {
    botaoLanterna.setAttribute('aria-pressed', String(ligada));
    botaoLanterna.textContent = t(ligada ? 'Desligar lanterna' : 'Ligar lanterna');
    if (!fluxoDaCamera) {
        botaoLanterna.hidden = true;
        return;
    }
    try {
        await fluxoDaCamera.getVideoTracks()[0].applyConstraints({ advanced: [{ torch: ligada }] });
    } catch (erro) {}
}

botaoLanterna.addEventListener('click', () => {
    const ligar = botaoLanterna.getAttribute('aria-pressed') !== 'true';
    mostrarLanterna(ligar);
    falar(t(ligar ? 'Lanterna ligada.' : 'Lanterna desligada.'));
});

// ---------- Dica falada ----------
function comecarAProcurar() {
    lendo = true;
    clearTimeout(relogioDaDica);
    relogioDaDica = setTimeout(darDica, 10000);
    procurarCodigo();
}

function darDica() {
    if (!lendo || telaAtual !== 'ler_codigo') {
        return;
    }
    const lanterna = botaoLanterna.hidden ? '' : ' ' + t('Se estiver escuro, toque em Ligar lanterna.');
    falar(t('Ainda não achei o código. Ele costuma ficar atrás ou embaixo da embalagem. ' +
            'Gire o produto devagar, a um palmo da câmera.') + lanterna);
}

// ---------- Procurar o código na imagem ----------
async function procurarCodigo() {
    if (!lendo || !fluxoDaCamera) {
        return;
    }
    try {
        if (video.readyState >= 2) {
            const codigos = await leitor.detect(video);
            if (codigos.length > 0 && lendo) {
                codigoLido(codigos[0].rawValue);
                return;
            }
        }
    } catch (erro) {}
    relogioDaProcura = setTimeout(procurarCodigo, 250);
}

function codigoLido(codigo) {
    lendo = false;
    clearTimeout(relogioDaDica);
    if (navigator.vibrate) {
        navigator.vibrate(100);
    }
    mostrarProdutoDoCodigo(codigo);
}

function voltarALer() {
    if (telaAtual === 'ler_codigo' && fluxoDaCamera && !produtoAtual) {
        comecarAProcurar();
    }
}

// ---------- Buscar o produto na API e mostrar ----------
async function mostrarProdutoDoCodigo(codigo, digitado = false) {
    let produto;
    try {
        produto = await buscarProdutoPorCodigo(codigo);
    } catch (erro) {
        produto = undefined;   // undefined = não falou com o servidor; null = não achou o produto
    }

    if (!produto) {
        if (produto === undefined) {
            falar(t('Não consegui falar com o servidor do vozver. Confira a internet.'));
        } else {
            falar(t(digitado ? 'Produto não encontrado. Confira os números e tente de novo.'
                             : 'Produto não encontrado. Vou tentar de novo em 3 segundos.'));
        }
        if (!digitado) {
            setTimeout(voltarALer, 3000);
        }
        return;
    }

    mostrarCartao(produto);
    corredorAtual = produto.corredor;
    falar(t('{nome}, {marca}, {peso}. Preço: {preco}. Embaixo tem os botões: ouvir detalhes, comparar preços e ler outro.',
            { nome: produto.nome, marca: produto.marca, peso: produto.peso, preco: precoFalado(produto.preco) }));
}

function mostrarCartao(produto) {
    produtoAtual = produto;
    cartaoProduto.innerHTML = `
        <p class="produto-nome">${escapar(produto.nome)}</p>
        <p class="produto-info">${escapar(produto.marca)} · ${escapar(produto.peso)}</p>
        <p class="produto-preco">${precoEmTexto(produto.preco)}</p>
        <div class="linha-botoes">
            <button class="botao-pequeno" type="button" data-acao="detalhes"
                    aria-describedby="dica-detalhes">${t('Ouvir detalhes')}</button>
            <button class="botao-pequeno" type="button" data-acao="comparar" aria-label="${t('Comparar preços')}">
                <span class="icone-balanca" aria-hidden="true"></span>
            </button>
            <button class="botao-pequeno" type="button" data-acao="outro">${t('Ler outro')}</button>
        </div>
        <span id="dica-detalhes" class="so-leitor">${t('Fala os ingredientes e a tabela nutricional')}</span>
    `;
    cartaoProduto.hidden = false;
}

function fecharCartao() {
    produtoAtual = null;
    cartaoProduto.hidden = true;
    cartaoProduto.innerHTML = '';
}

cartaoProduto.addEventListener('click', (evento) => {
    const botao = evento.target.closest('button');
    if (!botao || !produtoAtual) {
        return;
    }
    const acao = botao.dataset.acao;

    if (acao === 'detalhes') {
        falar(t('Ingredientes: {ingredientes} Tabela nutricional: {nutricional}',
                { ingredientes: produtoAtual.ingredientes, nutricional: produtoAtual.nutricional }));
    }
    if (acao === 'comparar') {
        produtoParaComparar = produtoAtual;
        irPara('comparar');
    }
    if (acao === 'outro') {
        fecharCartao();
        falar(t('Aponte a câmera para o próximo código de barras.'));
        voltarALer();
    }
});

// ---------- Digitar o código (sem câmera) ----------
document.getElementById('form-codigo').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const campo = document.getElementById('campo-codigo');
    const codigo = campo.value.replace(/\D/g, '');
    if (codigo === '') {
        falar(t('Digite os números do código de barras.'));
        return;
    }
    lendo = false;
    fecharCartao();
    mostrarProdutoDoCodigo(codigo, true);
});

// ---------- Abrir e sair da tela ----------
registrarTela('ler_codigo', {
    aoAbrir({ voltando }) {
        if (!voltando) {
            fecharCartao();
            falar(t('Ler código de barras. Aponte a câmera para o código de barras do produto, devagar, a um palmo de distância.'));
        } else if (produtoAtual) {
            falar(t('{nome}. Embaixo tem os botões: ouvir detalhes, comparar preços e ler outro.', { nome: produtoAtual.nome }));
        }
        ligarCamera();
    },
    aoSair() {
        desligarCamera();
    },
});
