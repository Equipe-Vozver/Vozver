# Guia completo do vozver

> **Para quem é este guia:** para a equipe vozver estudar o código inteiro antes do Demoday (01/12/2026) e conseguir explicar **qualquer parte** se o professor ou a banca perguntar.
>
> **Versão do código explicada aqui:** a da branch `feat/modelo-16-e-ajustes-finais` (30/11/2026): 16 produtos no Reconhecer, português e inglês, funcionando sem internet.
>
> **Como estudar:** leia na ordem. As partes 1 a 4 dão a visão geral (o "mapa"). A parte 5 explica **cada arquivo**. A parte 6 mostra os **caminhos completos** (o que acontece do toque até a fala). No fim tem um **banco de perguntas e respostas** para treinar.

---

## Sumário

1. [O que é o vozver](#1-o-que-é-o-vozver)
2. [Como as peças se conectam (a arquitetura)](#2-como-as-peças-se-conectam-a-arquitetura)
3. [Todas as ferramentas que usamos e por quê](#3-todas-as-ferramentas-que-usamos-e-por-quê)
4. [As pastas do projeto](#4-as-pastas-do-projeto)
5. [Arquivo por arquivo](#5-arquivo-por-arquivo)
   - 5.1 Front-end: `index.html`, CSS, JavaScript, service worker, manifest, dados, modelo, vendor
   - 5.2 Back-end: `main.py`, `banco.py`, `produtos_teste.py`, `corredores.py`, `gerar_dados_offline.py`, `banco.sql`
6. [Os caminhos completos (do toque até a fala)](#6-os-caminhos-completos-do-toque-até-a-fala)
7. [Segurança e LGPD](#7-segurança-e-lgpd)
8. [Acessibilidade](#8-acessibilidade)
9. [Funcionando sem internet (o plano do Demoday)](#9-funcionando-sem-internet-o-plano-do-demoday)
10. [Como fazer manutenção (receitas)](#10-como-fazer-manutenção-receitas)
11. [Limitações conhecidas e próximos passos](#11-limitações-conhecidas-e-próximos-passos)
12. [Glossário](#12-glossário)
13. [Perguntas que o professor pode fazer (com respostas)](#13-perguntas-que-o-professor-pode-fazer-com-respostas)

---

## 1. O que é o vozver

### 1.1 Em uma frase

O **vozver** é um app de celular para **pessoas com baixa visão** fazerem compras no mercado **com autonomia**: o app **fala** tudo o que aparece na tela, **reconhece** o produto pela embalagem, **lê o código de barras**, diz o **preço**, **compara preços** da mesma categoria e explica **em qual corredor** cada produto fica e **como chegar lá**.

Slogan: **"Ouça, Encontre, Escolha."**

### 1.2 O problema que resolvemos

Quem tem baixa visão tem dificuldade para:

- ler o nome, o peso e o preço nas embalagens e nas etiquetas;
- saber onde fica cada produto no mercado;
- comparar preços (as letras das etiquetas são pequenas);
- ler ingredientes e a tabela nutricional (alergias, dieta).

Normalmente a pessoa precisa pedir ajuda a um funcionário ou a um acompanhante. O vozver devolve essa **autonomia**.

> **Importante:** o público é **pessoas com baixa visão** (enxergam pouco), não pessoas cegas. Por isso o app tem letras **grandes**, **alto contraste**, tema **escuro**, **e também** fala tudo em voz alta.

### 1.3 O que o app faz (as funções do MVP)

| Função | O que a pessoa faz | O que o app responde |
|---|---|---|
| **Buscar por voz** | Fala ou digita "sal" | "Sal fica no corredor 3, Mercearia. Da entrada, siga em frente e entre no terceiro corredor à esquerda." + lista do mais em conta para o mais caro |
| **Reconhecer produto** | Mostra a **frente** da embalagem para a câmera | "Parece ser Achocolatado em Pó, Nescau. Preço: 11 reais e 99 centavos." |
| **Ler código de barras** | Aponta a câmera para o código | Nome, marca, peso e preço; botões para ouvir **ingredientes e tabela nutricional**, **comparar preços** e ler outro |
| **Comparar preços** (a balança) | Toca na balança no cartão do produto | Lista da mesma categoria, do mais barato para o mais caro, falada em voz alta |
| **Mapa da loja** | Toca em "Ver no mapa" | Desenho da loja com o corredor do produto pintado |
| **Ajustes** | Tema, Fonte, Voz, Idioma | Claro/escuro, 5 tamanhos de letra, 5 velocidades de voz, português/inglês |
| **Política de Privacidade** | Abre nos Ajustes | Texto da LGPD em português ou inglês |

### 1.4 Quem fez

Equipe vozver: **Alexsandra, Daniel, Gabriel, Isabella, Laryssa, Melissa e Samuel**, estudantes do **Pró-Profissão** (Instituto PROA + SENAC). O critério do curso é **Desenvolvimento web com Python**: por isso o servidor e a API são em **Python (FastAPI)**.

### 1.5 Onde está

- **Site no ar:** <https://vozver.onrender.com>
- **Código:** GitHub, organização `Equipe-Vozver`, repositório `Vozver`.
- Cada **merge na `main`** atualiza o site no Render sozinho (deploy automático).

---

## 2. Como as peças se conectam (a arquitetura)

### 2.1 O desenho geral

```
            CELULAR (navegador Chrome)                          INTERNET
 ┌───────────────────────────────────────────────┐
 │  index.html  +  CSS  +  JavaScript            │
 │                                               │
 │  Telas (js/telas/*.js) ──► api.js ──fetch()───┼──────►  RENDER (servidor)
 │        │                     │                │         ┌──────────────────────┐
 │        │                     │ sem resposta   │         │ Python + FastAPI     │
 │        │                     │ em 4 segundos  │         │ backend/main.py      │
 │        │                     ▼                │         │   /api/produtos/...  │
 │        │            sem_internet.js           │         │   + entrega o site   │
 │        │            (busca no JSON guardado)  │         └──────────┬───────────┘
 │        │                                      │                    │ SQL (%s)
 │        ▼                                      │                    ▼
 │  falar() ─► voz do celular (speechSynthesis)  │         AIVEN (banco MySQL 8)
 │  câmera ─► leitor de código / TensorFlow.js   │         ┌──────────────────────┐
 │                                               │         │ tabelas + vw_produtos│
 │  sw.js (service worker): guarda TODOS os      │         └──────────────────────┘
 │  arquivos no celular para funcionar offline   │
 └───────────────────────────────────────────────┘
```

### 2.2 Explicando em palavras

1. **O site (front-end)** é um só arquivo `index.html` com **todas as telas**. O JavaScript mostra uma tela de cada vez.
2. Quando o app precisa de um produto, o `js/api.js` faz um **pedido HTTP** (`fetch`) para a **API** em Python.
3. A **API** (`backend/main.py`, feita com **FastAPI**) recebe o pedido, consulta o **banco MySQL** (na **Aiven**, na nuvem) e responde em **JSON**.
4. O **mesmo servidor** também entrega os arquivos do site. Por isso o site e a API ficam no **mesmo endereço** (`vozver.onrender.com`): não precisa de CORS.
5. **Sem internet:** se a API não responder em **4 segundos**, o `api.js` usa o `js/sem_internet.js`, que procura os produtos numa **cópia** guardada no celular (`dados/produtos_offline.json`), com **as mesmas regras** da busca do Python.
6. O **service worker** (`sw.js`) guarda **todos os arquivos** do site no celular (HTML, CSS, JS, fontes, imagens, o modelo de IA e o JSON dos produtos). Assim o app abre e funciona **em modo avião**.
7. **Tudo o que é sensível roda no próprio celular:** a câmera, o leitor de código, o reconhecimento da embalagem (TensorFlow.js) e a voz. **Nenhuma imagem sai do celular.**

### 2.3 Por que essa arquitetura?

| Decisão | Por quê |
|---|---|
| **PWA** (site que vira app) em vez de app nativo | Um código só para Android, iPhone e computador; instala pelo navegador; não precisa de loja de apps; o grupo já sabia HTML/CSS/JS. |
| **Um `index.html` com todas as telas** | O navegador só deixa o site **falar depois do primeiro toque**. Se cada tela fosse uma página, a página recarregaria e a "permissão de falar" se perderia. Trocando de tela **sem recarregar**, o app fala sozinho em todas as telas. |
| **HTML, CSS e JS puros** (sem React) | Mais simples para aprender e explicar; nada para "compilar"; arquivos pequenos (bom para celular e para o modo offline). |
| **FastAPI (Python)** | Critério do curso (web com Python); é rápido, simples e gera a página de testes `/docs` sozinho. |
| **MySQL na Aiven** | O grupo modelou o banco no brModelo; a Aiven tem plano grátis com MySQL 8 e conexão segura (SSL). |
| **Render** | Hospedagem grátis que faz o deploy sozinho a cada merge na `main`. |
| **Teachable Machine + TensorFlow.js** | Treinar um modelo de reconhecimento de imagem **sem programar a IA** e rodar **dentro do celular**, sem internet e sem mandar imagem para ninguém (LGPD). |
| **Cópia offline dos produtos** | No Demoday **não tem internet**. Sem isso, a demo inteira pararia. |

---

## 3. Todas as ferramentas que usamos e por quê

### 3.1 No celular (front-end)

| Ferramenta | O que é | Onde usamos |
|---|---|---|
| **HTML5** | A estrutura da página (títulos, botões, listas) | `frontend/index.html` |
| **CSS3** | O visual (cores, tamanhos, posições) | `frontend/css/` |
| **JavaScript** | A lógica (o que acontece ao tocar) | `frontend/js/` |
| **PWA** (Progressive Web App) | Site que pode ser **instalado** como app e funciona **offline** | `manifest.json` + `sw.js` |
| **Service Worker** | Um "funcionário" do navegador que fica entre o site e a internet e guarda cópias dos arquivos | `frontend/sw.js` |
| **Cache Storage** | O "armário" onde o service worker guarda os arquivos | `caches.open('vozver-v6')` |
| **Web Speech API: `speechSynthesis`** | A voz do celular (texto vira fala) | `falar()` em `js/config_e_voz.js` |
| **Web Speech API: `SpeechRecognition`** | O ditado (fala vira texto) | `js/telas/busca.js` |
| **`getUserMedia`** | Liga a câmera do celular pelo navegador | `ler_codigo.js` e `reconhecer.js` |
| **`BarcodeDetector`** | Leitor de código de barras que já vem no Chrome do Android | `ler_codigo.js` |
| **ZXing (WebAssembly)** | Leitor de código de barras **reserva** para iPhone e computador | `vendor/barcode-detector.js` + `vendor/zxing_reader.wasm` |
| **TensorFlow.js** | Biblioteca de **inteligência artificial** que roda no navegador | `vendor/tf.min.js` |
| **Teachable Machine (biblioteca)** | Carrega o modelo treinado no site do Teachable Machine | `vendor/teachablemachine-image.min.js` |
| **`localStorage`** | Guarda as escolhas (tema, fonte, voz, idioma) no celular | `carregarConfig()` / `mudarConfig()` |
| **`fetch` + `AbortSignal.timeout`** | Pede dados à API e desiste depois de 4 s | `js/api.js` |
| **History API** (`pushState`, `popstate`) | Faz o "voltar" do celular funcionar entre as telas | `js/navegacao.js` |
| **SVG** | Ícones desenhados com linhas (nítidos em qualquer tamanho) | `js/icones.js` e o mapa da loja |
| **Fontes Poppins e Nunito** | As fontes do Figma, guardadas no projeto (funcionam offline) | `frontend/fontes/` |
| **`navigator.vibrate`** | O celular vibra quando lê um código | `ler_codigo.js` |

### 3.2 No servidor (back-end)

| Ferramenta | O que é | Onde usamos |
|---|---|---|
| **Python 3.11** | A linguagem do servidor | `backend/` |
| **FastAPI** | Framework para criar APIs em Python | `backend/main.py` |
| **Uvicorn** | O programa que "liga" o FastAPI e atende os pedidos | `uvicorn main:app` |
| **PyMySQL** | Conecta o Python ao MySQL | `backend/banco.py` |
| **python-dotenv** | Lê as senhas do arquivo `.env` | `load_dotenv()` |
| **cryptography** | Necessária para o PyMySQL fazer login seguro no MySQL 8 | `requirements.txt` |
| **StaticFiles** (do FastAPI) | Entrega os arquivos do site (HTML, CSS, JS) | final do `main.py` |
| **MySQL 8** | O banco de dados relacional | `backend/banco.sql` |

### 3.3 Serviços e ferramentas de trabalho

| Ferramenta | Para que |
|---|---|
| **Render** | Hospeda o servidor Python (plano grátis; "dorme" após 15 min sem uso). |
| **UptimeRobot** | Visita o site a cada 5 minutos para ele não dormir. |
| **Aiven** | Hospeda o banco MySQL na nuvem, com conexão segura (SSL, certificado `ca.pem`). |
| **XAMPP** | MySQL no computador, para testar sem a nuvem. |
| **MySQL Workbench** | Rodar o `banco.sql` e ver as tabelas. |
| **brModelo** | Modelo conceitual e lógico do banco. |
| **Teachable Machine** (site do Google) | Treinar o modelo de reconhecimento com fotos dos 16 produtos. |
| **Figma** ("Interface-VozVer") | O desenho das telas: cores, medidas, ícones. |
| **Git + GitHub** | Versões do código, branches e Pull Requests (cada mudança é revisada antes do merge). |
| **VS Code** | Editor de código. |

---

## 4. As pastas do projeto

```
PWA VozVer/
├── frontend/                      ← o site (o que roda no celular)
│   ├── index.html                 ← TODAS as telas (cada <section class="tela"> é uma tela)
│   ├── manifest.json              ← nome, ícone e cores para instalar como app
│   ├── sw.js                      ← service worker: guarda os arquivos para funcionar offline
│   ├── css/
│   │   ├── base.css               ← cores dos temas, fontes, regras de todas as telas
│   │   └── telas/                 ← um CSS por tela (inicio, menu, ajustes, ler_codigo, busca, resultado, politica)
│   ├── js/
│   │   ├── icones.js              ← os ícones do Figma em SVG
│   │   ├── config_e_voz.js        ← escolhas salvas (tema, fonte, voz, idioma) e a função falar()
│   │   ├── idioma.js              ← português/inglês: dicionário, t(), tradução dos produtos
│   │   ├── navegacao.js           ← troca de telas e o botão VOLTAR
│   │   ├── sem_internet.js        ← a busca do Python reescrita em JS, para usar offline
│   │   ├── api.js                 ← conversa com o servidor (e cai para o offline)
│   │   ├── telas/                 ← a lógica de cada tela
│   │   │   ├── inicio.js          ← Carregamento, Boas-vindas, Prepare seu vozver
│   │   │   ├── menu.js            ← Menu com confirmação em dois toques
│   │   │   ├── ajustes.js         ← Ajustes, Fonte, Voz e o botão Idioma
│   │   │   ├── ler_codigo.js      ← câmera + leitor de código + cartão do produto
│   │   │   ├── reconhecer.js      ← câmera + modelo de IA
│   │   │   ├── comparar.js        ← a balança (comparar preços)
│   │   │   ├── busca.js           ← Buscar por voz (ditado e texto)
│   │   │   ├── resultado.js       ← Resultado da busca e Mapa da loja
│   │   │   └── politica.js        ← fala o resumo da Política
│   │   └── app.js                 ← liga tudo (carregado por último)
│   ├── dados/produtos_offline.json← cópia dos 27 produtos para usar sem internet
│   ├── modelo/                    ← o modelo do Teachable Machine (16 produtos + NADA + OUTRO)
│   ├── vendor/                    ← bibliotecas de terceiros guardadas no projeto
│   ├── img/                       ← logos, ícones do app, balança
│   └── fontes/                    ← Poppins e Nunito
├── backend/                       ← o servidor em Python
│   ├── main.py                    ← FastAPI: rotas da API + entrega o site
│   ├── banco.py                   ← busca os produtos no MySQL
│   ├── produtos_teste.py          ← lista de teste + as regras da busca por nome
│   ├── corredores.py              ← frases de "onde fica" e "como chegar"
│   ├── gerar_dados_offline.py     ← gera o produtos_offline.json a partir do banco
│   ├── banco.sql                  ← cria o banco e os 27 produtos da banca
│   ├── requirements.txt           ← bibliotecas do Python
│   ├── .env.example               ← modelo das variáveis de ambiente (SEM senha)
│   ├── .env                       ← as senhas reais (NUNCA vai para o GitHub)
│   └── ca.pem                     ← certificado PÚBLICO da Aiven (para a conexão segura)
├── docs/                          ← documentação técnica (BANCO, API, ESCALA e este guia)
├── README.md, COMO-CONTRIBUIR.md, ROTEIRO-DE-MUDANCA.md
└── .gitignore                     ← o que o Git ignora (.env, .venv, __pycache__)
```

**Regra de nomes:** cada tela tem o **mesmo nome** no HTML (`id`), no CSS e no JS. Exemplo: a tela `ler_codigo` é a `<section id="ler_codigo">`, o estilo está em `css/telas/ler_codigo.css` e a lógica em `js/telas/ler_codigo.js`.

---
## 5. Arquivo por arquivo

### 5.1 Front-end (pasta `frontend/`)

---

#### 5.1.1 `index.html`: todas as telas

**Para que serve:** é a **única página** do app. Dentro dela estão **todas as 14 telas**, cada uma numa `<section class="tela" id="...">`. Só uma fica visível por vez (a que tem a classe `ativa`).

**As telas (o `id` de cada uma):**

| # | `id` | Tela | JS que cuida |
|---|---|---|---|
| 1 | `carregamento` | Logo piscando (3 s) | `telas/inicio.js` |
| 2 | `boas_vindas` | "Olá": a tela inteira é um botão | `telas/inicio.js` |
| 3 | `prepare` | "Prepare seu vozver" (só na 1ª vez; aceite da Política) | `telas/inicio.js` |
| 4 | `menu` | 4 botões grandes + pílula de confirmação | `telas/menu.js` |
| 5 | `ajustes` | Tema, Fonte, Voz, Idioma, link da Política | `telas/ajustes.js` |
| 6 | `fonte` | Barra do tamanho da letra | `telas/ajustes.js` |
| 7 | `voz` | Barra da velocidade da voz | `telas/ajustes.js` |
| 8 | `ler_codigo` | Câmera + mira + cartão do produto + "Digitar o código" | `telas/ler_codigo.js` |
| — | `reconhecer` | Câmera + cartão "Parece ser" | `telas/reconhecer.js` |
| 9 | `comparar` | Lista da balança | `telas/comparar.js` |
| 10 | `busca` | Microfone, campo de texto, "Onde você está agora?" | `telas/busca.js` |
| 11 | `resultado` | Corredor + caminho + lista + mapa | `telas/resultado.js` |
| — | `mapa` | Desenho da loja em SVG | `telas/resultado.js` |
| 12 | `politica` | Política de Privacidade (PT e EN) | `telas/politica.js` |

**Partes importantes do `<head>`:**

```html
<meta name="viewport" content="width=device-width, initial-scale=1">   <!-- tamanho certo no celular -->
<link rel="manifest" href="manifest.json">                             <!-- PWA: dá para instalar -->
<meta name="theme-color" content="#0e1d3d">                            <!-- cor da barra do celular -->
<link rel="stylesheet" href="css/base.css">                            <!-- primeiro a base... -->
<link rel="stylesheet" href="css/telas/inicio.css">                    <!-- ...depois uma por tela -->
```

**Atributos que o JavaScript usa (NÃO apague):**

| Atributo | Exemplo | Para que |
|---|---|---|
| `id` | `id="botao-tema"` | O JS acha o elemento com `document.getElementById('botao-tema')` |
| `data-tela` | `data-tela="busca"` (menu) | Para qual tela o botão do menu leva |
| `data-explicacao` | `"Diga o nome do produto..."` | O que o app fala no 1º toque do menu |
| `data-ir` | `data-ir="fonte"` | Botões dos Ajustes que abrem outra tela |
| `data-icone` + `data-tamanho` | `data-icone="microfone" data-tamanho="70"` | Qual ícone desenhar e de que tamanho |
| `tabindex="-1"` | nos títulos `<h1>` | O app leva o foco para o título quando a tela abre (o leitor de tela começa por ali) |
| `hidden` | na pílula, no cartão | Começa escondido; o JS mostra quando precisa |

**Acessibilidade no HTML:**

- `aria-label`: o nome que o leitor de tela fala (ex.: o botão das Boas-vindas fala a frase inteira).
- `aria-describedby`: uma explicação extra (ex.: "Abre o ajuste do tamanho da letra").
- `aria-pressed`: diz se um botão está "ligado" (microfone ouvindo, lanterna acesa).
- `aria-live="polite"`: o leitor de tela lê sozinho quando o texto muda (`busca-resumo`).
- `class="so-leitor"`: texto que **só o leitor de tela** lê (fica invisível na tela).
- `role="img"` + `aria-label` no mapa: o leitor de tela lê a descrição do mapa.
- `<input type="range">`: a barra deslizante pronta do HTML, que o TalkBack já sabe usar.
- `<label for="campo-busca">`: liga o texto ao campo, para o leitor de tela dizer o que digitar.
- `lang="en"` no texto em inglês da Política: o leitor de tela usa a pronúncia certa.

**A ordem dos scripts importa (fim do arquivo):**

```html
<script src="vendor/barcode-detector.js"></script>          <!-- 1. ferramentas de terceiros -->
<script src="vendor/tf.min.js"></script>
<script src="vendor/teachablemachine-image.min.js"></script>
<script src="js/icones.js"></script>                         <!-- 2. nossas ferramentas -->
<script src="js/config_e_voz.js"></script>
<script src="js/idioma.js"></script>
<script src="js/navegacao.js"></script>
<script src="js/sem_internet.js"></script>
<script src="js/api.js"></script>
<script src="js/telas/inicio.js"></script>                   <!-- 3. as telas -->
...
<script src="js/app.js"></script>                            <!-- 4. por último: liga tudo -->
```

Por quê? Um arquivo só pode usar uma função que **já foi carregada**. As telas usam `falar()`, `t()` e `registrarTela()`, então esses arquivos vêm antes. O `app.js` vem por último porque ele **começa o app** (abre a primeira tela) e precisa de tudo pronto.

> **Por que os scripts ficam no fim do `<body>`?** Assim o HTML das telas já existe quando o JavaScript roda e procura os elementos pelo `id`.

---

#### 5.1.2 `css/base.css`: o visual de todas as telas

**Para que serve:** fontes, **cores dos dois temas**, regras gerais, o botão VOLTAR, o botão pequeno e as listas de produtos.

**1) Fontes locais (funcionam offline):**

```css
@font-face { font-family: 'Poppins'; font-weight: 700; src: url('../fontes/Poppins_700Bold.ttf'); font-display: swap; }
```

`font-display: swap` = mostra o texto com uma fonte reserva enquanto a fonte carrega (o texto nunca fica invisível).

**2) Cores em VARIÁVEIS (o segredo do tema escuro):**

```css
body[data-tema="claro"] {
    --fundo: #ffffff;
    --texto: #000930;
    --cartao: #ffffff;
    --borda-cartao: #193483;
    ...
}
body[data-tema="escuro"] {
    --fundo: #000a30;
    --texto: #ffffff;
    ...
}
```

O resto do CSS **nunca** escreve uma cor direto: usa `var(--texto)`, `var(--fundo)`... Para trocar o tema, o JavaScript só muda `<body data-tema="claro">` para `"escuro"`, e **todas as cores mudam juntas**.

**3) Tamanho da letra com uma variável:**

```css
:root { --tamanho: 1; }
.titulo { font-size: calc(40px * var(--tamanho)); }
```

A tela Fonte muda `--tamanho` (de 0.85 a 1.45). Todas as letras crescem juntas.

**4) Botões com degradê no tema claro** (feito pela equipe no PR #25): `body[data-tema="claro"] button { background: var(--gradiente-botao) !important; ... }`. O `!important` faz o degradê valer em todos os botões. Ao tocar, aparece uma **borda branca por dentro** (`outline-offset: -10px`) e o botão "afunda" (`transform: scale(0.97)`).

**5) Classes úteis:**

| Classe | O que faz |
|---|---|
| `.tela` / `.tela.ativa` | Toda tela começa com `display: none`; a ativa vira `display: flex` |
| `.conteudo` | A área do meio, que **rola** se não couber; largura máxima de 400px |
| `.so-leitor` | Esconde da tela, mas o leitor de tela lê (técnica "visually hidden") |
| `.so-pt` / `.so-en` | Mostra só o texto do idioma escolhido (Política) |
| `.botao-voltar` | O botão grande de baixo (mínimo 90px de altura: fácil de acertar) |
| `.botao-pequeno` | Botões de 56px (Buscar, Ouvir detalhes...) |
| `.lista-produtos`, `.item-produto` | As listas da balança e do resultado |

**6) Altura da tela:** `.tela { height: 100dvh; }`. `dvh` = altura **real** visível do celular (desconta a barra do navegador). Assim o VOLTAR nunca fica escondido.

**7) Menos movimento:** `@media (prefers-reduced-motion: reduce)` desliga animações para quem pediu isso no celular (pessoas que sentem tontura).

**8) `touch-action: manipulation`:** tira o zoom de "dois toques" (o menu usa dois toques para confirmar), mas a pinça para dar zoom continua funcionando.

---

#### 5.1.3 `css/telas/*.css`: um arquivo por tela

| Arquivo | O que tem de importante |
|---|---|
| `inicio.css` | Fundo azul do carregamento; a **piscada** do logo (`@keyframes piscar`: o olho "fecha" com `scaleY(0.08)`); a dica que "pulsa"; os dois botões grandes do Prepare (`flex: 1 0 auto` divide o espaço); o aviso da LGPD. |
| `menu.css` | Os 4 cartões do menu (130px de altura); `.escolhido` (fundo forte e borda grossa no 1º toque); a **pílula** de confirmação. |
| `ajustes.css` | Os cartões dos Ajustes; `flex-wrap: wrap` faz a palavra descer para baixo do ícone quando a letra é muito grande ("Português"); a **barra deslizante** desenhada do zero (trilho de 50px, bolinha de 91px; `--porcento` pinta a parte cheia). |
| `ler_codigo.css` | A área da câmera (fundo preto), a **mira** (4 cantos feitos com bordas), as estrelinhas, a elipse do topo, o painel de baixo, o cartão do produto, a **lanterna**, a balança (`mask` pinta a imagem com a cor do tema). O Reconhecer usa este mesmo CSS. |
| `busca.css` | O botão grande do microfone (220px); quando ouve, a classe `.ouvindo` deixa o fundo forte e o ícone "respira"; o seletor "Onde você está agora?". |
| `resultado.css` | O cartão do caminho (letra **sempre branca**, porque o fundo é azul nos dois temas); o **mapa** em SVG (`.destaque` pinta o corredor do produto). |
| `politica.css` | O texto longo (fonte Nunito, linhas espaçadas). |

---

#### 5.1.4 `js/icones.js`: os ícones

**Para que serve:** desenha os ícones do Figma em **SVG**.

- `desenhos`: um objeto com cada ícone (`microfone`, `camera`, `olho`, `engrenagem`, `sol`, `globo`, `brilho`). Cada um tem uma `caixa` (o `viewBox`, o tamanho original) e um `caminho` (o `d` do `<path>`: as coordenadas do desenho).
- `svgDoIcone(nome, tamanho)`: monta o texto `<svg>...</svg>`. O ícone `voz` é especial (5 linhas com ponta redonda).
- `desenharIcones()`: procura todo `<span class="icone" data-icone="...">` e coloca o desenho dentro.

**Por que SVG?** Fica nítido em qualquer tamanho e usa `fill="currentColor"`: **pega a cor do texto**, então muda sozinho com o tema. Todos têm `aria-hidden="true"` (o leitor de tela não lê o desenho; ele lê o texto do botão).

---

#### 5.1.5 `js/config_e_voz.js`: as escolhas salvas e a voz

**Para que serve:** guarda as escolhas da pessoa e tem a função **`falar()`**, usada por todas as telas.

**As listas dos níveis:**

```js
const tamanhosDoTexto = [0.85, 1, 1.15, 1.3, 1.45];   // posições 0 a 4 da barra Fonte
const velocidadesDaVoz = [0.6, 0.85, 1, 1.25, 1.5];   // posições 0 a 4 da barra Voz (1 = normal)
```

**As escolhas de quem abre pela primeira vez:**

```js
const configPadrao = {
    tema: 'claro',
    nivelFonte: 1,           // tamanho normal
    nivelVoz: 2,             // velocidade normal
    jaConfigurou: false,     // false = mostra "Prepare seu vozver"
    aceitouPoliticaEm: null, // LGPD: data do aceite
    idioma: 'pt',
};
```

**Funções:**

| Função | O que faz |
|---|---|
| `carregarConfig()` | Lê do `localStorage` (chave `'vozver-ajustes'`). `{ ...configPadrao, ...salvo }` garante que nenhuma escolha fique faltando (se criarmos uma escolha nova, quem já usava o app recebe o valor padrão). O `try/catch` evita erro se o navegador bloquear o armazenamento. |
| `mudarConfig(nome, valor)` | Muda uma escolha, **salva** no `localStorage` (como texto JSON) e chama `aplicarAjustes()`. |
| `aplicarAjustes()` | Coloca o tema no `<body data-tema>`, o tamanho em `--tamanho`, troca o logo certo para o tema, muda a cor da barra do celular (`theme-color`) e chama `aplicarIdioma()`. |
| `falar(texto, nivelVoz)` | Lê o texto em voz alta (detalhes abaixo). |
| `pararDeFalar()` | Para a fala (antes de ligar o microfone, para o app não ouvir a si mesmo). |

**Como o `falar()` funciona:**

```js
speechSynthesis.cancel();                          // 1. corta a fala anterior (não embola)
const fala = new SpeechSynthesisUtterance(texto);  // 2. cria a "fala"
fala.lang = config.idioma === 'en' ? 'en-US' : 'pt-BR';
fala.rate = velocidadesDaVoz[nivelVoz];            // 3. velocidade escolhida
// 4. escolhe uma voz do idioma, PREFERINDO a que fica dentro do aparelho (localService)
speechSynthesis.speak(fala);                       // 5. fala
```

- **Por que preferir a voz `localService`?** As vozes "Google" do Chrome no computador precisam de internet. A voz que fica **dentro do aparelho** funciona **offline** (Demoday).
- **A regra do primeiro toque:** o navegador só deixa um site falar **depois que a pessoa toca na tela** (para sites não gritarem sozinhos). Se a fala é bloqueada, o erro `not-allowed` acontece; guardamos o texto em `falaPendente` e falamos **no primeiro toque** (o `document.addEventListener('click', ..., true)` no fim do arquivo). O `true` = "fase de captura": esse ouvinte roda **antes** dos botões. O `setTimeout(..., 0)` espera o botão tocado agir primeiro; se o botão já falou outra coisa, a fala pendente não repete.

---

#### 5.1.6 `js/idioma.js`: português e inglês

**Para que serve:** troca o app inteiro entre **português e inglês** (exigência do PROA). O app foi escrito em português; este arquivo tem um **dicionário**.

**1) O dicionário `EM_INGLES`:** a chave é a frase em português; o valor, a mesma frase em inglês.

```js
const EM_INGLES = {
    'Ajustes': 'Settings',
    'Corredor {numero}{secao}': 'Aisle {numero}{secao}',
    ...
};
```

As partes entre `{chaves}` mudam a cada vez (número, nome, preço).

**2) A função `t()` (de "traduzir"):**

```js
function t(texto, valores = {}) {
    let frase = emIngles() && EM_INGLES[texto] !== undefined ? EM_INGLES[texto] : texto;
    for (const nome in valores) {
        frase = frase.split('{' + nome + '}').join(valores[nome]);   // troca {nome} pelo valor
    }
    return frase;
}
```

- Em português, devolve a própria frase (só preenche as `{chaves}`).
- Em inglês, procura no dicionário. Se não achar, devolve o português (nunca quebra).
- `split` + `join` troca **todas** as vezes que `{nome}` aparece (o `replace` simples trocaria só a primeira).

Exemplo: `t('Corredor {numero}{secao}', { numero: 3, secao: ' · Mercearia' })` → `"Corredor 3 · Mercearia"` ou `"Aisle 3 · Mercearia"` (a seção também passa por `t()` antes).

**3) Os textos fixos do HTML:** `guardarTextosDaPagina()` roda **uma vez**, na abertura. Ela anda por todos os textos da página (`TreeWalker`) e pelos atributos (`aria-label`, `placeholder`, `alt`, `data-explicacao`) e guarda os que têm tradução, **com o original em português**. Depois, `aplicarIdioma()` troca para o inglês ou volta para o português. Também muda `<html lang>` (pronúncia do leitor de tela) e `<body data-idioma>` (o CSS mostra a Política certa).

**4) A posição na lista: `ordinal(numero)`** → `1º, 2º` ou `1st, 2nd, 3rd, 4th` (11th, 12th, 13th são exceção). A voz em inglês lê "1st" como "first".

**5) Os produtos em inglês: `traduzirProduto(produto, de)`.** O banco só tem português. Esta função devolve uma **cópia** do produto com:

- `nome`: pelo dicionário (`'Açúcar Refinado'` → `'Refined Sugar'`);
- `peso`: `pesoEmIngles()` troca a vírgula decimal por ponto e as medidas (`'1,8 litros'` → `'1.8 liters'`);
- `nutricional`: `nutricionalEmIngles()` troca as partes da frase ("Porção de" → "Serving of"...);
- `onde_fica`: refeito em inglês por `comoChegarEmIngles()` (a mesma regra do `corredores.py`).

**O que NÃO é traduzido, de propósito:**

- A **categoria** dentro do produto continua em português, porque a balança usa ela para pedir a lista ao servidor (`/api/produtos/categoria/Açúcar`). Na **tela** e na **fala**, ela aparece traduzida com `t(categoria)`.
- Os **ingredientes** ficam em português: são o **texto oficial da embalagem** (no Brasil, sempre em português). O app avisa: *"Ingredients, in Portuguese, as on the package"*.
- As **marcas** (Toddy, Omo) não mudam.

**6) A busca em inglês: `buscaEmPortugues(texto)`.** O banco só conhece palavras em português. Antes de buscar, trocamos as palavras em inglês: `"Where is the salt?"` → `"where is the sal"`. A lista `PALAVRAS_DA_BUSCA` tem as traduções (`salt`→`sal`, `noodles`→`macarrao instantaneo`...). Aceita plural (`juices`).

