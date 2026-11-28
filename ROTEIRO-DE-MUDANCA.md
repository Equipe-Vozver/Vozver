# Roteiro de TODA mudança no vozver

Deixe este arquivo aberto do lado sempre que for mexer no código.
É o caminho completo, do começo ao Pull Request, com os erros que já aconteceram com a equipe.
(Primeira vez no projeto? Antes, siga o [COMO-CONTRIBUIR.md](COMO-CONTRIBUIR.md).)

> **Regra de ouro:** cole **um comando por vez** no terminal e espere ele terminar.
> Se aparecer `>>` no começo da linha, o PowerShell achou que o comando não acabou: aperte **Ctrl + C** e cole de novo, só uma linha.

---

## 1. Começar: atualizar a main

```powershell
git checkout main
```
```powershell
git pull
```

## 2. Criar a branch da tarefa (NÃO PULE)

```powershell
git checkout -b fix/nome-curto
```

- `feat/...` para coisa nova e `fix/...` para correção. Use letras minúsculas, sem acento e sem espaço.
- **Confira** em qual branch você está:

```powershell
git branch
```

A branch com `*` é a atual. **Nunca pode ser a `main`.**

> Já aconteceu: a pessoa esqueceu este passo e o commit foi para a branch errada.
> Para consertar (ainda sem push): `git branch -m nome-certo` renomeia a branch em que você está.

## 3. Fazer a mudança no VS Code

- Mude **só o que a tarefa pede**. Não apague linhas que você não entendeu.
- Indentação de **4 espaços**: o código de dentro fica alinhado com o código de cima.
- Ao colar, confira se não veio texto a mais (já veio "tem menu de contexto" junto).
- **Salve com Ctrl + S.** Arquivo com uma **bolinha branca** na aba = ainda não foi salvo.

## 4. Testar

Dentro da pasta `backend`, com o `.venv` ativado:

```powershell
uvicorn main:app --reload
```

- Abra **http://localhost:8000** e recarregue com **Ctrl + Shift + R**.
- Teste o que você mexeu, no tema **claro e escuro**, e com a **letra grande**.
- Confira se o app continua **falando**.
- Pare o servidor com **Ctrl + C**.

## 5. Conferir ANTES do commit (o passo que mais evita erro)

```powershell
git status
```

Os arquivos em vermelho são os que você mudou. **Só devem aparecer os da tarefa.**
O `.env` **nunca** pode aparecer.

```powershell
git diff
```

- Mostra cada linha: **verde (+) = linha nova** e **vermelho (−) = linha apagada**.
- Leia tudo. Tem linha vermelha que você não queria apagar? Texto estranho em verde? Arrume antes de seguir.
- Para sair dessa tela, aperte **q**.

> Já aconteceu: o `git diff` teria mostrado que o `if (vozBrasileira)` tinha sido apagado sem querer.

## 6. Commit

```powershell
git add caminho/do/arquivo.js
```
```powershell
git commit -m "Diz em português o que mudou"
```

- Tem que aparecer **"X files changed"**.
- Apareceu `nothing to commit`? Então você **não salvou** o arquivo (Ctrl + S) ou esqueceu o `git add`.

## 7. Enviar

Na primeira vez da branch:

```powershell
git push -u origin fix/nome-curto
```

Nas próximas vezes, na mesma branch, basta:

```powershell
git push
```

- Erro `src refspec ... does not match any` = a branch com esse nome não existe. Volte ao passo 2 e confira com `git branch`.
- Abriu o navegador pedindo login? Entre com a **sua** conta do GitHub.

## 8. Abrir o Pull Request

Abra o link que aparece no terminal depois do push, ou clique em **"Compare & pull request"** no GitHub.

**Title:** o que a mudança faz, em português. Exemplo: `Voz funciona sem internet`

**Description** (copie e preencha):

```
O que mudou:
- arquivo.js: ...

Como testar:
1. ...
2. ...
```

Clique em **Create pull request**.

## 9. Revisão e merge

- **Outra pessoa revisa** na aba **"Files changed"** e aprova. Só depois alguém faz o merge.
- Pediram correção? Arrume, salve e repita os passos **5, 6 e 7** (`git push` simples). O PR se atualiza sozinho, não precisa abrir outro.
- **Cada merge na `main` coloca o site no ar.** Na dúvida, não faça o merge: pergunte.

## 10. Depois do merge

```powershell
git checkout main
```
```powershell
git pull
```

Pronto para a próxima tarefa (volte ao passo 2).

---

## Perguntas do Git que travam o terminal

| Apareceu | O que fazer |
|---|---|
| `Should I try again? (y/n)` | Digite **n** e Enter (pode perguntar mais vezes). É o **OneDrive** segurando a pasta: clone o projeto fora dele (veja o COMO-CONTRIBUIR). |
| Tela cheia de texto com `:` no fim | É o leitor do `git diff` / `git log`: aperte **q**. |
| Editor estranho depois do `git commit` (sem `-m`) | Feche a aba, ou digite `:q` e Enter, e faça o commit de novo com `-m "mensagem"`. |
| `>>` no começo da linha | Aperte **Ctrl + C** e cole um comando por vez. |

Enquanto o Git espera uma resposta, **tudo o que você digita vira resposta**. Responda primeiro e só depois rode outro comando.
