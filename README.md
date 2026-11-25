# Manutenção Industrial · Banco de Dados · SENAI

Visualizador web interativo da apresentação do SENAI sobre banco de dados para manutenção industrial. O conteúdo dos 21 slides é exibido a partir das próprias páginas originais do PDF, renderizadas em PNG 1920×1080; textos, números, diagramas, cores e composição não foram redesenhados nem reescritos.

## Navegação

- Setas ← →, Page Up / Page Down, Espaço, Home e End para navegar.
- `O` abre a lista de slides; `Esc` fecha.
- `F` alterna tela cheia.
- Botões na barra inferior e gesto de deslizar no celular também funcionam.

## Executar localmente

Abra `index.html` em um navegador ou inicie um servidor estático no diretório:

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000`.

## GitHub Pages

O GitHub Pages publica automaticamente a raiz da branch `main` a cada push. O estado e o endereço estão em **Settings → Pages**.

URL pública esperada: <https://gabrielaraujo-eng.github.io/manutencao-industrial-banco-360/>

## SEO e compartilhamento

- HTML semântico em português e metadados disponíveis no documento inicial.
- Título, descrição, keywords, canonical, robots, Open Graph, Twitter Card e JSON-LD (`LearningResource`).
- A página inicial oferece “Começar” para abrir os 21 slides e “Vídeo” para reproduzir a pose do grupo; “Grupo Vingadores” e os personagens associados aparecem abaixo do clipe. Os slides continuam intactos.
- A capa original (slide 1) é usada como imagem de compartilhamento; os slides são rotulados e navegáveis sem alterar seu conteúdo visual.
- `sitemap.xml` e `robots.txt` com URLs absolutas alinhadas ao domínio Pages.
- Favicon circular com dado e letra G, tema do navegador e página `404.html` com `noindex`.

Se o repositório, o usuário ou o domínio forem alterados, atualize o canonical e as URLs de Open Graph em `index.html`, `robots.txt`, `sitemap.xml` e neste README.

## Estrutura

```text
index.html                    menu de entrada, vídeo do grupo, viewer e metadados SEO
styles.css                    identidade visual, menu responsivo e ajuste sem crop dos PNGs
script.js                     controles do menu e navegação da apresentação
assets/slides/slide-01.png … slide-21.png
                               páginas originais renderizadas a partir do PDF
assets/group-jojo.mp4          vídeo curto em paisagem para o painel do grupo
assets/banner-industrial.jpg  arte auxiliar criada para a identidade do site
favicon-circle-256.png        favicon circular com dado e letra G
site.webmanifest              tema e nome curto
404.html                      fallback para endereços inexistentes
robots.txt · sitemap.xml      descoberta e rastreamento
```

A interface do site e seus controles ficam fora da área original dos slides. A imagem de cada página é encaixada por inteiro, sem corte, com proporção preservada.


## Vídeo do grupo

[▶ Assistir ao vídeo do Grupo Vingadores](https://gabrielaraujo-eng.github.io/manutencao-industrial-banco-360/assets/group-jojo.mp4)