---

#### 5.1.7 `js/navegacao.js`: a troca de telas

**Para que serve:** mostra uma tela de cada vez e faz o **VOLTAR** (e o voltar do celular) funcionar.

| Função | O que faz |
|---|---|
| `registrarTela(nome, { aoAbrir, aoSair })` | Cada tela avisa o que fazer quando **abre** (ex.: falar, ligar a câmera) e quando **sai** (ex.: desligar a câmera). Fica guardado no objeto `telas`. |
| `mostrarTela(nome, voltando)` | 1) chama o `aoSair` da tela atual; 2) tira a classe `ativa` de todas e coloca na nova; 3) leva o **foco** para o título (`tabindex="-1"`) para o leitor de tela começar do começo; 4) chama o `aoAbrir` da nova. Se o nome não existe, mostra o menu. |
| `irPara(nome)` | Abre uma tela **guardando a anterior** no histórico (`history.pushState`) e muda o endereço para `#nome`. |
| `trocarPara(nome)` | Troca **sem guardar** a anterior (`history.replaceState`). Usado no carregamento (não faz sentido "voltar" para a logo piscando). |
| `voltar()` | Se a tela anterior é do app, `history.back()`; senão, vai ao menu. |
| `telaDoEndereco()` | `"#ajustes"` vira `"ajustes"`. |
| `popstate` | Quando a pessoa usa o **voltar do celular**, o navegador dispara `popstate` e mostramos a tela do endereço (com `voltando = true`). |

