# vozver (PWA)

App web de acessibilidade para pessoas com **baixa visão** fazerem compras no mercado: o celular fala o que está na tela, reconhece a embalagem pela câmera, lê o código de barras dos produtos e diz em qual corredor cada um fica. *Ouça, Encontre, Escolha.*

- **No ar:** <https://vozver.onrender.com> (cada merge na `main` atualiza o site sozinho)
- **Funciona sem internet:** depois de aberto uma vez com internet, o app usa a cópia guardada no celular.
- **Dois idiomas:** português e inglês (botão Idioma nos Ajustes).

Feito com **HTML, CSS e JavaScript** (o site) e **Python + FastAPI** (o servidor e a API).
O reconhecimento de produtos usa um modelo treinado no **Teachable Machine** (Google), que roda dentro do celular com o **TensorFlow.js**.
Funciona no navegador do celular e pode ser **instalado como app** (PWA).

## Como rodar

Precisa do **Python 3.11**.

No terminal, dentro da pasta `backend/`:

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0
```

Depois abra:
- **http://localhost:8000**: o vozver
- **http://localhost:8000/docs**: a página para testar a API

Códigos de barras para testar (campo "Digitar o código", na tela da câmera):
Com o banco (.env): `7896032501010` (açúcar Da Barra), `7892840819507` (Toddy), `7891079000229` (Miojo Nissin), `7896843200157` (água Bioleve), `7891150020689` (Omo).
Sem o banco (lista de teste): `7890000000011` (café 500 g), `7890000000035` (leite condensado), `7890000000042` (biscoito), `7890000000097` (arroz).

> A câmera só funciona em `localhost` (no próprio computador) ou num endereço **https**.

## Pastas

```
PWA VozVer/
├── frontend/                 # o site (o que aparece no celular)
│   ├── index.html            # TODAS as telas; cada <section class="tela"> é uma tela
│   ├── css/                  # base.css (cores, fontes, temas) + telas/ (um arquivo por tela)
│   ├── js/
│   │   ├── config_e_voz.js   # escolhas salvas (tema, fonte, voz, idioma) e a função falar()
│   │   ├── idioma.js         # português e inglês: o dicionário e a função t()
│   │   ├── navegacao.js      # troca de telas e o botão VOLTAR
│   │   ├── api.js            # conversa com o servidor Python (fetch); sem resposta, usa a cópia
│   │   ├── sem_internet.js   # a mesma busca do Python, em JavaScript, para usar sem internet
│   │   ├── icones.js         # ícones do Figma em SVG
│   │   ├── telas/            # o que cada tela faz (menu, ajustes, leitor, busca, resultado...)
│   │   └── app.js            # liga tudo (carregado por último)
│   ├── dados/
│   │   └── produtos_offline.json  # cópia dos produtos para usar sem internet
│   ├── manifest.json         # nome, ícone e cores para instalar como app
│   ├── sw.js                 # service worker: guarda os arquivos no celular
│   ├── modelo/               # o modelo do Reconhecer produto (Teachable Machine): model.json, weights.bin, metadata.json
│   ├── img/, fontes/         # imagens e fontes (funcionam sem internet)
│   └── vendor/               # bibliotecas guardadas no projeto: leitor de código de barras (ZXing),
│                             # TensorFlow.js e Teachable Machine (funcionam sem internet)
├── backend/                  # o servidor em Python
│   ├── main.py               # FastAPI: rotas da API + entrega o site
│   ├── banco.py              # produtos vindos do MySQL (quando existe o .env)
│   ├── produtos_teste.py     # lista de teste (sem o .env) e as regras da busca
│   ├── corredores.py         # frases de "onde fica" e "como chegar"
│   ├── gerar_dados_offline.py # gera o frontend/dados/produtos_offline.json a partir do banco
│   ├── banco.sql             # cria o banco MySQL + os 27 produtos
│   └── requirements.txt
└── docs/                     # documentação técnica (veja abaixo)
```

## Telas

1. **Carregamento**: logo piscando
2. **Boas-vindas**: "Olá". O primeiro toque libera a voz (regra do navegador)
3. **Prepare seu vozver**: só na primeira vez
4. **Menu**: 4 botões com confirmação em dois toques
5. **Ajustes**: tema claro/escuro, **Fonte**, **Voz** e **Idioma** (português ou inglês)
6. **Reconhecer produto**: mostre a frente da embalagem e o app diz qual produto parece ser (16 produtos da banca)
7. **Ler código de barras**: câmera + cartão do produto (ouvir detalhes, comparar, ler outro)
8. **Comparar preços**: mesma categoria, do mais barato para o mais caro
9. **Buscar por voz**: ditado ou texto
10. **Resultado da busca**: fala o corredor e como chegar
11. **Mapa da loja**: o corredor do produto fica pintado
12. **Política de Privacidade**: em português e inglês; também aceita na tela Prepare (LGPD)

## Reconhecer produto (como funciona)

- O modelo foi treinado no [Teachable Machine](https://teachablemachine.withgoogle.com/) com fotos da frente de cada embalagem.
- Cada classe se chama **código de barras + nome** (ex.: `7891000412855 Nescau`). As classes `NADA` e `OUTRO` querem dizer "não é um produto da banca".
- O app só aceita o palpite com **98% de certeza em 4 olhadas seguidas** (meio segundo cada), para não confundir.
- Tudo roda **dentro do celular**: a imagem não é enviada nem guardada (LGPD).
- **Para adicionar produtos:** abra o projeto `.tm` no Teachable Machine, crie a classe com o código certo, treine, exporte em "TensorFlow.js" e troque os 3 arquivos da pasta `frontend/modelo/`. Nenhuma linha de código muda.

## API

| Rota | O que faz |
|---|---|
| `GET /api/produtos/codigo/{codigo}` | produto pelo código de barras |
| `GET /api/produtos/busca?texto=arroz&de=0` | busca pelo nome (busca por voz) |
| `GET /api/produtos/categoria/{categoria}` | produtos da mesma categoria, do mais barato ao mais caro |

Parâmetros, exemplos de resposta, erros e segurança: [docs/API.md](docs/API.md).

## Documentação

| Documento | O que explica |
|---|---|
| [docs/GUIA-COMPLETO.md](docs/GUIA-COMPLETO.md) | **o guia para estudar**: cada arquivo explicado, os caminhos do toque até a fala, segurança, LGPD e perguntas com respostas |
| [docs/BANCO.md](docs/BANCO.md) | o banco: diagrama, cada tabela e campo, regras, a view e de onde vêm os dados |
| [docs/API.md](docs/API.md) | cada rota da API, respostas, erros, segurança e o modo sem internet |
| [docs/ESCALA.md](docs/ESCALA.md) | como o vozver cresce: vários mercados, desempenho, segurança e manutenção |
| [COMO-CONTRIBUIR.md](COMO-CONTRIBUIR.md) | como preparar o computador e rodar o projeto pela primeira vez |
| [ROTEIRO-DE-MUDANCA.md](ROTEIRO-DE-MUDANCA.md) | o passo a passo de toda mudança, da branch ao Pull Request |

**Privacidade (LGPD):** o vozver não pede nenhum dado pessoal. A Política de Privacidade fica dentro do app (tela "Política de Privacidade" nos Ajustes).

## Colocar no ar (Render)

| Campo | Valor |
|---|---|
| Build Command | `pip install -r backend/requirements.txt` |
| Start Command | `cd backend && uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Root Directory | (vazio) |
| Variáveis de ambiente | `PYTHON_VERSION` = `3.11.9` e os dados do banco (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_SENHA`, `DB_NOME`, `DB_SSL_CA`) |

O plano grátis "dorme" sem uso; o UptimeRobot visita o site a cada 5 minutos para mantê-lo acordado.

## Equipe

Alexsandra, Daniel, Gabriel, Isabella, Laryssa, Melissa e Samuel. Projeto de Demoday do Pró-Profissão (Instituto PROA + SENAC).
