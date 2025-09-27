# SPA — Analista de Carteira (HTML/CSS/JS)


Interface web que consome a **API Analista de Carteira** (Flask + SQLite + Swagger) para:
- Cadastrar **ativos** e editar/excluir.
- Lançar e listar **dividendos** (com remoção).
- Rodar **análise** (Dividend Yield 12m) e comparar com **taxa de renda fixa**.
- Exibir tudo em **cards** com UI simples.


## 🧰 Requisitos
- Navegador moderno (Chrome/Firefox/Edge).
- API rodando (por padrão em `http://localhost:5000`).


## ▶️ Como rodar
1. Abra esta pasta `front/` no VS Code.
2. Use a extensão **Live Server** (clique com botão direito no `index.html` → *Open with Live Server*).
- Alternativa: abra o `index.html` diretamente no navegador (funciona também).
3. Confirme o link **📘 Swagger** no topo apontando para `http://localhost:5000/apidocs`.
4. Se precisar, clique **Configurar API** e defina a URL da API (ex.: `http://localhost:5000`).


## ✨ Funcionalidades
- **Cadastrar Ativo** (`POST /ativos`) com *ticker* e *preço base*.
- **Carteira** (`GET /carteira`) em grade de cards.
- **Buscar Ativo por ID** (`GET /ativos/{id}`) com card de detalhe.
- **Editar/Excluir Ativo** (`PUT`/`DELETE /ativos/{id}`) por botões no card.
- **Lançar Dividendo** (`POST /dividendos`) e **Listar/Remover** (`GET`/`DELETE`).
- **Análise** (`GET /analise?taxa_rf_anual=`) com recomendação *Manter* ou *Avaliar venda*.


## 🔗 Rotas utilizadas
- `POST /ativos`, `GET /carteira`, `GET /ativos/{id}`, `PUT /ativos/{id}`, `DELETE /ativos/{id}`
- `POST /dividendos`, `GET /dividendos?ativo_id=`, `DELETE /dividendos/{id}`
- `GET /analise?taxa_rf_anual=`
- Link para docs: `/apidocs`


## 🧪 Teste rápido
1) Cadastre **TAEE11** (38.5), **ITSA4** (10), **PETR4** (39).
2) Lance dividendos com datas no último ano (ex.: `2025-03-10`).
3) Liste dividendos e remova um.
4) Clique **Recalcular** na análise (taxa 10).
5) Edite o preço base de um ativo e rode a análise novamente.


## 🛠️ Dúvidas comuns
- **Front não conecta**: use **Configurar API** e confirme `http://localhost:5000`.
- **CORS**: já habilitado na API.
- **DY zerado**: verifique datas (últimos 365 dias) e preço base > 0.


## 📄 Licença
Uso acadêmico/educacional.