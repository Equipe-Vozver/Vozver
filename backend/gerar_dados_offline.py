# ===== Gera o arquivo de produtos para o app funcionar SEM INTERNET =====

import json
from datetime import date
from pathlib import Path

import banco
from corredores import CORREDORES, como_chegar
from produtos_teste import APELIDOS, PALAVRAS_IGNORADAS

# Rode sempre que mudar um produto ou preço no banco: python gerar_dados_offline.py
DESTINO = Path(__file__).parent.parent / "frontend" / "dados" / "produtos_offline.json"


def gerar():
    produtos = [banco.montar_produto(linha) for linha in banco.consultar("SELECT * FROM vw_produtos")]

    caminhos = {}
    for de in [0, *CORREDORES]:
        caminhos[de] = {para: como_chegar(de, para) for para in CORREDORES}

    dados = {
        "gerado_em": date.today().isoformat(),
        "produtos": produtos,
        "caminhos": caminhos,
        "palavras_ignoradas": sorted(PALAVRAS_IGNORADAS),
        "apelidos": APELIDOS,
    }
    DESTINO.parent.mkdir(exist_ok=True)
    DESTINO.write_text(json.dumps(dados, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Pronto: {len(produtos)} produtos salvos em {DESTINO}")


if __name__ == "__main__":
    gerar()
