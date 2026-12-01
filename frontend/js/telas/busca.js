// ===== Buscar por voz =====

const Reconhecedor = window.SpeechRecognition || window.webkitSpeechRecognition;
const seletorOndeEstou = document.getElementById('onde-estou');
const botaoMicrofone = document.getElementById('botao-microfone');
const textoMicrofone = document.getElementById('texto-microfone');
const campoBusca = document.getElementById('campo-busca');
const resumoBusca = document.getElementById('busca-resumo');

const SEM_DITADO = 'Este navegador não tem ditado. Digite o nome do produto no campo de busca.';

let reconhecedor = null;
let ouvindo = false;
let resultados = [];

function mostrarOuvindo(sim) {
    ouvindo = sim;
    botaoMicrofone.classList.toggle('ouvindo', sim);
    botaoMicrofone.setAttribute('aria-pressed', sim ? 'true' : 'false');
    textoMicrofone.textContent = t(sim ? 'Ouvindo... toque para parar' : 'Toque e fale o produto');
}

function mudarCorredor(numero) {
    corredorAtual = numero;
    seletorOndeEstou.value = String(numero);
}

function confirmarOndeEsta() {
    falar(corredorAtual === 0 ? t('Certo, você está na entrada.')
                              : t('Certo, você está no corredor {numero}.', { numero: corredorAtual }));
}

registrarTela('busca', {
    aoAbrir() {
        seletorOndeEstou.value = String(corredorAtual);
        mostrarOuvindo(false);
        const ondeEsta = corredorAtual === 0 ? '' : t('Você está no corredor {numero}.', { numero: corredorAtual }) + ' ';
        if (Reconhecedor) {
            falar(t('Buscar por voz. {ondeEsta}Toque no microfone e fale o nome do produto, por exemplo: Toddy, sal ou miojo. ' +
                    'Para dizer onde você está, fale: estou no corredor 2.', { ondeEsta }));
        } else {
            falar(t('Buscar. {ondeEsta}{semDitado}', { ondeEsta, semDitado: t(SEM_DITADO) }));
        }
    },
    aoSair() {
        if (reconhecedor && ouvindo) {
            reconhecedor.abort();
        }
        mostrarOuvindo(false);
    },
});

// ---------- Microfone ----------
botaoMicrofone.addEventListener('click', () => {
    if (!Reconhecedor) {
        falar(t(SEM_DITADO));
        campoBusca.focus();
        return;
    }

    if (ouvindo) {
        reconhecedor.stop();
        return;
    }

    pararDeFalar();

    reconhecedor = new Reconhecedor();
    reconhecedor.lang = emIngles() ? 'en-US' : 'pt-BR';
    reconhecedor.interimResults = false;
    reconhecedor.maxAlternatives = 1;

    reconhecedor.onresult = (evento) => {
        const texto = evento.results[0][0].transcript;
        campoBusca.value = texto;
        buscar(texto);
    };

    reconhecedor.onerror = (evento) => {
        if (evento.error === 'not-allowed') {
            falar(t('O vozver precisa do microfone. Permita o uso do microfone no navegador, ou digite o produto.'));
        } else if (evento.error === 'network') {
            falar(t('Sem internet o microfone não funciona. Digite o nome do produto no campo de busca.'));
        } else if (evento.error === 'no-speech') {
            falar(t('Não ouvi nada. Toque no microfone e fale de novo.'));
        } else if (evento.error !== 'aborted') {
            falar(t('Não entendi. Toque no microfone e fale de novo, ou digite o produto.'));
        }
    };

    reconhecedor.onend = () => mostrarOuvindo(false);

    reconhecedor.start();
    mostrarOuvindo(true);
});

// ---------- Campo de texto ----------
document.getElementById('form-busca').addEventListener('submit', (evento) => {
    evento.preventDefault();
    buscar(campoBusca.value);
});

// ---------- Onde você está agora ----------
seletorOndeEstou.addEventListener('change', () => {
    corredorAtual = Number(seletorOndeEstou.value);
    confirmarOndeEsta();
});

// ---------- "Estou no corredor 2" (falando ou digitando) ----------
const NUMEROS_FALADOS = { um: 1, dois: 2, tres: 3, quatro: 4, one: 1, two: 2, three: 3, four: 4 };

function entenderOndeEstou(texto) {
    const simples = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    const naEntrada = simples.match(/\b(estou|to) na entrada\b/) || simples.match(/\b(i am|i'?m) at the entrance\b/);
    if (naEntrada) {
        return { corredor: 0, resto: simples.replace(naEntrada[0], '') };
    }

    const noCorredor = simples.match(/\b(estou|to) no corredor (\d+|um|dois|tres|quatro)\b/)
        || simples.match(/\b(i am|i'?m) in aisle (\d+|one|two|three|four)\b/);
    if (!noCorredor) {
        return null;
    }
    const numero = NUMEROS_FALADOS[noCorredor[2]] || Number(noCorredor[2]);
    return { corredor: numero, resto: simples.replace(noCorredor[0], '') };
}

// ---------- Buscar na API e mostrar ----------
async function buscar(texto) {
    if (texto.trim() === '') {
        falar(t('Fale ou digite o nome de um produto.'));
        return;
    }

    const ondeEsta = entenderOndeEstou(texto);
    if (ondeEsta) {
        const ultimoCorredor = seletorOndeEstou.options.length - 1;
        if (ondeEsta.corredor > ultimoCorredor) {
            falar(t('Esse corredor não existe. O mercado tem os corredores de 1 a {ultimo}.', { ultimo: ultimoCorredor }));
            return;
        }
        mudarCorredor(ondeEsta.corredor);
        texto = ondeEsta.resto;

        if (texto.replace(/[^a-z0-9]/g, '') === '') {
            confirmarOndeEsta();
            return;
        }
    }

    try {
        resultados = await buscarProdutosPorNome(texto);
    } catch (erro) {
        falar(t('Não consegui falar com o servidor do vozver. Confira a internet.'));
        return;
    }
    if (resultados.length === 0) {
        resumoBusca.textContent = t('Não encontrei "{texto}".', { texto });
        falar(t('Não encontrei {texto}. Tente falar de outro jeito, por exemplo: Toddy, sal ou miojo.', { texto }));
        return;
    }

    resumoBusca.textContent = '';
    mudarCorredor(resultados[0].corredor);
    irPara('resultado');
}
