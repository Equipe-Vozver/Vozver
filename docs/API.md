# API do vozver

A API é feita em **Python + FastAPI** ([`backend/main.py`](../backend/main.py)).
O mesmo servidor entrega o site (pasta `frontend/`) e a API (endereços que começam com `/api`),
por isso o app e a API ficam no **mesmo endereço**: <https://vozver.onrender.com>.

> **Teste ao vivo:** o FastAPI gera sozinho uma página para testar cada rota:
> <https://vozver.onrender.com/docs> (ou <http://localhost:8000/docs> no seu computador).

---

## 1. Regras de design (RESTful)

- **Recursos com nome no plural:** tudo sobre produtos fica em `/api/produtos/...`.
- **Só `GET`:** a API **só lê** dados. Não existe rota que crie, altere ou apague nada.
- **Respostas em JSON**, com acentos em UTF-8.
- **Códigos HTTP com significado:**

| Código | Quando | O app faz |
|---|---|---|
| `200 OK` | deu certo (lista vazia `[]` também é 200: "não achei nada") | mostra e fala o resultado |
| `404 Not Found` | código de barras não cadastrado | fala "Não consegui identificar o produto. Vamos tentar de novo?" |
| `422 Unprocessable Entity` | faltou um parâmetro obrigatório (ex.: `texto`) | — (o app sempre manda) |
| sem resposta / `5xx` | sem internet, servidor dormindo ou erro no banco | usa a **cópia dos produtos guardada no celular** (veja a seção 5) |

- **Preço sempre em centavos** (`1099` = R$ 10,99): número inteiro não tem erro de arredondamento.

---

## 2. As rotas

### `GET /api`
Teste rápido: a API está no ar? (O UptimeRobot visita o site a cada 5 minutos para o Render não "dormir".)

```json
{ "mensagem": "API do vozver funcionando" }
```

### `GET /api/produtos/codigo/{codigo}`
Um produto pelo **código de barras**. Usada pela tela **Ler código de barras**.

| Parâmetro | Onde | Tipo | Obrigatório | Exemplo |
|---|---|---|---|---|
| `codigo` | no caminho | texto (EAN-13) | sim | `7892840819507` |

**Resposta 200:** um produto (veja os campos na seção 3).

```json
{
  "codigo": "7892840819507",
  "nome": "Achocolatado em Pó",
  "marca": "Toddy",
  "peso": "370 gramas",
  "preco": 1099,
  "preco_por_quilo": 2970,
  "medida_comparacao": "quilo",
  "categoria": "Achocolatado",
  "corredor": 2,
  "secao": "Matinais",
  "ingredientes": "Açúcar, cacau, carbonato de cálcio, ...",
  "nutricional": "Porção de 20 gramas: 75 calorias, 18 gramas de carboidratos, ...",
  "onde_fica": "Achocolatado fica no corredor 2, Matinais. Da entrada, siga em frente e entre no segundo corredor à esquerda."
}
```

**Resposta 404:** código não cadastrado.

```json
{ "detail": "Não consegui identificar o produto. Vamos tentar de novo?" }
```

### `GET /api/produtos/busca?texto=...&de=...`
Busca pelo que a pessoa **falou ou digitou**. Usada pela tela **Buscar por voz**.

| Parâmetro | Onde | Tipo | Obrigatório | Exemplo |
|---|---|---|---|---|
| `texto` | query | texto | sim | `onde fica o miojo` |
| `de` | query | número (0 a 4) | não (padrão `0`) | `2` |

- `de` = onde a pessoa está agora (`0` = entrada; `1` a `4` = corredor). Muda a frase **"como chegar"**. Um número que não é corredor vira `0`.
- A busca ignora palavras como "onde", "fica", "o"; entende apelidos ("sabão" → lava-roupas, "miojo" → macarrão instantâneo) e plural.
- Ganha quem acerta mais palavras no nome, na marca ou na categoria. No empate, vem **o mais em conta primeiro** (pelo preço do quilo ou do litro).

**Resposta 200:** uma **lista** de produtos (pode ser vazia `[]`).

Exemplo: `/api/produtos/busca?texto=miojo&de=2` → `[ Nissin Miojo (R$ 2,49), Panco (R$ 2,99) ]`, com
`"onde_fica": "... Você está no corredor 2. Volte para o corredor principal e siga em direção ao fundo da loja. O corredor 3 é o próximo, à sua esquerda."`

