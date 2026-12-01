# ===== Servidor do vozver (Python + FastAPI) =====

import mimetypes
import os
from pathlib import Path
from fastapi import FastAPI, HTTPException
from dotenv import load_dotenv
from fastapi.staticfiles import StaticFiles

import corredores

load_dotenv()
if os.getenv("DB_HOST"):
    import banco as produtos
    print("vozver: usando o banco MySQL")
else:
    import produtos_teste as produtos
    print("vozver: usando a lista de teste (sem DB_HOST no .env)")

mimetypes.add_type("application/wasm", ".wasm")

PASTA_DO_SITE = Path(__file__).parent.parent / "frontend"

NAO_ENCONTRADO = "Não consegui identificar o produto. Vamos tentar de novo?"

app = FastAPI(title="API vozver")


@app.get("/api")
def inicio():
    """Rota de teste: se aparecer esta mensagem, a API está no ar."""
    return {"mensagem": "API do vozver funcionando"}


@app.get("/api/produtos/codigo/{codigo}")
def produto_pelo_codigo(codigo: str):
    """Procura o produto pelo número do código de barras (tela Ler código)."""
    produto = produtos.buscar_por_codigo(codigo)
    if produto is None:
        raise HTTPException(status_code=404, detail=NAO_ENCONTRADO)
    return produto


@app.get("/api/produtos/busca")
def produtos_pelo_nome(texto: str, de: int = 0):
    """Procura pelo que a pessoa falou ou digitou (tela Buscar por voz)."""
    if de not in corredores.CORREDORES:
        de = 0
    return produtos.buscar_por_nome(texto, de)

@app.get("/api/produtos/categoria/{categoria}")
def produtos_da_categoria(categoria: str):
    """Produtos da mesma categoria, do mais barato para o mais caro (tela Comparar)."""
    return produtos.buscar_por_categoria(categoria)

# O site fica por último, para não esconder as rotas da API
app.mount("/", StaticFiles(directory=PASTA_DO_SITE, html=True), name="site")
