# Receitas da Avó Alice — instruções para o Claude

Livro de receitas da Avó Alice (87 anos), feito pelo neto João para a família.
É um projeto com valor sentimental: as receitas são dela e têm de ficar como ela
as escreveu.

Duas saídas, uma só fonte de dados (`receitas.json`):

1. **Site / app** — este repositório, publicado no GitHub Pages em
   https://jmf00-cpu.github.io/receitas-alice/ . Cada push para `main` fica
   online para toda a família em 1–2 minutos. **Tratar cada push como uma
   publicação.**
2. **Livro impresso A5** — PDF para a gráfica, gerado a partir do mesmo
   `receitas.json` (ver secção "Livro A5").

Falar com o João em português de Portugal, de forma direta.

---

## Regra n.º 1 — fidelidade total

- Transcrever **exatamente** o que está escrito. Não corrigir quantidades, não
  acrescentar passos, não reordenar, não "melhorar", não modernizar a linguagem.
- Manter as palavras e expressões dela ("q.b.", "muito pouco", marcas, lojas,
  "à moda da Avó Catarina", etc.).
- **Nunca adivinhar.** Se uma palavra, número ou unidade não se lê com
  certeza, marcar como dúvida e perguntar ao João.
- Não corrigir nada que pareça um erro sem perguntar primeiro.
- `tempo` e `porcoes` só se estiverem escritos na receita ou se o João os
  disser. Nunca estimar.

---

## Fluxo para cada receita

1. O João põe a(s) foto(s) em `fotos/`. Se a receita ocupar várias fotos, ler
   todas antes de começar.
2. Transcrever e **mostrar ao João em texto**, antes de mexer em qualquer
   ficheiro:
   - ingredientes (quantidade + nome) e passos numerados, como na foto;
   - dúvidas marcadas assim: `200 g [?]` ou `[? palavra ilegível ?]`;
   - no fim, uma lista curta das dúvidas, cada uma com a pergunta concreta.
3. **Esperar a confirmação do João.** Não editar o `receitas.json` antes disso.
4. Atualizar a entrada que já existe no `receitas.json`:
   - preencher `ingredientes`, `passos` e, se existirem, `tempo`, `porcoes`, `nota`;
   - mudar `estado` de `"por-transcrever"` para `"pronta"`;
   - manter o `id`, o `nome` e a `categoria` atuais, salvo indicação do João;
   - atualizar `versao` no topo do ficheiro para a data de hoje (`AAAA-MM-DD`).
5. **Nenhuma marca de dúvida (`[?]`) pode ir para o `receitas.json`.** Se uma
   dúvida ficar sem resposta, a receita não é publicada; perguntar ao João o que
   fazer.
6. Validar o JSON: `python -m json.tool receitas.json > NUL` (Windows) ou
   `> /dev/null`.
7. Fazer commit com a mensagem `Receita: <nome da receita>`.
   **Push só quando o João pedir.**

Para várias receitas seguidas: uma de cada vez, validar, passar à seguinte.

---

## Formato do `receitas.json`

```json
{
  "id": "batatas-fritas",
  "nome": "Batatas fritas",
  "categoria": "acompanhamentos",
  "estado": "pronta",
  "tempo": "~25 min",
  "porcoes": "4",
  "ingredientes": [
    { "qtd": "q.b.", "nome": "batata própria para fritar" },
    { "qtd": "muito pouco", "nome": "sal" }
  ],
  "passos": [
    "Descascar as batatas e lavar.",
    "Cortar às rodelas não muito finas."
  ],
  "nota": ""
}
```

| Campo | Regra |
|---|---|
| `id` | Minúsculas, sem acentos, com hífens. Único. Não mudar os que já existem. |
| `categoria` | `entradas-sopas`, `acompanhamentos`, `peixe`, `carne`, `sobremesas` |
| `estado` | `"pronta"` mostra a receita · `"por-transcrever"` aparece a cinzento |
| `qtd` | Como está escrito. Sem quantidade → `"q.b."` só se ela escreveu q.b.; senão `""` |
| `tempo`, `porcoes`, `nota` | Opcionais. Só se estiverem na receita. |

Receita nova (que ainda não está na lista): perguntar ao João a categoria e
acrescentar no fim da categoria certa.

---

## Ficheiros do site — não mexer sem o João pedir

- `index.html` (interface e lógica), `sw.js` (offline e atualizações),
  `manifest.json`, ícones e `capa.jpg`.
- Se `index.html` ou `sw.js` mudarem, subir `const VERSAO` no `sw.js`
  (`alice-v4` → `alice-v5`). Alterações só no `receitas.json` não precisam.
- Testar no computador: `python -m http.server 8000` e abrir
  http://localhost:8000 (abrir o `index.html` com duplo clique não funciona).

---

## O repositório é público

Tudo o que vai para o GitHub fica visível. **Não fazer commit de `fotos/` nem
de PDFs** (estão no `.gitignore`). As fotos originais ficam só no computador do
João.

---

## Livro A5 (impressão)

- O template A5 (`receita.html`, com fontes embebidas em base64) e o
  `INSTRUCOES.md` antigo vêm da pasta `livro-receitas/` usada no Claude Cowork.
  Quando o João os copiar para `livro/` deste repositório, seguir o design desse
  template sem o alterar: papel creme, vermelho-tijolo, títulos em Fraunces
  itálico, fita aos quadrados no topo, "Nota da Avó" em Caveat.
- Página A5: 148 × 210 mm. Ingredientes à esquerda, preparação numerada à
  direita.
- **Os dados vêm do `receitas.json`** (só receitas `"pronta"`), para o livro e o
  site dizerem sempre o mesmo. Não transcrever duas vezes.
- Gerar PDF com Playwright + Chromium headless:
  `goto(..., wait_until="networkidle")`, depois `await document.fonts.ready`,
  depois `pdf(width="148mm", height="210mm", print_background=True)`.
- Juntar tudo num só PDF (capa + índice + receitas por categoria) com `pypdf`.
  Saída em `livro/output/` (não vai para o GitHub).
- Instalar no Windows, uma vez:
  `pip install playwright pypdf` e `python -m playwright install chromium`.
- Receitas que não cabem numa página: perguntar ao João se passam para uma
  segunda página ou se reduzem ligeiramente, e aplicar sempre a mesma regra.
