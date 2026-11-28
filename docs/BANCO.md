# Banco de dados do vozver

O vozver usa **MySQL 8**, hospedado na **Aiven** (nuvem). No computador de cada pessoa da equipe, o mesmo banco roda no **XAMPP**.
O arquivo que cria tudo é o [`backend/banco.sql`](../backend/banco.sql).

> **LGPD:** o banco guarda **só produtos**. Não existe nenhuma tabela com dados de quem usa o app
> (nem nome, nem e-mail, nem histórico de buscas).

---

## 1. Diagrama (modelo entidade-relacionamento)

```mermaid
erDiagram
    corredor ||--o{ categoria : "fica no"
    categoria ||--o{ produto : "classifica"
    marca ||--o{ produto : "fabrica"
    produto ||--|{ embalagem : "é vendido em"
    embalagem ||--|{ codigodebarras : "tem"
    embalagem ||--o| informacao_nutricional : "tem"

    corredor {
        TINYINT numero PK
        VARCHAR secao
    }
    categoria {
        INT id_categoria PK
        VARCHAR nome_categoria UK
        BOOLEAN alimento
        TINYINT fk_corredor_numero FK
    }
    marca {
        INT id_marca PK
        VARCHAR nome_marca UK
    }
    produto {
        INT id_produto PK
        VARCHAR nome
        VARCHAR descricao
        TEXT ingredientes
        INT fk_categoria_id_categoria FK
        INT fk_marca_id_marca FK
    }
    embalagem {
        INT id_embalagem PK
        DECIMAL quantidade
        VARCHAR unidade_medida
        INT preco
        INT fk_produto_id_produto FK
    }
    codigodebarras {
        INT id_codigo PK
        VARCHAR codigo UK
        INT fk_embalagem_id_embalagem FK
    }
    informacao_nutricional {
        INT id_nutricional PK
        VARCHAR porcao_descricao
        DECIMAL valor_energetico
        DECIMAL carboidratos
        DECIMAL acucares
        DECIMAL proteinas
        DECIMAL gorduras_totais
        DECIMAL sodio
        BOOLEAN gluten
        INT fk_embalagem_id_embalagem FK
    }
```

**Como ler:** `||--o{` = "um para muitos" (um corredor tem várias categorias).
`||--|{` = "um para um ou mais" (todo produto tem pelo menos uma embalagem).
`||--o|` = "um para zero ou um" (produto de limpeza não tem tabela nutricional).

---

## 2. As tabelas

### `corredor`
Os corredores do mercado. É o que o app usa para dizer **onde fica** e **como chegar**.

| Campo | Tipo | Regra | Para que serve |
|---|---|---|---|
| `numero` | TINYINT | **PK** | número do corredor (1 a 4), o mesmo da plaquinha |
| `secao` | VARCHAR(40) | NOT NULL | nome da seção ("Bebidas", "Matinais"...), falado junto com o corredor |

### `categoria`
O tipo de produto. A **balança** (comparar preços) compara produtos da mesma categoria.

| Campo | Tipo | Regra | Para que serve |
|---|---|---|---|
| `id_categoria` | INT | **PK**, AUTO_INCREMENT | identificador |
| `nome_categoria` | VARCHAR(60) | NOT NULL, **UNIQUE** | "Achocolatado", "Sal"... (não pode repetir) |
| `alimento` | BOOLEAN | NOT NULL, padrão TRUE | FALSE = produto de limpeza: o app fala o **aviso de segurança** ("Não ingerir") no lugar da tabela nutricional |
| `fk_corredor_numero` | TINYINT | **FK** → `corredor.numero` | em qual corredor a categoria fica |

### `marca`
| Campo | Tipo | Regra | Para que serve |
|---|---|---|---|
| `id_marca` | INT | **PK**, AUTO_INCREMENT | identificador |
| `nome_marca` | VARCHAR(60) | NOT NULL, **UNIQUE** | o nome que a pessoa conhece e fala na busca ("Toddy", "Omo") |

### `produto`
O produto "em geral", sem tamanho (ex.: Achocolatado em Pó da Toddy).

| Campo | Tipo | Regra | Para que serve |
|---|---|---|---|
| `id_produto` | INT | **PK**, AUTO_INCREMENT | identificador |
| `nome` | VARCHAR(120) | NOT NULL | nome **sem a marca** (o app fala a marca separada) |
| `descricao` | VARCHAR(255) | opcional | reservado para uma descrição futura |
| `ingredientes` | TEXT | opcional | lido no botão "Ouvir detalhes" |
| `fk_categoria_id_categoria` | INT | **FK** → `categoria`, ON DELETE CASCADE | tipo do produto |
| `fk_marca_id_marca` | INT | **FK** → `marca`, ON DELETE CASCADE | fabricante |

### `embalagem`
O tamanho vendido. **O preço fica aqui**, porque o mesmo produto pode ter 350 g e 1 kg, cada um com o seu preço.

| Campo | Tipo | Regra | Para que serve |
|---|---|---|---|
| `id_embalagem` | INT | **PK**, AUTO_INCREMENT | identificador |
| `quantidade` | DECIMAL(10,2) | NOT NULL | ex.: 500 |
| `unidade_medida` | VARCHAR(10) | NOT NULL | g, kg, ml, L ou un |
| `preco` | INT | NOT NULL | **em centavos** (949 = R$ 9,49): conta com número inteiro nunca erra os centavos |
| `fk_produto_id_produto` | INT | **FK** → `produto`, ON DELETE CASCADE | qual produto |

