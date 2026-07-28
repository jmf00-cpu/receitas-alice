# Receitas da Avó Alice — site + app

Uma pasta, cinco ficheiros, zero custos. Funciona como site normal no computador
e instala-se como app no telemóvel (Android e iPhone).

```
site/
├── index.html      ← a aplicação toda (interface + lógica)
├── receitas.json   ← as receitas. É AQUI que mexes no dia-a-dia.
├── sw.js           ← service worker: offline + atualização automática
├── manifest.json   ← identidade da app (nome, cores, ícone)
├── capa.jpg        ← capa mostrada ao abrir
└── icons/          ← ícones da app em vários tamanhos
```

---

## 1. Publicar no GitHub Pages

Primeira vez, ~10 minutos:

1. Cria conta em [github.com](https://github.com) (gratuita).
2. **New repository** → nome `receitas-alice` → **Public** → *Create*.
3. Na página do repositório: **Add file → Upload files**. Arrasta **o conteúdo
   da pasta `site/`** (não a pasta em si — os ficheiros e a pasta `icons`).
4. **Commit changes**.
5. **Settings → Pages** → em *Source* escolhe `Deploy from a branch`,
   branch `main`, pasta `/ (root)` → **Save**.
6. Passados 1-2 minutos o endereço aparece no topo dessa página:
   `https://<o-teu-utilizador>.github.io/receitas-alice/`

Esse é o link para mandar à família. HTTPS incluído — é obrigatório para a
app instalar.

> **Nota:** repositório público significa que o *código* é visível, mas o link
> não é indexado pelo Google sem alguém lhe pegar. Se preferires código privado,
> o Netlify faz o mesmo com repositórios privados.

---

## 2. Instalar no telemóvel

**Android (Chrome)** — abre o link, aparece sozinho um aviso *"Instalar"*.
Se não aparecer: menu ⋮ → *Adicionar ao ecrã principal*.

**iPhone (Safari — tem de ser o Safari)** — abre o link, toca em
**Partilhar ↑** → **Adicionar ao Ecrã Principal**.
A app avisa e mostra estas instruções sozinha em iPhones.

Depois disso fica um ícone no ecrã, abre em ecrã inteiro sem barra do browser,
e funciona sem internet.

---

## 3. Adicionar ou alterar receitas

Editas só o `receitas.json`. Cada receita completa tem esta forma:

```json
{
  "id": "arroz-de-tomate",
  "nome": "Arroz de tomate",
  "categoria": "acompanhamentos",
  "estado": "pronta",
  "tempo": "25 min",
  "porcoes": "4",
  "ingredientes": [
    { "qtd": "300 g", "nome": "arroz carolino" },
    { "qtd": "q.b.",  "nome": "azeite" }
  ],
  "passos": [
    "Primeiro passo.",
    "Segundo passo."
  ],
  "nota": "O truque é não mexer no fim."
}
```

Regras:

| Campo | Notas |
|---|---|
| `id` | Minúsculas, sem acentos, com hífens. Tem de ser único. |
| `categoria` | Um dos: `entradas-sopas`, `acompanhamentos`, `peixe`, `carne`, `sobremesas` |
| `estado` | `"pronta"` mostra a receita · `"por-transcrever"` mostra-a a cinzento |
| `tempo`, `porcoes`, `nota` | Opcionais. Se não existirem, não aparecem. |

Depois de editar: **upload do `receitas.json` para o GitHub** (Add file →
Upload files → substitui o ficheiro → Commit).

Sobe também o `versao` no topo do ficheiro sempre que mexeres — serve de registo.

---

## 4. Como funciona a atualização automática

Isto é a parte interessante, e é reutilizável noutros projetos.

O `sw.js` usa duas estratégias diferentes conforme o ficheiro:

- **Rede primeiro** para `receitas.json` e páginas HTML — o telemóvel vai
  sempre tentar buscar a versão fresca. Só usa a cópia guardada se não houver
  internet.
- **Cache primeiro** para ícones, capa e fontes — carregam instantaneamente e
  atualizam-se em segundo plano.

O resultado prático: **editas o `receitas.json` no GitHub e, da próxima vez que
alguém abrir a app, vê as receitas novas.** Não é preciso reinstalar nada, nem
ir à App Store, nem avisar ninguém.

A app procura versões novas em três momentos: ao abrir, sempre que voltas a ela
depois de a deixares em segundo plano, e de hora a hora enquanto está aberta.
Quando o próprio `index.html` ou `sw.js` mudam, aparece em baixo um aviso
*"Há receitas novas — Atualizar"* e o utilizador decide quando recarregar.

> **Se mexeres no `index.html` ou no `sw.js`**, sobe o número em
> `const VERSAO = "alice-v1"` (para `alice-v2`, etc.) no `sw.js`. Isso limpa as
> caches antigas em todos os telemóveis. Para mudanças só no `receitas.json`
> não é preciso — essas propagam-se sozinhas.

---

## 5. Testar no teu computador

Não basta abrir o `index.html` com duplo clique — service workers exigem um
servidor. Na pasta `site/`:

```bash
python -m http.server 8000
```

Depois abre `http://localhost:8000`. Em `localhost` os service workers
funcionam mesmo sem HTTPS.

---

## Ideias para mais tarde

- **Fotos das receitas** — acrescentar um campo `"foto": "fotos/nome.jpg"`
- **Modo "a cozinhar"** — ecrã sempre ligado enquanto a receita está aberta
- **Partilhar receita** — botão que usa o menu nativo de partilha do telemóvel
- **Favoritos da família** — guardados no telemóvel de cada um
- **Ligação ao livro impresso** — botão para descarregar o PDF A5 da receita