**Variável global importante:** `telaAtual` (o nome da tela aberta). O leitor de código usa para saber se a pessoa ainda está na tela antes de falar uma dica.

---

#### 5.1.8 `js/sem_internet.js`: a busca offline

**Para que serve:** quando não tem internet, faz **as mesmas buscas da API**, só que procurando no `dados/produtos_offline.json` guardado no celular.

- `carregarDadosSemInternet()`: lê o JSON **uma vez** e guarda na memória (`dadosSemInternet`).
- `simplificar(texto)`: `"Café!"` → `"cafe"` (tira acento com `normalize('NFD')` + remove as marcas `\p{Mn}`; troca pontuação por espaço; minúsculo). **Igual ao `simplificar()` do Python.**
- `palavrasDaBusca()`: tira as palavras que não ajudam ("onde", "fica", "o"...) e troca apelidos ("sabao" → "lava roupas", "miojo" → "macarrao instantaneo").
- `palavraAparece()`: a palavra aparece **inteira** (aceita plural: "roupa"/"roupas"). Antes, "agua" achava "mAGUAry"; com palavra inteira, não acha mais.
- `maisParecidos()`: conta quantas palavras cada produto acerta (no nome, marca e categoria); fica **só com os que acertaram mais**; ordena **do mais em conta** (`ordemDePreco`: preço por quilo/litro; se não tiver, o preço).
- `comOndeFica()`: monta a frase "X fica no corredor N, Seção. + caminho". As frases de caminho já vêm prontas no JSON (geradas pelo Python), para a regra ficar escrita num lugar só.
- `codigoSemInternet()`, `nomeSemInternet()`, `categoriaSemInternet()`: as 3 buscas, iguais às 3 rotas da API.