### `codigodebarras`
O número que a câmera lê (EAN-13). Uma embalagem pode ter mais de um código.

| Campo | Tipo | Regra | Para que serve |
|---|---|---|---|
| `id_codigo` | INT | **PK**, AUTO_INCREMENT | identificador |
| `codigo` | VARCHAR(20) | NOT NULL, **UNIQUE** | o código de barras (texto, porque pode começar com zero) |
| `fk_embalagem_id_embalagem` | INT | **FK** → `embalagem`, ON DELETE **RESTRICT** | não deixa apagar uma embalagem que ainda tem código |

### `informacao_nutricional`
A tabela nutricional de uma embalagem, **por porção**. Produto de limpeza não tem.

| Campo | Tipo | Regra | Para que serve |
|---|---|---|---|
| `id_nutricional` | INT | **PK**, AUTO_INCREMENT | identificador |
| `porcao_descricao` | VARCHAR(60) | opcional | ex.: "20 gramas" |
| `valor_energetico`, `carboidratos`, `acucares`, `proteinas`, `gorduras_totais`, `gorduras_saturadas`, `gorduras_trans`, `fibra_alimentar` | DECIMAL(7,2) | opcional | valores da porção (kcal e gramas) |
| `sodio` | DECIMAL(7,2) | opcional | miligramas |
| `gluten` | BOOLEAN | opcional | TRUE = contém glúten |
| `fk_embalagem_id_embalagem` | INT | **FK** → `embalagem`, **UNIQUE**, ON DELETE CASCADE | UNIQUE garante **no máximo uma** tabela por embalagem |

---

## 3. A view `vw_produtos`

Uma **view** é uma "tabela virtual": um SELECT salvo no banco.
A `vw_produtos` junta as 7 tabelas (6 `JOIN` + 1 `LEFT JOIN` na nutricional) e entrega **uma linha por código de barras**, já com marca, preço, categoria, corredor e seção.

Por que usar: o Python ([`backend/banco.py`](../backend/banco.py)) só faz `SELECT ... FROM vw_produtos`, sem repetir os JOINs em cada função.
O `LEFT JOIN` na nutricional existe porque produto de limpeza não tem tabela nutricional e, mesmo assim, precisa aparecer.

---

## 4. Integridade (as regras que protegem os dados)

- **Chaves primárias (PK)** em todas as tabelas: cada linha tem um identificador único.
- **Chaves estrangeiras (FK)**: não dá para cadastrar um produto numa categoria que não existe, nem um código de barras sem embalagem.
- **UNIQUE**: não repete nome de categoria, nome de marca, código de barras, nem tabela nutricional da mesma embalagem.
- **NOT NULL**: os campos que o app precisa (nome, preço, quantidade, unidade, corredor) nunca ficam vazios.
- **ON DELETE CASCADE / RESTRICT**: apagar uma marca apaga os produtos dela (como no modelo lógico do grupo); apagar uma embalagem que ainda tem código de barras é **bloqueado**.

**Índices:** toda PK e todo UNIQUE já criam um índice. O MySQL também cria índice em cada FK.
O mais importante é o do `codigodebarras.codigo` (UNIQUE): é ele que deixa a leitura do código de barras instantânea.

---

## 5. Seed: de onde vêm os dados

O banco **não está vazio**: tem **27 produtos reais**, em **13 categorias**, **25 marcas** e **4 corredores**.

| | |
|---|---|
| **Fonte** | Embalagens reais fotografadas pela equipe. Nome, marca, peso, código de barras, ingredientes e tabela nutricional foram copiados das embalagens. |
  **Preços** | Pesquisados em três mercados: Mercado Ayumi, Atacadão e Trimais SuperAtacado (unidade Furnas), em novembro de 2026. |
| **Como entram** | Comandos `INSERT` no fim do [`backend/banco.sql`](../backend/banco.sql). Cada linha tem um comentário com o id dela (ex.: `-- 7`) para não errar as FKs. |
| **Regras** | Nome do produto **sem a marca**. Cada categoria tem **pelo menos 2 produtos**, para a balança ter o que comparar. |
| **Organização** | Igual à banca do Demoday: 1 Bebidas, 2 Matinais, 3 Mercearia, 4 Limpeza. |

### Como atualizar (quando mudar produto ou preço)

1. Edite o `banco.sql` e rode no MySQL Workbench (**atenção:** ele apaga e cria o banco de novo; confira a conexão na aba).
2. Atualize a cópia usada **sem internet**. Dentro de `backend`, com o `.venv` ativado:
   ```powershell
   python gerar_dados_offline.py
   ```
   Ele lê a `vw_produtos` e grava `frontend/dados/produtos_offline.json`.
3. Faça o commit do `banco.sql` **e** do `produtos_offline.json`.

**Frequência:** hoje, manual, sempre que um preço mudar. No futuro, automático, a partir do sistema do mercado (veja [ESCALA.md](ESCALA.md)).

---

## 6. Segurança do banco

- Usuário e senha ficam **só** no arquivo `.env` (nunca no GitHub) e nas variáveis do Render.
- A conexão com a Aiven usa **SSL** (certificado `backend/ca.pem`).
- Todo SQL do Python usa parâmetros `%s`: o PyMySQL coloca o valor com segurança e evita **SQL injection**.
- A API só **lê** o banco (`SELECT`): não existe rota que grave ou apague dados.