### `GET /api/produtos/categoria/{categoria}`
Todos os produtos de uma categoria, **do mais em conta para o mais caro**. Usada pela **balança** (Comparar preços).

| Parâmetro | Onde | Tipo | Obrigatório | Exemplo |
|---|---|---|---|---|
| `categoria` | no caminho | texto | sim | `Açúcar` |

**Resposta 200:** lista de produtos (vazia `[]` se a categoria não existir).
A ordem usa o **preço por quilo (ou litro)**, porque as embalagens têm tamanhos diferentes.

---

## 3. Os campos de um produto

| Campo | Tipo | Exemplo | Para que serve |
|---|---|---|---|
| `codigo` | texto | `"7892840819507"` | código de barras |
| `nome` | texto | `"Achocolatado em Pó"` | nome **sem a marca** |
| `marca` | texto | `"Toddy"` | fabricante |
| `peso` | texto | `"370 gramas"` | já escrito do jeito que o app fala |
| `preco` | número | `1099` | preço em centavos |
| `preco_por_quilo` | número ou `null` | `2970` | preço de 1 kg ou 1 L, em centavos (para comparar) |
| `medida_comparacao` | texto | `"quilo"` ou `"litro"` | a unidade do `preco_por_quilo` |
| `categoria` | texto | `"Achocolatado"` | usada na balança |
| `corredor` | número | `2` | onde fica |
| `secao` | texto | `"Matinais"` | nome da seção do corredor |
| `ingredientes` | texto | | lido em "Ouvir detalhes" |
| `nutricional` | texto | | frase da tabela nutricional (ou o aviso "Não ingerir", se for limpeza) |
| `onde_fica` | texto | | frase completa de onde fica e como chegar |

As frases (`peso`, `nutricional`, `onde_fica`) já vêm prontas da API para o app só **falar**, sem ter que montar texto no celular.

---

## 4. Autenticação e segurança

**A API não tem login, e isso é de propósito:**
- ela só **lê** dados públicos (produtos e preços, iguais aos da prateleira do mercado);
- ela **não recebe nem guarda** nenhum dado pessoal (LGPD: veja a Política de Privacidade dentro do app);
- pedir login atrapalharia quem tem baixa visão, que é justamente quem o app quer ajudar.

**Como ela se protege:**
- **HTTPS** no Render: tudo o que vai e volta é criptografado.
- **Só `GET`:** ninguém consegue alterar ou apagar produtos pela API.
- **SQL com parâmetros `%s`** (PyMySQL): o texto da busca nunca vira comando SQL (sem SQL injection).
- **Senhas fora do código:** os dados do banco ficam no `.env` (fora do GitHub) e nas variáveis do Render.
- **Conexão com o banco por SSL** (Aiven, certificado `ca.pem`).
- **Mesmo endereço** do site e da API: o navegador não precisa liberar acesso de outros sites (CORS fechado).
- **Sem dados sensíveis nos erros:** o 404 só diz "não consegui identificar o produto".

---

## 5. Quando a conexão cai (gestão de erros)

O app nunca fica travado esperando a API ([`frontend/js/api.js`](../frontend/js/api.js)):

1. Cada pedido espera **no máximo 4 segundos** (`AbortSignal.timeout`).
2. Se não houver resposta (sem internet, Wi-Fi sem internet, servidor dormindo) ou vier um erro, o app usa a **cópia dos produtos guardada no celular** (`frontend/dados/produtos_offline.json`), com as **mesmas regras de busca** ([`frontend/js/sem_internet.js`](../frontend/js/sem_internet.js)).
3. Um `404` em JSON é a API dizendo "não encontrado"; um `404` sem JSON quer dizer que não existe API no endereço (ex.: Live Server), e o app também usa a cópia.
4. A pessoa **sempre ouve uma resposta**: o produto, "não encontrei", ou, se nem a cópia existir, "Não consegui falar com o servidor do vozver. Confira a internet."

A cópia é gerada a partir do banco com `python gerar_dados_offline.py` (veja [BANCO.md](BANCO.md)).

---

## 6. Como rodar a API no seu computador

Dentro da pasta `backend`, com o `.venv` ativado:

```powershell
uvicorn main:app --reload
```

- Sem o arquivo `.env`, a API usa a lista de teste do [`backend/produtos_teste.py`](../backend/produtos_teste.py).
- Com o `.env` (dados do banco), usa o MySQL pelo [`backend/banco.py`](../backend/banco.py). As duas têm **as mesmas funções e o mesmo formato de resposta**.