> **Por que repetir a regra em JS?** Porque sem internet não dá para perguntar ao Python. Testamos: a busca em JS bateu com a do Python em **198 de 198** buscas.

---

#### 5.1.9 `js/api.js`: a conversa com o servidor

**Para que serve:** pede os produtos à API e, se não der, usa a cópia offline. Também tem ajudantes de preço e de segurança.

**O coração: `perguntarAoServidor(endereco, semInternet)`**

```js
const resposta = await fetch(endereco, { signal: AbortSignal.timeout(4000) });  // desiste em 4 s
if (resposta.status === 404 && tipo.includes('json')) return null;   // a API disse "não encontrado"
if (resposta.ok) return await resposta.json();                        // deu certo
...
return semInternet();                                                 // erro ou demora: usa a cópia
```

- **4 segundos:** se o Wi-Fi está ligado, mas sem internet, o `fetch` poderia ficar esperando muito tempo. Com o limite, a pessoa não fica esperando.
- **404 em JSON** = a nossa API respondeu "produto não existe" → `null`. **404 sem JSON** = não tem API naquele endereço (ex.: rodando com Live Server) → usa a cópia.

**As 3 buscas (as mesmas rotas da API):**

| Função | Rota | Depois |
|---|---|---|
| `buscarProdutoPorCodigo(codigo)` | `api/produtos/codigo/{codigo}` | `traduzirProduto()` |
| `buscarProdutosPorNome(texto)` | `api/produtos/busca?texto=...&de=N` | antes: `buscaEmPortugues()`; depois: `traduzirProduto(produto, de)` em cada um |
| `buscarProdutosDaCategoria(categoria)` | `api/produtos/categoria/{categoria}` | `traduzirProduto()` em cada um |

`encodeURIComponent()` protege o texto no endereço (espaços, acentos, `&`).

**Ajudantes de preço (o preço vem em CENTAVOS):**

- `precoEmTexto(1890)` → `"R$ 18,90"` (em inglês, `"R$ 18.90"`).
- `precoFalado(1890)` → `"18 reais e 90 centavos"`; `precoFalado(139)` → `"1 real e 39 centavos"` (singular); em inglês: `"18 reais and 90 cents"`.

> **Por que centavos?** Contas com vírgula no computador têm erros de arredondamento (`0.1 + 0.2 = 0.30000000000000004`). Com números inteiros, não tem erro.

**Segurança: `escapar(texto)`** troca `& < > "` por códigos (`&lt;`...). Todo texto que vem do servidor e vai para o `innerHTML` passa por ela. Assim um nome de produto **nunca vira código** na página (proteção contra **XSS**).

**`corredorAtual`:** onde a pessoa **provavelmente** está (0 = entrada). O app "deduz": quando ela acha um produto (pela busca ou pelo código), vai até o corredor dele. Fica **só na memória** e some quando o app fecha: **não salvamos por onde a pessoa anda (LGPD)**.

---

#### 5.1.10 `js/telas/inicio.js`: Carregamento, Boas-vindas e Prepare

- **Carregamento:** `setTimeout(..., 3000)` → depois de 3 s, `trocarPara('boas_vindas')`. O `aoSair` cancela o relógio (`clearTimeout`) se a pessoa sair antes.
- **Boas-vindas:** fala "Olá! Bem-vindo ao vozver..." (se o navegador deixar). A tela inteira é um botão (`botao-comecar`): o **primeiro toque libera a voz**. Se `config.jaConfigurou`, vai direto ao menu; senão, ao Prepare.
- **Prepare seu vozver** (só na 1ª vez): dois botões. **Tocar em qualquer um = aceitar a Política de Privacidade** (o aviso está escrito na tela e é falado). `aceitarPolitica()` salva `jaConfigurou = true` e a **data** do aceite (`aceitouPoliticaEm`), no próprio celular. É a prova do consentimento, **sem nenhum dado pessoal**.
  - "Personalize sua experiência" → abre os Ajustes (com o menu "embaixo", para o VOLTAR voltar ao menu).
  - "Começar agora" → vai ao menu.

---

#### 5.1.11 `js/telas/menu.js`: o menu com confirmação em dois toques

**Por que dois toques?** Quem tem baixa visão pode tocar no botão errado. Então:

1. **1º toque** num botão: ele fica destacado (classe `escolhido`), aparece a **pílula** embaixo ("Toque aqui para abrir ›") e o app **fala o que o botão faz** (`data-explicacao`).
2. **2º toque** (no mesmo botão ou na pílula): abre a tela (`irPara(botao.dataset.tela)`).

`botaoEscolhido` guarda o botão tocado uma vez. `limparEscolha()` tira o destaque (roda ao abrir o menu). É o mesmo padrão do TalkBack (tocar para ouvir, tocar duas vezes para abrir), então funciona com ou sem leitor de tela.

---

#### 5.1.12 `js/telas/ajustes.js`: Ajustes, Fonte, Voz e Idioma

- **Tema:** `botaoTema` alterna `mudarConfig('tema', 'claro' | 'escuro')` e fala "Tema escuro ligado." `mostrarTema()` escreve "Claro"/"Escuro" no botão e o `aria-label` ("Tema claro ligado. Toque para trocar para o escuro.").
- **Idioma:** `botaoIdioma` alterna `mudarConfig('idioma', 'pt' | 'en')`. A frase sai **no idioma novo** ("Language: English."), para a pessoa ouvir como o app vai falar. O botão mostra o idioma **na própria língua** ("Português"/"English"): quem não entende o idioma atual ainda reconhece o seu.
- **Barra deslizante:** `atualizarBarra(barra, nomes)` pinta a parte cheia (`--porcento`) e diz ao leitor de tela o **nome** da posição (`aria-valuetext`, ex.: "grande"), não o número.
- **Fonte:** evento `input` (enquanto arrasta) → muda o tamanho **na hora**; evento `change` (quando solta) → fala "Letra grande".
- **Voz:** quando solta, salva e **fala na velocidade nova** ("Voz rápida. É assim que eu vou falar.") — por isso `falar()` aceita o `nivelVoz` como segundo parâmetro.

Os nomes das posições ficam em listas: `nomesDosTamanhos = ['muito pequeno', 'pequeno', 'médio', 'grande', 'muito grande']` e `nomesDasVelocidades = ['muito lenta', 'lenta', 'normal', 'rápida', 'muito rápida']`, traduzidos com `t()`.

---

#### 5.1.13 `js/telas/ler_codigo.js`: o leitor de código de barras

**O passo a passo:**

1. **Abrir a tela** (`aoAbrir`): fala as instruções e chama `ligarCamera()`.
2. **`ligarCamera()`:**
   - confere se o site é seguro (`window.isSecureContext`): a câmera **só funciona em HTTPS ou localhost**;
   - pede a câmera: `getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 }, advanced: [{ focusMode: 'continuous' }] } })`.
     - `environment` = câmera **de trás**;
     - 1280×720 = imagem grande, para as barrinhas finas não virarem borrão;
     - `focusMode: 'continuous'` = foco automático contínuo;
   - cria o leitor (`criarLeitor()`) e mostra a **lanterna** só se a câmera tiver luz (`getCapabilities().torch`);
   - se der erro: `NotAllowedError` (a pessoa negou a permissão) ou outro → mostra o aviso e o botão "Ligar câmera".
3. **`criarLeitor()`:** usa o `BarcodeDetector` **do Chrome** se ele souber ler os tipos que queremos; senão, usa o **reserva ZXing** (WebAssembly) da pasta `vendor/`. O `setZXingModuleOverrides` faz o ZXing usar o **nosso** arquivo `.wasm` (e não baixar da internet).
4. **`procurarCodigo()`:** olha a imagem **4 vezes por segundo** (`setTimeout(procurarCodigo, 250)`) até achar um código. Tipos: `ean_13`, `ean_8`, `upc_a`, `upc_e` (produtos do mercado) e `code_128` (testes).
5. **Dica falada:** se em **10 segundos** não achar nada, fala UMA dica ("Ele costuma ficar atrás ou embaixo da embalagem. Gire o produto devagar..."), e sugere a lanterna se ela existir.
6. **`codigoLido(codigo)`:** para de procurar (`lendo = false`, para não ler o mesmo código várias vezes), **vibra** 100 ms e busca o produto.
7. **`mostrarProdutoDoCodigo()`:**
   - `undefined` = não falou com o servidor; `null` = não achou → fala o aviso e **tenta de novo em 3 segundos**;
   - achou → mostra o **cartão** (nome, marca · peso, preço e 3 botões), atualiza `corredorAtual` e fala.
8. **Os 3 botões do cartão** (um só "ouvinte" no cartão; o `data-acao` diz qual foi tocado — técnica de **delegação de eventos**):
   - **Ouvir detalhes:** fala os ingredientes e a tabela nutricional;
   - **Comparar preços** (a balança): guarda o produto em `produtoParaComparar` e abre a tela Comparar;
   - **Ler outro:** fecha o cartão e volta a procurar.
9. **Digitar o código:** o formulário aceita só números (`replace(/\D/g, '')`) — serve para testar sem câmera ou quando o código está estragado.
10. **Sair da tela** (`aoSair`): `desligarCamera()` para a câmera (a luz verde apaga), a lanterna e os relógios. **A câmera nunca fica ligada em outra tela.**

**Lanterna:** `applyConstraints({ advanced: [{ torch: ligada }] })` liga a luz do celular. Ajuda em corredor escuro ou com reflexo na embalagem.

---

#### 5.1.14 `js/telas/reconhecer.js`: o reconhecimento por IA

**A ideia:** a pessoa mostra a **frente** da embalagem e o app diz com qual produto ela **parece**. Depois, o código de barras **confirma** (por isso o botão "Ler código de barras" no cartão).

**Como o modelo foi feito:** no site **Teachable Machine** (do Google), tiramos de 150 a 300 fotos de cada produto. Cada "classe" se chama **código de barras + nome** (ex.: `7891000412855 Nescau`). Há duas classes que **não são produto**: `NADA` (a câmera sem produto) e `OUTRO` (outros objetos). Exportamos em **TensorFlow.js**: 3 arquivos na pasta `modelo/`.

**O passo a passo:**

