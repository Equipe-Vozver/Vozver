# Como o vozver cresce: estratégia futura e escala

Hoje o vozver funciona em **um mercado fictício** (a banca do Demoday), com **27 produtos** no banco (16 deles na banca) e **4 corredores**.
Este documento explica o que muda quando ele for usado em **vários mercados**, com **milhares de produtos** e **muitas pessoas ao mesmo tempo**.

> Nada disto está no código ainda. É o plano, para mostrar que o projeto foi pensado para crescer.

---

## 1. Vários mercados: o que é igual e o que muda

**O problema:** cada mercado tem o próprio sistema (ERP), os próprios preços (que mudam todo dia) e a própria planta da loja.

**A saída:** separar o banco do vozver em duas partes.

1. **O que é igual em todo mercado: o produto.**
   O **código de barras (EAN) é o mesmo no Brasil inteiro**: o Toddy 370 g tem o mesmo código no mercado grande e no mercadinho do bairro.
   Por isso nome, marca, peso, ingredientes e tabela nutricional ficam **uma vez só**, e servem para todos os mercados.
2. **O que muda em cada mercado: preço e lugar.**
   Isso fica numa tabela nova, com **uma linha por produto em cada mercado**.

```mermaid
erDiagram
    mercado ||--o{ produto_no_mercado : "vende"
    embalagem ||--o{ produto_no_mercado : "está em"
    mercado ||--o{ corredor : "tem"

    mercado {
        INT id_mercado PK
        VARCHAR nome
        VARCHAR cidade
    }
    produto_no_mercado {
        INT fk_mercado_id_mercado FK
        INT fk_embalagem_id_embalagem FK
        INT preco
        TINYINT corredor
    }
    corredor {
        INT fk_mercado_id_mercado FK
        TINYINT numero
        VARCHAR secao
    }
```

**O que muda nas tabelas de hoje** (veja [BANCO.md](BANCO.md)):
- O `preco` sai da `embalagem` e vai para a `produto_no_mercado`.
- O `corredor` passa a ter o mercado na chave: o corredor 2 de um mercado não é o corredor 2 de outro.
- A `categoria` deixa de apontar para um corredor fixo: quem diz o corredor é a `produto_no_mercado`.

**Como o app sabe em qual mercado a pessoa está:** ela lê um **QR code na entrada** da loja (ou escolhe o mercado na primeira vez).
O app só guarda o número do mercado no celular, como já faz com os ajustes. Continua **sem dado pessoal** (LGPD).

---

## 2. Como os dados do mercado chegam no vozver

Sem mexer no sistema do mercado, em três níveis:

| Nível | Como funciona | Para quem |
|---|---|---|
| **1. Planilha** | O mercado exporta do sistema dele uma planilha (código de barras, preço, corredor) e envia. O vozver importa. Quase todo sistema de mercado exporta CSV ou Excel. | mercado pequeno, começo do negócio |
| **2. Envio automático** | Um programa do vozver lê essa exportação toda noite e atualiza sozinho. | mercado médio |
| **3. Integração (API)** | O vozver conversa direto com o sistema do mercado. | rede grande |

**O cadastro do produto** (nome, ingredientes, tabela nutricional) é feito **uma vez** e serve para todos os mercados.
Ele pode vir de bases públicas de produtos por código de barras e ser conferido pela equipe.

Hoje, esse caminho já existe em pequeno: o `banco.sql` é a "planilha", e o `gerar_dados_offline.py` é o "envio" para os celulares.

---

## 3. Desempenho: o que hoje é simples e o que precisa mudar

| Parte | Hoje (27 produtos) | Com 50 mil produtos |
|---|---|---|
| **Ler código de barras** | `WHERE codigo = %s`, com índice UNIQUE | já está pronto: o índice acha 1 entre milhões na hora |
| **Balança** | `WHERE categoria = %s` | criar índice na categoria (e no mercado) |
| **Busca por voz** | lê **todos** os produtos e compara no Python | **não serve**: ler 50 mil linhas a cada busca fica lento |
| **Cópia sem internet** | um arquivo com todos os produtos (alguns KB) | um arquivo **por mercado**, só com os produtos daquele mercado |
| **Conexão com o banco** | abre e fecha uma a cada pedido | usar um **pool** de conexões (deixa algumas abertas e reaproveita) |

**O plano para a busca por voz:**
1. **Índice FULLTEXT** do MySQL em nome, marca e categoria: o próprio banco encontra os candidatos, sem ler tudo.
2. O Python continua aplicando as regras do vozver (apelidos, plural, mais barato primeiro), mas só nos candidatos.
3. **Cache**: as buscas mais comuns ("arroz", "leite") ficam guardadas na memória por alguns minutos.
   Como o preço muda no máximo uma vez por dia, a resposta guardada continua certa.

**Por que não fizemos isso agora:** com 27 produtos, ler tudo leva milissegundos, e o código fica muito mais simples de entender e manter.
É uma escolha consciente: **resolver o problema que existe**, deixando o caminho preparado (as 3 funções do `banco.py` são o único lugar que muda).

---

## 4. Muitas pessoas ao mesmo tempo (servidor)

- **Hoje:** plano gratuito do Render. Ele "dorme" sem uso, e o UptimeRobot visita o site a cada 5 minutos para mantê-lo acordado.
- **Com muitos mercados:** plano pago (não dorme e aguenta mais pedidos) e mais de uma cópia do servidor rodando ao mesmo tempo.
  Isso é fácil porque a API **não guarda nada da pessoa entre um pedido e outro** (cada pedido é independente).
- **O celular já alivia o servidor:** as telas, os ícones e a cópia dos produtos ficam guardados no aparelho (service worker).
  O servidor só responde os pedidos pequenos de busca, e o app **continua funcionando se ele cair**.

---

## 5. Segurança quando crescer

O que já existe continua valendo (veja a seção 4 do [API.md](API.md)): HTTPS, SQL com `%s`, senhas no `.env` e SSL no banco.
O que entra com vários mercados:

- **A API pública continua só de leitura e sem login**: quem faz compras não precisa de conta.
- **O envio de preços dos mercados é uma parte separada, com login**: cada mercado recebe uma chave própria e só consegue alterar os **próprios** preços e corredores.
- **Limite de pedidos** (rate limit): impede que alguém derrube a API com milhares de pedidos por segundo.
- **Backup diário** do banco (a Aiven já oferece).
- **LGPD:** o banco continua sem nenhum dado de quem usa o app. Os dados dos mercados (nome e contato do responsável) ficam só na parte com login.

---

## 6. Manutenção

- **Preços:** atualizados pelo próprio mercado (seção 2), não pela equipe.
- **Produtos novos:** entram no catálogo uma vez; qualquer mercado que vender passa a mostrar.
- **Código:** cada tela num arquivo, a busca numa função só e a mesma regra no servidor e no celular ([`sem_internet.js`](../frontend/js/sem_internet.js) é a cópia em JavaScript da busca do Python).
  Quando a regra da busca mudar, as duas precisam mudar juntas.
- **Testes:** antes de crescer, criar testes automáticos para a busca (ex.: "miojo" sempre acha o macarrão instantâneo).
