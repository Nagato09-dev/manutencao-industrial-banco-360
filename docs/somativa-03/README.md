# Somativa 03 — Banco de Dados 360°

Esta pasta reúne, no mesmo repositório da apresentação, os materiais usados como referência para a Somativa 03 do curso SENAI:

- `referencias/manutencao_completos.sql`: script completo do banco de manutenção industrial, com DDL, DML, DQL, TCL, índices e `EXPLAIN`;
- `referencias/CENARIOS_BANCO_DE_DADOS.docx`: documento de cenários e requisitos da atividade;
- `referencias/roteiro-professor.pdf`: roteiro de referência usado para conferir a cobertura da apresentação.

## Alteração realizada na apresentação

A apresentação original tinha 24 páginas rasterizadas. Foram preservadas as páginas originais e acrescentados quatro slides didáticos logo após a introdução do DDL:

1. **Técnico** — cadastro do profissional, `PRIMARY KEY` e `UNIQUE` no e-mail;
2. **Serviço** — catálogo de serviços, tipos de dados e separação da execução;
3. **Manutenção-serviço** — tabela associativa, duas `FOREIGN KEY` e chave primária composta;
4. **Ordem de criação** — dependências entre as seis tabelas e sequência segura de criação.

A apresentação passou a ter **28 slides**, mantendo o fluxo:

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

Os 24 slides de origem ficam em `assets/slides/slide-01.png` até `slide-24.png`. Os complementos de DDL ficam na mesma pasta com os nomes `ddl-*.png` e são inseridos na navegação entre os slides 11 e 12 originais.

Os próximos aprimoramentos de evidência do DML e de validação real dos resultados do `EXPLAIN` ficam fora deste primeiro ajuste, conforme o plano da atividade.