1. `ligarReconhecimento()`: carrega o modelo **uma vez só** (`tmImage.load('modelo/model.json', 'modelo/metadata.json')`) e liga a câmera de trás. Se a pessoa saiu da tela enquanto carregava, desliga.
2. `olharACamera()`: a cada **meio segundo**, `modelo.predict(video)` dá uma nota de 0 a 1 para **cada classe**. Pegamos a maior (`reduce`).
3. **A regra para não confundir:**
   ```js
   if (/^\d/.test(melhor.className) && melhor.probability >= 0.98) { ... }
   ```
   - `/^\d/` = o nome começa com um número → é um produto (NADA e OUTRO não começam).
   - `>= 0.98` = **98% de certeza**.
   - E precisa dar **o mesmo produto em 4 olhadas seguidas** (`vezesIguais === 4`), ou seja, cerca de 2 segundos. Isso evita "palpites" de um instante.
4. `mostrarReconhecido(codigo)`: pega o código do nome da classe (`"7891000412855 Nescau".split(' ')[0]`) e usa **a mesma busca do leitor de código** (`buscarProdutoPorCodigo`). Mostra o cartão "Parece ser" e fala: *"Parece ser Achocolatado em Pó, Nescau. Preço: ... Para confirmar e ouvir os detalhes, toque em Ler código de barras."*
5. Botões: **Ler código de barras** (confirma) e **Reconhecer outro** (volta a olhar).
6. `aoSair`: desliga a câmera.

**Por que "Parece ser"?** A IA pode errar. Somos honestos com a pessoa: o reconhecimento **sugere**, o código de barras **confirma**.

**Privacidade:** o modelo roda **dentro do celular** (TensorFlow.js). A imagem **não é enviada nem guardada**. Só o **código** do produto reconhecido é usado para buscar o preço.

---

#### 5.1.15 `js/telas/comparar.js`: a balança

1. Abre a partir do cartão do produto (`produtoParaComparar`, vindo do leitor de código).
2. Pede `buscarProdutosDaCategoria(categoria)`: produtos da **mesma categoria**, do **mais em conta para o mais caro** (pelo **preço por quilo/litro**, porque as embalagens têm tamanhos diferentes: 350 g × 370 g).
3. Monta a lista com `ordinal()` (1º, 2º...) e destaca **o produto que a pessoa escolheu** ("você escolheu").
4. Fala a lista inteira: *"Comparar preços de Achocolatado, do mais barato para o mais caro. 1º: Achocolatado em Pó, Toddy, 370 gramas, 10 reais e 99 centavos. 2º: ..."*
5. `fraseDoProduto()` monta a frase de cada produto (usada na fala e no texto do leitor de tela).

---

#### 5.1.16 `js/telas/busca.js`: Buscar por voz

**O ditado:** `const Reconhecedor = window.SpeechRecognition || window.webkitSpeechRecognition;` (o Chrome ainda usa o nome antigo, com `webkit`). Onde não existe, a pessoa digita.

**Tocar no microfone:**

1. `pararDeFalar()` (o app não pode ouvir a própria voz);
2. cria o reconhecedor com `lang = 'pt-BR'` (ou `'en-US'` em inglês), `interimResults = false` (só o resultado final);
3. `onresult`: escreve o texto no campo e chama `buscar(texto)`;
4. `onerror`: explica o problema (`not-allowed` = sem permissão; `network` = sem internet; `no-speech` = não ouviu nada);
5. `onend`: o botão volta ao normal.

**"Estou no corredor 2":** `entenderOndeEstou(texto)` procura frases como "estou no corredor 2", "tô na entrada" (ou "I'm in aisle 2", "I'm at the entrance"). Aceita número falado por extenso ("dois"). Se a pessoa só disse onde está, o app confirma e para; se disse junto com o produto ("estou no corredor 2, quero sal"), atualiza e busca o resto.

**`buscar(texto)`:**

1. vazio → pede o nome;
2. entende "onde estou" (e confere se o corredor existe);
3. chama `buscarProdutosPorNome(texto)`;
4. nada → "Não encontrei X. Tente falar de outro jeito...";
5. achou → `mudarCorredor()` para o corredor do **mais em conta** (a pessoa vai até lá) e abre a tela **Resultado**.

**"Onde você está agora?":** um `<select>` que mostra o corredor que o app **deduziu**. Se estiver errado, a pessoa corrige.

---

#### 5.1.17 `js/telas/resultado.js`: Resultado e Mapa

- `mostrarCaminho(produto)`: escreve em letras grandes "CORREDOR 3 · MERCEARIA" e a frase do caminho.
- `mostrarListaDoResultado()`: um botão para cada produto (1º, 2º...), o mais em conta destacado; mostra o **preço por quilo** ("R$ 3,65 o quilo").
- Ao abrir, fala: *"Encontrei 2 produtos. O mais em conta é ..., ... reais. Açúcar fica no corredor 3... Toque em um produto da lista para ouvir mais."*
- Tocar num produto: destaca, troca o caminho e fala os detalhes.
- **Ouvir o caminho de novo:** repete a frase do caminho.
- **Mapa:** pinta o corredor no SVG (classe `destaque`) e fala/escreve uma descrição: *"Mapa da loja. O corredor 3, Mercearia, está pintado de azul, à esquerda, no fundo da loja."* A mesma frase vira o `aria-label` do mapa (leitor de tela).
- Se abrirem `#resultado` ou `#mapa` pelo endereço sem ter buscado, volta para a busca.

---

#### 5.1.18 `js/telas/politica.js`

Ao abrir a Política, fala um **resumo** (sem conta, câmera e microfone só com permissão, a voz vira texto pelo Google no Chrome, não guardamos áudio nem imagens, não vendemos dados). O texto completo está no `index.html`, em português e inglês.

---

#### 5.1.19 `js/app.js`: liga tudo

Carregado **por último**. Em ordem:

1. Todos os botões VOLTAR chamam `voltar()` e ganham a dica "Volta para a tela anterior" (`aria-describedby`).
2. `guardarTextosDaPagina()` (para o idioma), `aplicarAjustes()` (tema, letra, idioma) e `desenharIcones()`.
3. Botões com `data-ir` abrem a tela indicada.
4. Links internos (`<a href="#politica">`) usam `irPara()` (para o VOLTAR funcionar).
5. **Primeira tela:** começa pelo carregamento, a não ser que o endereço peça outra (ex.: recarregou nos Ajustes).
6. Registra o **service worker** (`navigator.serviceWorker.register('sw.js')`).

---

#### 5.1.20 `sw.js`: o service worker (offline)

**O que é:** um script que o navegador roda **separado da página**, que fica **entre o site e a internet**. Ele guarda uma cópia dos arquivos no celular (**Cache Storage**).

**Os 3 momentos:**

1. **`install`** (primeira vez que abre com internet): guarda **todos** os arquivos da lista `ARQUIVOS` (até das telas que a pessoa não abriu, o modelo de IA e o JSON dos produtos). `cache: 'reload'` = pega do servidor, não do cache velho do navegador. `skipWaiting()` = a versão nova assume logo.
2. **`activate`:** apaga as "caixas" de versões antigas (ex.: `vozver-v5`) e assume as páginas abertas (`clients.claim()`).
3. **`fetch`** (cada pedido de arquivo):
   - ignora o que não é GET, o que é de outro site e a **API** (`/api/...`) — a API é com o `api.js`;
   - tenta a **internet primeiro** (`cache: 'no-cache'` = pergunta se tem versão nova) e **guarda a resposta nova**;
   - se a internet não responder em **3 segundos** (`comTempoLimite`), usa a **cópia guardada**;
   - se não tiver cópia, espera a internet; se nada der certo, mostra a página inicial guardada.

Essa estratégia se chama **"network first"** (internet primeiro, cópia como reserva): com internet, a pessoa sempre recebe a versão nova; sem internet, o app continua funcionando.

**Regra de manutenção:** `const NOME_DA_CAIXA = 'vozver-v6';`. **Mudou a lista ou quer forçar os celulares a baixarem tudo de novo? Troque o número.** Criou um arquivo novo no `frontend/`? Coloque na lista `ARQUIVOS`.

---

#### 5.1.21 `manifest.json`: instalar como app

Diz ao celular o **nome** ("vozver"), os **ícones** (192 e 512 px), as **cores** e como abrir: `"display": "standalone"` (sem a barra do navegador, parece um app), `"orientation": "portrait"` (em pé), `"start_url": "./"`. `"purpose": "any maskable"` = o ícone se adapta ao formato do Android (redondo, quadrado...).

---

#### 5.1.22 `dados/produtos_offline.json`

Gerado pelo `backend/gerar_dados_offline.py`. Tem:

- `produtos`: os **27 produtos** já no formato da API (nome, marca, peso falado, preço em centavos, preço por quilo, categoria, corredor, seção, ingredientes, frase nutricional);
- `caminhos`: as frases de "como chegar" de cada lugar (0 a 4) para cada corredor;
- `palavras_ignoradas` e `apelidos`: as regras da busca.

**Regra:** sempre que mudar um produto ou preço no banco, rodar `python gerar_dados_offline.py`.

---

#### 5.1.23 `modelo/`: o modelo de IA

- `model.json`: a **estrutura** da rede neural (as camadas).
- `weights.bin`: os **pesos** (os números aprendidos no treino; ~2 MB).
- `metadata.json`: os **nomes das classes** (`labels`), na ordem.

O Teachable Machine usa **transferência de aprendizado**: parte de um modelo que já sabe "ver" (MobileNet, treinado com milhões de imagens) e só ensina a última parte a diferenciar **os nossos produtos**. Por isso bastam ~200 fotos por produto.

Classes hoje: Nescau, Toddy, Bioleve, Lindoya, Maguary, Del Valle Laranja, Sucrilhos, Crunch, Açúcar Da Barra, Sal Master, Miojo Nissin, Panco, Coala Zulu, Veja, Omo, Plush + `NADA` + `OUTRO`. Imagem de entrada: 224×224 pixels.

---

#### 5.1.24 `vendor/`: bibliotecas de terceiros

| Arquivo | O que é |
|---|---|
| `barcode-detector.js` + `zxing_reader.wasm` | Leitor de código de barras reserva (ZXing em **WebAssembly**: código C++ compilado para rodar rápido no navegador). |
| `tf.min.js` | TensorFlow.js 1.3.1 (a IA no navegador). |
| `teachablemachine-image.min.js` | Biblioteca do Teachable Machine 0.8.5 (carrega o modelo e faz o `predict`). |

**Por que ficam no projeto e não num link da internet (CDN)?** Para funcionar **sem internet** e não depender de outro site.

---
### 5.2 Back-end (pasta `backend/`)

---

#### 5.2.1 `main.py`: o servidor FastAPI

**Para que serve:** faz **duas coisas** no mesmo endereço:

1. a **API**: responde os produtos em JSON (rotas que começam com `/api`);
2. o **site**: entrega os arquivos da pasta `frontend/`.

**De onde vêm os produtos:**

```python
load_dotenv()                      # lê o backend/.env
if os.getenv("DB_HOST"):
    import banco as produtos       # tem banco configurado: usa o MySQL
else:
    import produtos_teste as produtos   # não tem: usa a lista de teste
```

Os dois módulos têm **as mesmas 3 funções** (`buscar_por_codigo`, `buscar_por_nome`, `buscar_por_categoria`) e devolvem **o mesmo formato**. Por isso o resto do código não precisa saber de onde vêm os dados. (Isso é um exemplo de **interface comum**: dá para trocar a "peça" sem mexer no resto.)

**As rotas:**

| Método e rota | Função | O que faz |
|---|---|---|
| `GET /api` | `inicio()` | Teste: "API do vozver funcionando". |
| `GET /api/produtos/codigo/{codigo}` | `produto_pelo_codigo()` | Produto pelo código de barras. Se não achar: **404** com a mensagem "Não consegui identificar o produto. Vamos tentar de novo?". |
| `GET /api/produtos/busca?texto=...&de=0` | `produtos_pelo_nome()` | Busca pelo nome. `de` = corredor onde a pessoa está (0 = entrada). Se `de` não é um corredor válido, vira 0. |
| `GET /api/produtos/categoria/{categoria}` | `produtos_da_categoria()` | Mesma categoria, do mais em conta ao mais caro. |

- `@app.get(...)` é um **decorador**: liga o endereço à função.
- `{codigo}` na rota é um **parâmetro de caminho**; `texto` e `de` são **parâmetros de consulta** (depois do `?`). O FastAPI converte `de: int = 0` para número sozinho e devolve erro 422 se não for número.
- O FastAPI transforma o dicionário Python em **JSON** sozinho.
- `HTTPException(status_code=404, ...)` = resposta de erro "não encontrado".

