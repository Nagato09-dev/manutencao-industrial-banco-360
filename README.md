# Manutenção Industrial · Banco de Dados 360°

Apresentação web interativa baseada no projeto acadêmico de modelagem de dados para manutenção industrial (SENAI). O deck reúne 21 slides com diagnóstico do modelo legado, MER/DER, dicionário das seis tabelas, consultas DQL, transações TCL, normalização até a 3FN, índices e conclusão.

## Navegação

- Setas ← →, Page Up / Page Down, Espaço, Home e End para navegar.
- `O` abre a visão geral; `Esc` fecha.
- `F` alterna tela cheia.
- Botões na barra inferior e gesto de deslizar no celular também funcionam.

## Executar localmente

Abra `index.html` em um navegador ou inicie um servidor estático no diretório:

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000`.

## GitHub Pages

O workflow em `.github/workflows/deploy.yml` publica automaticamente a raiz do repositório no GitHub Pages a cada envio para `main`. A primeira execução configura o Pages como GitHub Actions; confira o andamento em **Actions** e a URL em **Settings → Pages**.

URL pública esperada: <https://gabrielaraujo-eng.github.io/manutencao-industrial-banco-360/>

## SEO e compartilhamento

- HTML semântico em português, conteúdo renderizado no HTML inicial e metadados no documento inicial.
- Título, descrição, keywords, canonical, robots, Open Graph, Twitter Card e JSON-LD (`LearningResource`).
- `sitemap.xml` e `robots.txt` com URLs absolutas alinhadas ao domínio Pages.
- Favicon vetorial, ícone/tema do navegador e página `404.html` com `noindex`.
- Banner social usado nos metadados de Open Graph e Twitter.

Se o repositório, o usuário ou o domínio forem alterados, atualize o canonical e as URLs de Open Graph em `index.html`, `robots.txt`, `sitemap.xml` e neste README.

## Estrutura

```text
index.html                 conteúdo e metadados SEO dos 21 slides
styles.css                 identidade visual responsiva e acessível
script.js                  controles e navegação da apresentação
assets/banner-industrial.png  arte original de capa/social
favicon.svg                favicon vetorial
site.webmanifest           tema e nome curto
404.html                   fallback para endereços inexistentes
robots.txt · sitemap.xml   descoberta e rastreamento
.github/workflows/         publicação automática no GitHub Pages
```

Conteúdo adaptado do PDF fornecido pelo usuário. Exemplos e valores SQL são dados ilustrativos transcritos do material.
