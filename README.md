<p align="center">
  <a href="https://gabrielaraujo-eng.github.io/manutencao-industrial-banco-360/">
    <img src="assets/menu-cover.png" alt="Captura do menu inicial do Grupo Vingadores, com as opções Começar e Outros" width="100%" />
  </a>
</p>

# Manutenção Industrial · Banco de Dados · SENAI

## Sobre o projeto

Desenvolvida pelo Grupo Vingadores do SENAI, esta apresentação mostra como conceitos de bancos de dados podem ser aplicados à manutenção industrial. O conteúdo percorre fundamentos, modelagem relacional, dicionário de dados e exemplos SQL, reunidos em uma apresentação de 30 slides, com abertura redesenhada, 4 slides complementares de DDL, 1 exemplo aplicado de INSERT e 1 síntese de EXPLAIN.

- **Acessar a apresentação:** [gabrielaraujo-eng.github.io/manutencao-industrial-banco-360](https://gabrielaraujo-eng.github.io/manutencao-industrial-banco-360/)
- **Conteúdo:** fundamentos de banco de dados, modelagem relacional, dicionário de dados e exemplos SQL aplicados à manutenção industrial.
- **Formato:** visualizador responsivo com navegação por teclado, botões, lista de slides, tela cheia e gesto de deslizar no celular.
- **Tecnologias:** HTML, CSS e JavaScript; os slides são exibidos como imagens PNG renderizadas do PDF original.

## Acesso pelo celular

Escaneie o QR Code para abrir a apresentação:

<p align="center">
  <a href="https://gabrielaraujo-eng.github.io/manutencao-industrial-banco-360/">
    <img src="assets/presentation-qr.svg" alt="QR Code para acessar a apresentação do Grupo Vingadores" width="220" />
  </a>
</p>

## Navegação

- Setas ← →, Page Up / Page Down, Espaço, Home e End para navegar.
- `O` abre a lista de slides; `Esc` fecha.
- `F` alterna tela cheia.
- Botões na barra inferior e gesto de deslizar no celular também funcionam.

## Menu “Outros” e quiz de revisão

No menu inicial, **Começar** abre os 30 slides. A opção **Outros** reúne o vídeo do Grupo Vingadores, o quiz de revisão e o jogo original **Turno em Alerta**, mantidos juntos neste repositório.

O quiz tem seis perguntas, mostra feedback após cada resposta e apresenta a pontuação ao final. O painel foi ampliado para ocupar mais espaço em telas grandes e celulares. **Ele não fecha sozinho:** depois do resultado, continua aberto até a pessoa escolher **Refazer quiz** ou **Voltar para Outros**. A abertura foi redesenhada para contextualizar o caso da prensa hidráulica; o bloco de DDL recebeu quatro páginas complementares.

### Jogo “Turno em Alerta”
A versão ativa é a **2.2**, implementada em HTML Canvas e JavaScript puro, sem servidor, login, banco de dados online, bibliotecas externas ou dependência de outro repositório. A abertura começa com o operador junto à prensa 04: a OS-048 registra três serviços, mas o turno confirma apenas uma lubrificação, então o sistema bloqueia a máquina por inconsistência no banco de dados. O operador deve investigar a ordem, o relato, o livro e a placa da máquina, corrigir os registros com segurança e só liberar a prensa após inspeção. A fábrica é vista de cima, com setores conectados — escritório, linha de produção, arquivo de manutenção e sala de dados — e movimento livre em quatro direções. O jogo inclui quatro análises sobre relação 1:N, 1FN, `JOIN` e transações com `SAVEPOINT`/`ROLLBACK`; as alternativas são embaralhadas e é possível começar de novo. Use as setas ou W/A/S/D para andar, **E** para interagir e **Esc** para fechar uma caixa de diálogo. As versões 1.0, 2.0 e 2.1 estão preservadas em `versoes-antigas/`; o código ativo segue estático e compatível com GitHub Pages. A identificação de versão permanece apenas na documentação, não na interface do jogo.

## GitHub Pages

O GitHub Pages publica automaticamente a raiz da branch `main` a cada push. O estado e o endereço estão em **Settings → Pages**.

URL pública esperada: <https://gabrielaraujo-eng.github.io/manutencao-industrial-banco-360/>

## SEO e compartilhamento

- HTML semântico em português e metadados disponíveis no documento inicial.
- Título, descrição, keywords, canonical, robots, Open Graph, Twitter Card e JSON-LD (`LearningResource`).
- A página inicial oferece “Começar” para abrir os 30 slides e “Outros” para acessar vídeo, quiz e jogo, todos estáticos no GitHub Pages. Os slides continuam intactos.
- A captura do menu inicial (`assets/menu-cover.png`) é usada como imagem de compartilhamento; os slides são rotulados e navegáveis sem alterar seu conteúdo visual.
- `sitemap.xml` e `robots.txt` com URLs absolutas alinhadas ao domínio Pages.
- Favicon circular com dado e letra G, tema do navegador e página `404.html` com `noindex`.

Se o repositório, o usuário ou o domínio forem alterados, atualize o canonical e as URLs de Open Graph em `index.html`, `robots.txt`, `sitemap.xml` e neste README.

## Estrutura

```text
index.html                    menu, opções em “Outros”, vídeo, quiz, jogo e metadados SEO
styles.css                    identidade visual, menu responsivo, quiz, jogo e slides
script.js                     navegação da apresentação, vídeo, quiz e integração dos painéis
factory-game.js               lógica independente do jogo em Canvas, diálogos e desafios
versoes-antigas/README.md            índice das versões arquivadas do jogo
versoes-antigas/1.0/               código, interface, estilos e nota da versão 1.0 (origem: commit bbb0788)
versoes-antigas/2.0/               arquivos de aplicação e nota da versão 2.0 (origem: commit 55f89dd)
versoes-antigas/2.1/               arquivos de aplicação e nota da versão 2.1 (origem: commit e36bc2c)
assets/slides/slide-01.png … slide-24.png
                               páginas originais renderizadas a partir do PDF
assets/slides/ddl-*.png
                               quatro páginas complementares do DDL
assets/group-jojo.mp4          vídeo curto em paisagem para o painel do grupo
assets/banner-industrial.jpg  arte auxiliar criada para a identidade do site
assets/menu-cover.png         captura do menu inicial para README e compartilhamento
assets/presentation-qr.svg    QR Code para abrir a apresentação
favicon-circle-256.png        favicon circular com dado e letra G
site.webmanifest              tema e nome curto
404.html                      fallback para endereços inexistentes
robots.txt · sitemap.xml      descoberta e rastreamento
```

A interface do site e seus controles ficam fora da área dos slides. A abertura foi redesenhada com uma capa industrial, um caso real de ordem urgente e um diagnóstico visual. As demais páginas preservam o conteúdo técnico, com quatro páginas complementares de DDL, uma página de INSERT aplicado e outra de EXPLAIN.


## Vídeo do grupo

[▶ Assistir ao vídeo do Grupo Vingadores](https://gabrielaraujo-eng.github.io/manutencao-industrial-banco-360/assets/group-jojo.mp4)

## Créditos

- Gabriel Lúcio de Araujo