**O site:** `app.mount("/", StaticFiles(directory=PASTA_DO_SITE, html=True), name="site")`. Fica **por último** para não "esconder" as rotas da API. `html=True` = o endereço `/` entrega o `index.html`.

**`mimetypes.add_type("application/wasm", ".wasm")`:** o Windows às vezes não conhece o tipo `.wasm`; sem isso, o leitor de código reserva não carregaria.

**Página de testes automática:** `http://localhost:8000/docs` (o FastAPI gera sozinho, com o padrão **OpenAPI/Swagger**).

---

#### 5.2.2 `banco.py`: os produtos do MySQL

**Conexão:**

```python
def conectar():
    return pymysql.connect(
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_SENHA", ""),
        database=os.getenv("DB_NOME", "vozver"),
        charset="utf8mb4",                          # acentos e emojis
        cursorclass=pymysql.cursors.DictCursor,     # cada linha vem como dicionário
        ssl_ca=certificado_ssl(),                   # conexão segura com a Aiven
    )
```

- **Os dados de acesso vêm do `.env`** (nunca escritos no código).
- `certificado_ssl()`: na Aiven, a conexão é **criptografada (SSL/TLS)**, e o `ca.pem` prova que o servidor é mesmo o da Aiven. No XAMPP, `DB_SSL_CA` fica vazio e a conexão é normal.
- `consultar(sql, parametros)`: abre a conexão, roda o SELECT e **sempre fecha** a conexão (`try/finally`), mesmo se der erro.

**Proteção contra SQL Injection:**

```python
consultar("SELECT * FROM vw_produtos WHERE codigo = %s", (codigo,))
```

O `%s` é um **marcador**: o PyMySQL coloca o valor **com segurança** (escapado). Se alguém mandar `' OR 1=1 --` como código, isso vira só um texto procurado, **nunca** um comando SQL. **Nunca juntamos o SQL com `+` ou f-string.**

**Transformar números em frases faladas:**

| Função | Exemplo |
|---|---|
| `numero_falado(0.80)` | `"0,8"` (vírgula, como se fala no Brasil); `500.00` → `"500"` |
| `peso_falado(350, "g")` | `"350 gramas"`; `(1000, "ml")` → `"1 litro"`; `(1800, "ml")` → `"1,8 litros"` |
| `preco_por_quilo(949, 350, "g")` | `2711` centavos o quilo (regra de três: preço × 1000 ÷ gramas) |
| `texto_nutricional(linha)` | `"Porção de 20 gramas: 76 calorias, 17 gramas de carboidratos..."`; limpeza: `"Não é alimento. Não ingerir. Mantenha longe de crianças."`; água: `"Este produto não tem tabela nutricional."` |
| `montar_produto(linha)` | Junta tudo no formato que o app espera |
| `ordem_de_preco(produto)` | Ordena pelo preço por quilo (ou pelo preço, se não der para calcular) |

**As 3 funções que o `main.py` usa:**

- `buscar_por_codigo(codigo)`: `SELECT ... WHERE codigo = %s`.
- `buscar_por_nome(texto, de)`: pega **todos** os produtos (são poucos) e usa a regra `mais_parecidos()` do `produtos_teste.py` (a regra fica num lugar só).
- `buscar_por_categoria(categoria)`: `SELECT ... WHERE categoria = %s` e ordena pelo preço por quilo.

Todas terminam com `com_onde_fica()` (do `corredores.py`), que acrescenta a frase de onde o produto fica.

---

#### 5.2.3 `produtos_teste.py`: a lista de teste e as regras da busca

- `PRODUTOS`: uma lista de produtos **de teste** (códigos `789000000...`), usada quando não há banco configurado.
- `PALAVRAS_IGNORADAS`: palavras que a pessoa fala, mas que não são o produto ("onde", "fica", "o", "quero", "corredor"...).
- `APELIDOS`: o jeito que a pessoa fala → o nome no mercado (`"sabao"` → `"lava roupas"`, `"miojo"` → `"macarrao instantaneo"`).
- `simplificar(texto)`: tira acentos (`unicodedata.normalize("NFD", ...)` separa a letra do acento; depois removemos os acentos, categoria `"Mn"`), pontuação e maiúsculas.
- `palavras_da_busca(texto)`: simplifica, tira as palavras ignoradas e troca os apelidos.
- `palavra_aparece(palavra, texto)`: palavra **inteira**, aceitando plural (roupa/roupas).
- **`mais_parecidos(produtos, texto, ordem)`: a regra da busca.** Conta quantas palavras cada produto acerta (no nome + marca + categoria). Fica **só com os que acertaram mais** (`melhor = max(...)`) e ordena por `ordem` (o mais em conta primeiro).

Exemplo: "onde fica o açúcar União?" → palavras `["acucar", "uniao"]` → o Açúcar União acerta 2, o Açúcar Da Barra acerta 1 → só o União aparece.

---

#### 5.2.4 `corredores.py`: onde fica e como chegar

**O mercado da banca:** um **corredor principal** vai da entrada até o fundo. Andando para o fundo, os corredores **1, 2 e 3 ficam à esquerda** e o **4 fica à direita** (no fundo).

- `CORREDORES`: a frase de como chegar **saindo da entrada** em cada corredor.
- `LADO_INDO_PARA_O_FUNDO = {1: "esquerda", 2: "esquerda", 3: "esquerda", 4: "direita"}`.
- **`como_chegar(de, para)`:**
  - `de == para` → "Você já está no corredor N."
  - `de == 0` (entrada) → a frase do `CORREDORES`.
  - de um corredor a outro: decide o **sentido** (para o fundo ou para a entrada); andando para a entrada, **os lados se invertem** (esquerda vira direita); conta quantos corredores ficam **no meio** do caminho.
  - Exemplo: do 4 para o 1 → "Você está no corredor 4. Volte para o corredor principal e siga em direção à entrada. Passe por 2 corredores. O corredor 1 é o seguinte, à sua direita."
- `com_onde_fica(produto, de)`: devolve uma **cópia** do produto com `onde_fica` = "Açúcar fica no corredor 3, Mercearia. " + `como_chegar()`.

> **Por que um arquivo só para isso?** O caminho dentro do mercado não depende dos produtos. Se trocarmos o banco, este arquivo continua igual.

---

#### 5.2.5 `gerar_dados_offline.py`

Gera o `frontend/dados/produtos_offline.json` **a partir do banco**: os produtos já montados (`banco.montar_produto`), as frases de caminho de todos os lugares para todos os corredores, as palavras ignoradas e os apelidos. `ensure_ascii=False` deixa os acentos legíveis.

**Quando rodar:** sempre que mudar um produto ou preço no banco: `python gerar_dados_offline.py` (dentro de `backend/`, com o `.venv` ativado e o `.env` configurado).

---

#### 5.2.6 `banco.sql`: o banco de dados

Cria o banco `vozver` do zero (**apaga o anterior**: cuidado!) com `utf8mb4` (acentos).

**As tabelas (modelo do grupo no brModelo):**

```
corredor (numero, secao)
   ▲ 1
   │ N
categoria (id_categoria, nome_categoria, alimento, fk_corredor_numero)
   ▲ 1
   │ N
produto (id_produto, nome, descricao, ingredientes, fk_categoria, fk_marca) ◄── N:1 ── marca (id_marca, nome_marca)
   ▲ 1
   │ N
embalagem (id_embalagem, quantidade, unidade_medida, preco, fk_produto)
   ▲ 1                                   ▲ 1
   │ N                                   │ 1
codigodebarras (codigo UNIQUE)     informacao_nutricional (porção, calorias, carboidratos, ...)
```

| Tabela | Por que existe |
|---|---|
| `corredor` | Os 4 corredores e a seção (Bebidas, Matinais, Mercearia, Limpeza) — iguais às plaquinhas da banca. |
| `categoria` | Tipo do produto; cada categoria fica num corredor. `alimento = FALSE` (limpeza) → o app fala o aviso de segurança. |
| `marca` | Fabricante; `UNIQUE` evita marca repetida. |
| `produto` | O produto "em geral" (ex.: Achocolatado em Pó Nescau). |
| `embalagem` | O **tamanho** vendido; o **preço fica aqui** (cada tamanho tem o seu preço). Preço em **centavos** (`INT`). |
| `codigodebarras` | Cada embalagem pode ter 1 ou mais códigos (EAN-13). |
| `informacao_nutricional` | Tabela nutricional **por embalagem** (1 para 1: `UNIQUE` no `fk_embalagem`). |

**Regras de chave estrangeira:**

- `ON DELETE CASCADE`: apagou a categoria/marca/produto → apaga o que depende dele.
- `ON DELETE RESTRICT` no código de barras: **não deixa** apagar uma embalagem que ainda tem código (protege contra apagar sem querer).

**A view `vw_produtos`:** uma "tabela virtual" que **junta todas as tabelas** com `JOIN` (e `LEFT JOIN` na nutricional, porque produto de limpeza não tem tabela). O Python só faz `SELECT * FROM vw_produtos` e não precisa repetir os JOINs.

**Os dados:** 4 corredores, 13 categorias e **27 produtos reais** da banca (todas as categorias têm 2 ou mais produtos, para a balança comparar). Mais detalhes: [docs/BANCO.md](BANCO.md).

---

#### 5.2.7 `requirements.txt`, `.env`, `.env.example`, `ca.pem`

