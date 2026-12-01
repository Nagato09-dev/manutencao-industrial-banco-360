# Somativa 03 — Banco de Dados 360°

Esta pasta reúne, no mesmo repositório da apresentação, os materiais usados como referência para a Somativa 03 do curso SENAI:

- `referencias/manutencao_completos.sql`: script completo do banco de manutenção industrial, com DDL, DML, DQL, TCL, índices e `EXPLAIN`;
- `referencias/CENARIOS_BANCO_DE_DADOS.docx`: documento de cenários e requisitos da atividade;
- `referencias/roteiro-professor.pdf`: roteiro de referência usado para conferir a cobertura da apresentação.

## Alteração realizada na apresentação

A apresentação tem 30 slides rasterizados. A capa e os dois slides seguintes foram redesenhados para contar o caso da prensa hidráulica; os demais conteúdos técnicos foram preservados e receberam quatro slides didáticos logo após a introdução do DDL:

1. **Técnico** — cadastro do profissional, `PRIMARY KEY` e `UNIQUE` no e-mail;
2. **Serviço** — catálogo de serviços, tipos de dados e separação da execução;
3. **Manutenção-serviço** — tabela associativa, duas `FOREIGN KEY` e chave primária composta;
4. **Ordem de criação** — dependências entre as seis tabelas e sequência segura de criação.
5. **DML com INSERT** — cadastro aplicado de uma máquina e registro resultante.
6. **EXPLAIN** — leitura orientada da consulta, do índice e do plano antes/depois.

A apresentação passou a ter **30 slides**, mantendo o fluxo:

`Dicionário de Dados → DDL completo → DML → DQL → TCL → Normalização → Índices → Conclusão`

## Modelo físico coberto

| Tabela | Papel no cenário | Dependências |
|---|---|---|
| `ordem` | registra o problema e o status da solicitação | — |
| `maquina` | identifica o equipamento industrial | — |
| `tecnico` | identifica o profissional responsável | — |
| `servico` | mantém o catálogo de serviços disponíveis | — |
| `manutencao` | registra a execução realizada | `ordem`, `tecnico`, `maquina` |
| `manutencao_servico` | relaciona serviços aplicados e quantidades | `manutencao`, `servico` |

## Localização dos slides

Os slides de origem ficam em `assets/slides/slide-01.png` até `slide-24.png`; os três primeiros foram redesenhados para reforçar a narrativa de abertura. Os complementos de DDL ficam na mesma pasta com os nomes `ddl-*.png` e são inseridos na navegação entre os slides 11 e 12 originais.

A seção de `EXPLAIN` recebeu uma síntese orientada. Os resultados numéricos continuam tratados como esperados até serem confirmados no MySQL; `UPDATE` e `DELETE` permanecem no slide original.
