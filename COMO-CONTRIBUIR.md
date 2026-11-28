# Como trabalhar no vozver no seu computador

Tutorial para quem é da equipe e vai mexer no código pela primeira vez.
Siga na ordem. Os comandos são para o **PowerShell** (ou o terminal do VS Code) no Windows.

---

## 1. O que instalar (só uma vez)

| Programa | Para quê | Onde baixar |
|---|---|---|
| **Git** | baixar e enviar o código | git-scm.com |
| **Python 3.11** | rodar o servidor | python.org (na instalação, marque **"Add Python to PATH"**) |
| **VS Code** | editar o código | code.visualstudio.com |
| **GitHub CLI** (`gh`) | abrir Pull Request pelo terminal (opcional) | cli.github.com |

Você também precisa de uma **conta no GitHub** e de um **convite do Dan** para a organização **Equipe-Vozver**. Sem o convite, o `git push` não funciona.

Depois de instalar, feche e abra o terminal e confira:

```powershell
git --version
python --version
```

O Python precisa mostrar **3.11.alguma coisa**.

---

## 2. Dizer ao Git quem é você (só uma vez)

Use o mesmo e-mail da sua conta do GitHub:

```powershell
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"
```

---

## 3. Baixar o projeto (clonar, só uma vez)

Clone numa pasta **fora do OneDrive**. O OneDrive fica sincronizando os arquivos internos do Git
e trava alguns comandos (ex.: "Deletion of directory '.git/...' failed").
Em muitos PCs a Área de Trabalho fica dentro do OneDrive, então use a sua pasta de usuário:

```powershell
cd $HOME          # ex.: C:\Users\SeuNome (fora do OneDrive)
git clone https://github.com/Equipe-Vozver/Vozver.git
cd Vozver
code .
```

O último comando abre o projeto no VS Code.

---

## 4. Preparar o servidor (só uma vez)

No terminal, dentro da pasta `Vozver`:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

- O `.venv` é uma "caixinha" com as bibliotecas do projeto. Ele não vai para o GitHub.
- Se aparecer erro de "execução de scripts desabilitada" no `activate`, rode uma vez o comando abaixo e tente de novo:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

### O arquivo `.env` (senha do banco)

O banco de verdade fica na nuvem (Aiven). A senha **nunca** vai para o GitHub, nem para o grupo do WhatsApp.

1. Copie o modelo:

```powershell
copy .env.example .env
```

2. Peça os dados do banco ao Dan **por mensagem privada** e preencha o `.env` no VS Code.
3. **Sem o `.env`** o app também roda, mas usa uma lista de produtos de teste antiga. Ela serve para mexer em telas e cores, mas não tem os produtos da banca.

---

## 5. Rodar o vozver no seu computador

Sempre que for trabalhar, dentro da pasta `backend`:

```powershell
.venv\Scripts\activate
uvicorn main:app --reload
```

Abra no navegador:

- **http://localhost:8000**: o vozver
- **http://localhost:8000/docs**: a página para testar a API

Com o banco, teste o código `7896032501010` (açúcar Da Barra) em "Digitar o código".
Para parar o servidor: **Ctrl + C** no terminal.

> O `--reload` faz o servidor reiniciar sozinho quando você salva um arquivo Python.
> Mudou HTML, CSS ou JS? Recarregue a página com **Ctrl + Shift + R**.

---

## 6. Fazer uma alteração (todas as vezes)

> Versão detalhada, com os erros que já aconteceram: [ROTEIRO-DE-MUDANCA.md](ROTEIRO-DE-MUDANCA.md).

**Nunca trabalhe direto na `main`.** Cada tarefa tem a sua branch.

**1. Atualize a `main`:**

```powershell
git checkout main
git pull
```

**2. Crie a sua branch.** Use `feat/` para coisa nova e `fix/` para correção:

```powershell
git checkout -b feat/nome-curto-da-tarefa
```

**3. Edite os arquivos no VS Code e teste** no navegador (veja a seção 7).

**4. Veja o que mudou:**

```powershell
git status
```

**5. Faça o commit.** Commits pequenos, com mensagem em português dizendo o que mudou:

```powershell
git add caminho/do/arquivo.js
git commit -m "Aumenta o botão de voltar"
```

**6. Envie a branch para o GitHub:**

```powershell
git push -u origin feat/nome-curto-da-tarefa
```

**7. Abra o Pull Request (PR).** Pode ser pelo site: abra github.com/Equipe-Vozver/Vozver e clique em **"Compare & pull request"**. Ou pelo terminal:

```powershell
gh pr create --base main
```

**8. Espere outra pessoa revisar e aprovar.** Só depois disso alguém faz o merge.
**Cada merge na `main` coloca o site no ar sozinho** (vozver.onrender.com), por isso o cuidado.

**9. Depois do merge, volte para a `main`:**

```powershell
git checkout main
git pull
```

---

## 7. Antes de pedir o merge, confira

- [ ] Testei as telas que mexi, no **tema claro e no escuro**, e com a **letra grande**.
- [ ] O app continua **falando** o que aparece na tela.
- [ ] Não coloquei senha nem o `.env` no commit. Confira com `git status`: o `.env` nunca deve aparecer.
- [ ] Mudei produto ou preço no banco? Rodei `python gerar_dados_offline.py` dentro de `backend`. É ele que atualiza a cópia usada **sem internet**.
- [ ] Criei um arquivo novo dentro de `frontend`? Coloquei ele na lista `ARQUIVOS` do `frontend/sw.js` e troquei a versão (`vozver-v2` vira `vozver-v3`).

---

## 8. Problemas comuns

| Mensagem | O que fazer |
|---|---|
| `python não é reconhecido` | Reinstale o Python marcando "Add Python to PATH" e abra um terminal novo. |
| `uvicorn não é reconhecido` | Faltou ativar o `.venv`: `.venv\Scripts\activate`. |
| `Permission denied` / `403` no push | Você ainda não aceitou o convite da Equipe-Vozver no GitHub (veja o seu e-mail). |
| `rejected ... fetch first` no push | Alguém mudou antes de você: rode `git pull` e depois o `git push` de novo. |
| `CONFLICT` no pull | Duas pessoas mexeram na mesma linha. Abra o arquivo no VS Code, escolha a versão certa, salve e faça `git add` e `git commit`. Na dúvida, chame o Dan antes. |
| A página não mudou | Recarregue com **Ctrl + Shift + R**. |
| `Address already in use` | Já tem um servidor rodando: feche o outro terminal ou aperte Ctrl + C nele. |

Na dúvida, **pare e pergunte** antes de fazer `git push`. É mais fácil arrumar antes do que depois.