- `requirements.txt`: as bibliotecas com **versão fixa** (`fastapi==0.162.4`...), para todo mundo (e o Render) instalar igual: `pip install -r requirements.txt`.
- `.env`: as **senhas reais** (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_SENHA`, `DB_NOME`, `DB_SSL_CA`). **Está no `.gitignore`: nunca vai para o GitHub.** No Render, as mesmas variáveis ficam no painel "Environment".
- `.env.example`: o **modelo** sem senha, que vai para o GitHub para cada pessoa saber quais variáveis criar.
- `ca.pem`: o certificado **público** da Aiven (só tem `BEGIN CERTIFICATE`, nenhuma chave privada). Serve para conferir que o servidor do banco é o verdadeiro. **Não é segredo.**

---

## 6. Os caminhos completos (do toque até a fala)

### 6.1 Primeira vez que a pessoa abre o app

1. O navegador carrega o `index.html`, os CSS e os JS (na ordem).
2. `app.js`: guarda os textos (idioma), aplica tema/letra/idioma salvos (na 1ª vez, os padrões), desenha os ícones, abre o **Carregamento** e registra o **service worker**.
3. O service worker se **instala** e guarda todos os arquivos no celular.
4. 3 segundos depois: **Boas-vindas**. O app tenta falar; o navegador bloqueia (ainda não teve toque) → a frase fica em `falaPendente`.
5. A pessoa toca na tela → a voz é liberada → como `jaConfigurou` é `false`, abre o **Prepare**.
6. Ela toca em "Começar agora" → `aceitarPolitica()` salva o aceite e a data → **Menu**.

### 6.2 Ler o código de barras

```
Menu (1º toque: fala o que faz; 2º toque: abre)
 → ler_codigo.aoAbrir → fala instruções → ligarCamera() → getUserMedia (câmera de trás)
 → procurarCodigo() a cada 250 ms (BarcodeDetector ou ZXing)
 → achou "7891000412855" → vibra → buscarProdutoPorCodigo()
     → api.js: fetch('api/produtos/codigo/7891000412855', 4 s)
         → main.py → banco.py: SELECT ... WHERE codigo = %s → vw_produtos (Aiven)
         → JSON do produto
       (sem internet: sem_internet.js procura no produtos_offline.json)
     → traduzirProduto() (se estiver em inglês)
 → mostrarCartao() + corredorAtual = 2
 → falar("Achocolatado em Pó, Nescau, 350 gramas. Preço: 11 reais e 99 centavos. Embaixo tem os botões...")
```

### 6.3 Reconhecer pela embalagem

```
reconhecer.aoAbrir → tmImage.load(modelo) → câmera de trás
 → a cada 500 ms: modelo.predict(video) → nota de cada classe
 → a melhor começa com número E tem ≥ 98% E repetiu 4 vezes?
 → "7891000412855 Nescau" → código "7891000412855"
 → buscarProdutoPorCodigo() (o mesmo caminho do 6.2)
 → cartão "Parece ser" + fala + botão "Ler código de barras" para confirmar
```

### 6.4 Buscar por voz

```
busca: toca no microfone → pararDeFalar() → SpeechRecognition (pt-BR)
 → "onde fica o sal" → buscar(texto)
 → entenderOndeEstou()? (não) → buscarProdutosPorNome("onde fica o sal")
     → fetch('api/produtos/busca?texto=onde fica o sal&de=0')
     → main.py → banco.buscar_por_nome → mais_parecidos (palavras: ["sal"])
     → com_onde_fica(produto, de=0) → "Sal fica no corredor 3, Mercearia. Da entrada, siga em frente..."
 → corredorAtual = 3 → irPara('resultado')
 → resultado.aoAbrir → mostra o caminho e a lista → fala tudo
 → (opcional) Ver no mapa → corredor 3 pintado + descrição falada
```

### 6.5 Comparar preços

```
Cartão do produto (ler_codigo) → toca na balança → produtoParaComparar = produto
 → comparar.aoAbrir → buscarProdutosDaCategoria("Achocolatado")
     → api/produtos/categoria/Achocolatado → ORDER pelo preço por quilo
 → lista 1º, 2º... (o escolhido destacado) → fala a lista inteira
```

### 6.6 Trocar o idioma

```
Ajustes → toca em "Português" → mudarConfig('idioma', 'en') → salva no localStorage
 → aplicarAjustes() → aplicarIdioma(): troca os textos fixos, <html lang="en">, <body data-idioma="en">
 → mostrarTema() + mostrarIdioma() → fala "Language: English." (com voz en-US)
 → daqui para frente: t() traduz as falas, traduzirProduto() traduz os produtos,
   a busca troca "salt" por "sal", o ditado ouve em en-US, a Política mostra o texto .so-en
```

### 6.7 Sem internet (modo avião)

```
Abre o app → o service worker responde com os arquivos guardados (a internet não responde em 3 s)
 → a pessoa lê um código → api.js: fetch falha (ou passa de 4 s)
 → semInternet() → codigoSemInternet() → procura no produtos_offline.json guardado
 → o resto é igual: cartão, fala, comparar, busca digitando, mapa, reconhecer (o modelo está guardado)
```

> **O que não funciona offline:** o ditado no **computador** (o Chrome do PC usa o servidor do Google). No **celular Android**, testamos: o ditado em português funcionou offline. Em qualquer caso, dá para **digitar**.

---

## 7. Segurança e LGPD

### 7.1 Segurança

| Risco | Como o vozver se protege |
|---|---|
| **Senha do banco vazar** | Fica só no `.env` (no `.gitignore`) e no painel do Render. Conferido em 01/12/2026: o `.env` **nunca** foi enviado ao GitHub (nem no histórico). Credenciais só por mensagem privada, nunca no grupo. |
| **SQL Injection** | Todo SQL usa `%s` com parâmetros (o PyMySQL escapa o valor). Nunca juntamos texto no SQL. |
| **XSS** (texto virar código na página) | Todo texto que vai para o `innerHTML` passa pela função `escapar()`. |
| **Conexão com o banco interceptada** | A conexão com a Aiven é **criptografada (SSL)** e confere o certificado `ca.pem`. |
| **Conexão do celular interceptada** | O site é **HTTPS** (Render). Sem HTTPS, o navegador nem liga a câmera. |
| **Rota com valor estranho** | O FastAPI valida os tipos (`de: int`); corredor inválido vira 0. |
| **Usuário do banco** | A API só faz **SELECT** (leitura). Não existe rota que altere o banco. |
| **Bibliotecas de terceiros** | Ficam no projeto (`vendor/`), com versão fixa: não dependem de um link externo que pode mudar. |

### 7.2 LGPD (Lei Geral de Proteção de Dados)

- **Mínimo de dados:** **sem conta, sem cadastro, sem senha, sem e-mail**. O banco guarda **só produtos**.
- **Câmera e microfone:** só funcionam **com permissão** do navegador e **só na tela que usa** (desligam ao sair).
- **Imagens:** o leitor de código e o reconhecimento rodam **no celular**. **Nenhuma imagem é enviada ou guardada.** Só o número do código vai ao servidor.
- **Voz:** o ditado é do navegador (no Chrome, o Google transforma a voz em texto — está escrito na Política). O vozver **não recebe nem guarda áudio**; só o texto da busca vai ao servidor e **não é guardado**.
- **Ajustes:** ficam **só no celular** (`localStorage`).
- **Onde a pessoa está (`corredorAtual`):** só na memória; some quando fecha o app.
- **Consentimento:** na 1ª vez, a tela Prepare avisa que continuar = aceitar a Política; o app guarda **só a data** do aceite, no próprio celular.
- **Política de Privacidade** dentro do app (Ajustes), em **português e inglês**, versão 2.2 (30/11/2026), com: dados usados, bases legais (art. 7º), compartilhamento (Google no ditado, Render na hospedagem), transferência internacional (art. 33), direitos do titular (art. 18), contato (vozvercontato@gmail.com).
- **Regra do grupo:** toda mudança no uso de dados atualiza a Política (texto no `index.html` + resumo falado no `politica.js`).

---

## 8. Acessibilidade

| Recurso | Onde | Para quem ajuda |
|---|---|---|
| **Tudo é falado** (`falar()` em todas as telas) | Todas as telas | Quem não consegue ler a tela |
| **Letras grandes** (5 tamanhos, até 1,45×) | Ajustes → Fonte | Baixa visão |
| **Tema escuro** e alto contraste | Ajustes → Tema | Quem tem sensibilidade à luz; contraste |
| **Velocidade da voz** (5 níveis) | Ajustes → Voz | Quem ouve melhor devagar (ou é acostumado com leitor de tela rápido) |
| **Botões enormes** (VOLTAR com 90px, cartões com 130px) | Todo o app | Coordenação motora, alvo fácil |
| **Confirmação em dois toques** | Menu | Evita abrir a tela errada |
| **Funciona com o TalkBack** (`aria-label`, `aria-describedby`, `aria-pressed`, `aria-live`, `role="img"`, `.so-leitor`) | Todo o app | Quem usa o leitor de tela do Android |
| **Foco no título** de cada tela nova | `navegacao.js` | O leitor de tela começa a ler do começo |
| **Reduzir movimento** (`prefers-reduced-motion`) | CSS | Quem sente tontura com animação |
| **Vibração** ao ler o código | `ler_codigo.js` | Confirmação sem olhar |
| **Lanterna** | `ler_codigo.js` | Corredor escuro, reflexo |
| **Dica falada** depois de 10 s sem achar o código | `ler_codigo.js` | Quem não sabe onde fica o código na embalagem |
| **Barra deslizante nativa** (`input type="range"`) com o **nome** da posição (`aria-valuetext`) | Fonte e Voz | O leitor de tela diz "grande" em vez de "3" |
| **Dois idiomas** | Ajustes → Idioma | Turistas e estrangeiros |
| **Sem zoom de dois toques**, mas com pinça | `touch-action: manipulation` | Não atrapalha a confirmação em dois toques |

---

## 9. Funcionando sem internet (o plano do Demoday)

No Demoday **não tem internet**. O que fizemos:

1. **Service worker** (`sw.js`) guarda **todos** os arquivos na instalação, inclusive o modelo de IA (~2 MB) e o JSON dos produtos.
2. **`api.js`** desiste do servidor em **4 s** e usa o **`sem_internet.js`**.
3. **`produtos_offline.json`**: cópia dos 27 produtos e das frases de caminho, gerada do banco.
4. **Voz** que fica **dentro do aparelho** (`localService`).
5. **Fontes, ícones, leitor de código e IA** guardados no projeto (nada vem de CDN).

**Checklist do dia:**

- De manhã, **com internet**, abrir o app por 1 minuto e entrar no **Reconhecer** (baixa a versão final, `vozver-v6`).
- Deixar em **português, letra normal, tema claro**.
- Celular **carregado** + carregador/power bank. Um **2º celular** atualizado como plano B.
- Se algo travar: fechar o app por completo e abrir de novo (o service worker responde com a cópia).

---

## 10. Como fazer manutenção (receitas)

**Mudar um preço ou um produto:**
1. Mudar no banco (MySQL Workbench) ou no `banco.sql`.
2. `cd backend` → `python gerar_dados_offline.py` (atualiza a cópia offline).
3. Commit do `produtos_offline.json` → PR → merge.

**Adicionar um produto ao Reconhecer:**
1. Abrir o projeto `.tm` no Teachable Machine.
2. Criar a classe com o nome **"código nome"** (ex.: `7891000412855 Nescau`) — o código precisa existir no banco.
3. ~200 fotos da frente, com ângulos e luzes diferentes.
4. Treinar → Exportar → TensorFlow.js → baixar → trocar os 3 arquivos de `frontend/modelo/`.
5. Trocar a versão do `sw.js` (ex.: `vozver-v7`) para os celulares baixarem o modelo novo.

**Traduzir um texto novo:**
1. No JS, escrever a frase em português dentro de `t('...')`.
2. No `idioma.js`, acrescentar `'frase em português': 'English sentence',` no `EM_INGLES`.
3. Texto fixo do HTML: só acrescentar no dicionário (o `aplicarIdioma()` acha sozinho, se o texto for igual).

**Criar uma tela nova:**
1. `<section id="nome" class="tela">` no `index.html` com um `<h1 tabindex="-1">`.
2. `css/telas/nome.css` e `js/telas/nome.js` com `registrarTela('nome', { aoAbrir() { falar(t('...')); } })`.
3. Colocar os dois arquivos no `index.html` **e** na lista `ARQUIVOS` do `sw.js` (e trocar a versão).

**Mudar a regra da busca:** mudar em **dois lugares**: `backend/produtos_teste.py` (`mais_parecidos`) e `frontend/js/sem_internet.js` (`maisParecidos`).

**Fluxo do Git (toda mudança):** `git switch main` → `git pull` → `git switch -c feat/nome` → mudar → `git add` → `git commit -m "..."` → `git push -u origin feat/nome` → `gh pr create` → outra pessoa revisa → merge → o Render atualiza sozinho.

---

## 11. Limitações conhecidas e próximos passos

**Limitações (sejam honestos se perguntarem):**

- O **mapa e os corredores** são da **banca do Demoday** (4 corredores fixos no código). Num mercado real, a planta viria do banco.
- **`corredorAtual` é uma dedução:** o app supõe que a pessoa foi até o produto que achou. Ela pode corrigir em "Onde você está agora?".
- O **Reconhecer** conhece **16 produtos** e pode confundir embalagens muito parecidas; por isso ele diz "Parece ser" e pede o código de barras para confirmar.
- O **ditado** depende do navegador (no PC, precisa de internet).
- O **Render grátis** "dorme" após 15 min sem uso (o UptimeRobot ajuda); a 1ª abertura pode demorar.
- O **iPhone** tem suporte limitado a PWA e não tem o `BarcodeDetector` (usamos o ZXing reserva).
- Não há **testes automatizados**; testamos manualmente (e comparamos a busca JS × Python em 198 buscas).

**Próximos passos (para o pitch):**

- **Lista de compras** falada.
- Cadastro de **vários mercados** e da **planta** de cada um (ver [docs/ESCALA.md](ESCALA.md)).
- Mais produtos no Reconhecer; reconhecimento de **promoções e validade**.
- **Domínio próprio** (ex.: vozver.com.br).
- Painel para o mercado atualizar preços.

---

## 12. Glossário

| Termo | Explicação simples |
|---|---|
| **API** | Um "balcão de atendimento" do servidor: o app pede ("me dá o produto 789...") e ela responde em JSON. |
| **Rota / endpoint** | Um endereço da API (ex.: `/api/produtos/codigo/{codigo}`). |
| **JSON** | Formato de texto para trocar dados: `{"nome": "Toddy", "preco": 1099}`. |
| **HTTP / GET / 404** | O "idioma" da web. GET = pedir algo. 200 = deu certo; 404 = não encontrado; 422 = dado inválido. |
| **Front-end / back-end** | Front = o que roda no celular (HTML, CSS, JS). Back = o servidor (Python) e o banco. |
| **Framework** | Um "kit" pronto para não começar do zero (FastAPI). |
| **PWA** | Site que pode ser instalado como app e funciona offline. |
| **Service worker** | Script do navegador que guarda cópias dos arquivos e responde quando não tem internet. |
| **Cache** | Cópia guardada para usar depois (mais rápido / offline). |
| **localStorage** | Uma "gaveta" do navegador para guardar textos pequenos no aparelho. |
| **DOM** | A página vista pelo JavaScript: uma árvore de elementos que dá para mudar. |
| **Evento** | Algo que acontece (toque, `click`, `input`, `change`) e que o JS "escuta" com `addEventListener`. |
| **Delegação de eventos** | Um só "ouvinte" no pai (o cartão) cuida dos botões de dentro (o `data-acao` diz qual). |
| **`async` / `await` / Promise** | Jeito de esperar algo demorado (internet, câmera) sem travar o app. |
| **`fetch`** | Função do JS que faz pedidos HTTP. |
| **Timeout** | Tempo máximo de espera (4 s na API, 3 s no service worker). |
| **SVG** | Desenho feito de linhas e curvas (não de pixels): nítido em qualquer tamanho. |
| **WebAssembly (`.wasm`)** | Código de outra linguagem (C++) compilado para rodar rápido no navegador. |
| **TensorFlow.js** | Biblioteca de IA que roda no navegador. |
| **Modelo / classe / treino** | O modelo é o "cérebro" treinado; cada classe é uma resposta possível (um produto); treinar = mostrar exemplos (fotos) para ele aprender. |
| **Transferência de aprendizado** | Aproveitar um modelo que já sabe "ver" e só ensinar a parte final. |
| **Probabilidade / confiança** | A nota de 0 a 1 que o modelo dá para cada classe (0,98 = 98%). |
| **EAN-13** | O código de barras de 13 números dos produtos do mercado. |
| **Banco relacional / tabela / chave** | Dados em tabelas ligadas por chaves (primária = identifica a linha; estrangeira = aponta para outra tabela). |
| **JOIN / VIEW** | JOIN junta tabelas; a VIEW é uma "tabela virtual" salva com esses JOINs. |
| **SQL Injection** | Ataque que tenta enfiar comandos SQL num campo de texto (bloqueado com `%s`). |
| **XSS** | Ataque que tenta enfiar código na página (bloqueado com `escapar()`). |
| **SSL/TLS, HTTPS** | Conexão criptografada (o cadeado do navegador). |
| **`.env` / variável de ambiente** | Configurações secretas fora do código. |
| **Deploy** | Colocar a versão nova no ar (o Render faz sozinho a cada merge). |
| **Branch / commit / Pull Request / merge** | Branch = cópia paralela para trabalhar; commit = um "salvamento" com mensagem; PR = pedido para juntar na `main` com revisão; merge = juntar. |
| **ARIA** | Atributos de acessibilidade (`aria-label`...) que dizem ao leitor de tela o que é cada coisa. |
| **TalkBack** | O leitor de tela do Android. |
| **i18n** | "Internacionalização": preparar o app para vários idiomas (o nosso `idioma.js`). |

---

## 13. Perguntas que o professor pode fazer (com respostas)

### Sobre o projeto

**1. Qual problema o vozver resolve?**
Pessoas com baixa visão não conseguem ler embalagens, preços e etiquetas, nem achar os produtos sozinhas no mercado. O vozver fala tudo isso e dá autonomia.

**2. Por que um PWA e não um app da Play Store?**
Um código só para Android, iPhone e computador; instala direto pelo navegador; atualiza sozinho a cada merge (sem esperar aprovação de loja); e o grupo já dominava HTML, CSS e JS. Com o service worker, funciona offline como um app.

**3. Onde entra o Python, se o app é um site?**
O servidor é **todo em Python com FastAPI**: ele entrega o site e tem a **API** que consulta o banco MySQL e monta as respostas (peso falado, preço por quilo, tabela nutricional em frase, caminho até o corredor).

**4. Por que FastAPI e não Flask ou Django?**
É simples e rápido, valida os tipos dos parâmetros sozinho (`de: int`) e gera a documentação/teste `/docs` automaticamente. Django seria grande demais para uma API de leitura.

### Sobre o front-end

**5. Por que todas as telas num arquivo só?**
O navegador só deixa o site falar depois do primeiro toque, e essa permissão se perde quando a página recarrega. Trocando de tela sem recarregar (mostrando/escondendo `<section>`), o app fala em todas as telas.

**6. Como funciona o "voltar"?**
`irPara()` usa `history.pushState` e muda o endereço (`#ajustes`). O VOLTAR chama `history.back()`, e o evento `popstate` mostra a tela do endereço. Assim, o voltar do celular também funciona.

**7. Como funciona o tema escuro?**
As cores são **variáveis CSS** (`--fundo`, `--texto`...). O JS troca `<body data-tema="claro">` para `"escuro"`, e o CSS redefine as variáveis para esse tema. Todo o resto do CSS usa `var(--...)`, então tudo muda junto.

**8. Como o tamanho da letra muda no app inteiro?**
Todos os tamanhos são `calc(Npx * var(--tamanho))`. A tela Fonte muda `--tamanho` (0.85 a 1.45) com `document.documentElement.style.setProperty`.

**9. Onde as escolhas ficam salvas?**
No `localStorage` do navegador, chave `vozver-ajustes`, como texto JSON. Ficam só no aparelho (LGPD).

**10. Como o app fala?**
Com a **Web Speech API** (`speechSynthesis`), que usa a voz do próprio celular. Escolhemos o idioma (`pt-BR`/`en-US`), a velocidade (`rate`) e preferimos a voz que fica dentro do aparelho (funciona offline).

**11. Por que a tela de Boas-vindas é um botão gigante?**
Regra do navegador: sem um toque, o site não pode falar. O primeiro toque em qualquer lugar libera a voz para o resto do app.

**12. Como funciona a confirmação em dois toques?**
O 1º toque destaca o botão, mostra a pílula e fala o que ele faz; o 2º toque abre. Evita abrir a tela errada por engano.

### Sobre a câmera e a IA

**13. Como o app lê o código de barras?**
Liga a câmera de trás com `getUserMedia` e, 4 vezes por segundo, procura um código na imagem com o `BarcodeDetector` do Chrome (ou o ZXing em WebAssembly, como reserva). Quando acha, vibra, busca o produto pelo número e fala.

**14. A câmera grava ou envia imagem?**
Não. A imagem é analisada no próprio celular. Só o **número** do código vai para o servidor. Ao sair da tela, a câmera é desligada.

**15. Como funciona o Reconhecer produto?**
Treinamos um modelo no **Teachable Machine** com ~200 fotos de cada um dos 16 produtos (mais as classes NADA e OUTRO). O modelo roda no celular com **TensorFlow.js**. A cada meio segundo ele dá uma probabilidade para cada classe; só aceitamos se for um produto com **98% de certeza em 4 olhadas seguidas**. O nome da classe começa com o código de barras, então usamos a mesma busca do leitor de código.

**16. E se a IA errar?**
Por isso o app diz **"Parece ser"** e oferece o botão **"Ler código de barras"** para confirmar. A regra dos 98% + 4 olhadas e a classe OUTRO (objetos que não são produtos) reduzem os erros.

**17. Por que não mandar a foto para uma IA na nuvem?**
Privacidade (LGPD: nenhuma imagem sai do celular), funciona **sem internet** (Demoday), é **mais rápido** e **grátis**.

### Sobre o back-end e o banco

**18. Como o banco está organizado?**
7 tabelas (corredor, categoria, marca, produto, embalagem, codigodebarras, informacao_nutricional) ligadas por chaves estrangeiras, e a view `vw_produtos` que junta tudo. O preço fica na **embalagem**, porque o mesmo produto tem tamanhos com preços diferentes.

**19. Por que o preço é guardado em centavos?**
Para não ter erro de arredondamento com números decimais. `1099` = R$ 10,99.

**20. Como vocês evitam SQL Injection?**
Todas as consultas usam `%s` com os valores passados separados (`cursor.execute(sql, parametros)`). O PyMySQL escapa os valores; o texto da pessoa nunca vira comando.

**21. Onde ficam as senhas do banco?**
No arquivo `backend/.env`, que está no `.gitignore` e nunca foi para o GitHub. No Render, ficam nas variáveis de ambiente do painel. No GitHub só vai o `.env.example`, sem senha.

**22. Como a busca entende "onde fica o sabão em pó"?**
Simplifica o texto (sem acento, minúsculo), tira as palavras que não ajudam ("onde", "fica", "o", "em"), troca apelidos ("sabao" → "lava roupas") e conta quantas palavras cada produto acerta no nome, marca e categoria. Ficam os que acertaram mais, do mais em conta para o mais caro.

**23. Como o app sabe o caminho até o corredor?**
O `corredores.py` conhece a planta da banca (corredor principal; 1, 2, 3 à esquerda e 4 à direita, indo para o fundo). A partir de onde a pessoa está (`de`) e do corredor do produto (`para`), ele monta a frase: o sentido, quantos corredores passar e o lado (que se inverte quando ela anda para a entrada).

**24. Como a balança compara embalagens de tamanhos diferentes?**
Pelo **preço por quilo (ou litro)**: preço × 1000 ÷ gramas. Assim um Toddy de 370 g e um Nescau de 350 g são comparados de forma justa.

### Sobre o offline

**25. Como o app funciona sem internet?**
O service worker guarda todos os arquivos no celular na primeira abertura. Quando a API não responde em 4 segundos, o `api.js` usa o `sem_internet.js`, que procura no `produtos_offline.json` (cópia dos produtos gerada do banco) com as mesmas regras do Python. O modelo de IA, as fontes e o leitor de código também ficam guardados.

**26. E se mudar um preço?**
Rodamos `gerar_dados_offline.py` para atualizar a cópia, fazemos o merge, e o celular baixa a versão nova na próxima vez que abrir com internet (o service worker tenta a internet primeiro).

**27. Para que serve o número `vozver-v6` no `sw.js`?**
É o nome da "caixa" de cópias. Trocando o número, o celular cria uma caixa nova com todos os arquivos atualizados e apaga a antiga.

### Sobre acessibilidade e idioma

**28. Como o app funciona com o TalkBack?**
Todo botão tem texto ou `aria-label`; dicas extras com `aria-describedby`; estados com `aria-pressed`; avisos com `aria-live`; o foco vai para o título de cada tela nova; o mapa tem `role="img"` com descrição; textos só para o leitor de tela com a classe `so-leitor`.

**29. Como funciona a troca de idioma?**
Um dicionário (`EM_INGLES`) com a frase em português e em inglês. A função `t()` devolve a frase no idioma escolhido. Os textos fixos do HTML são guardados na abertura e trocados por `aplicarIdioma()`. Os produtos (que vêm do banco em português) são traduzidos por `traduzirProduto()`. A voz e o ditado passam a usar `en-US`.

**30. Por que os ingredientes não são traduzidos?**
São o texto oficial da embalagem, que no Brasil é sempre em português, e traduzir automaticamente uma lista de ingredientes/alergênicos poderia gerar erro perigoso. O app avisa que estão em português.

### Sobre o trabalho em equipe

**31. Como vocês organizaram o código em grupo?**
Git e GitHub: cada tarefa numa branch (`feat/...`, `fix/...`), Pull Request com revisão de outra pessoa, merge na `main` e deploy automático no Render. Arquivos divididos por tela (HTML, CSS e JS com o mesmo nome) para duas pessoas não mexerem no mesmo arquivo.

**32. Quais foram as maiores dificuldades?**
A regra do primeiro toque para a voz (resolvida com o app de página única); fazer tudo funcionar sem internet (service worker + cópia dos produtos); a IA confundindo produtos (resolvida com mais fotos, a classe OUTRO e a regra 98% + 4 olhadas); e a leitura do código em celulares diferentes (leitor reserva ZXing).

---

*Guia escrito para a equipe vozver estudar antes do Demoday de 01/12/2026. Se o código mudar, atualize este guia junto.*
