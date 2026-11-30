# CLAUDE.md

As instruções do projeto vivem em `AGENTS.md` (fonte única, compartilhada com
outros agentes). O que está abaixo é só o que é específico do Claude Code.

@AGENTS.md

## Skills do projeto

- `/editor` — sobe o editor local de notas, textos e LinkedIn (`make editor`,
  `http://localhost:8100`) em segundo plano e confirma que respondeu. Use-a
  sempre que o pedido for abrir, subir ou iniciar o editor, ou escrever uma
  nota pelo navegador. Definida em `.claude/skills/editor/SKILL.md`.
- `/study-notes` — transforma a aba do Chrome que o dono está estudando (lição,
  módulo, curso ou artigo) em notas em `content/notas/`, decidindo tema,
  hierarquia e ordem, de forma incremental a cada avanço no curso. Usa a
  extensão Claude in Chrome. Os links da página vão para uma seção ou nota de
  referências, cada um com TL;DR escrito em segundo plano pelo agente
  `tldr-writer` (`.claude/agents/tldr-writer.md`); imagens com conteúdo são
  recriadas como SVG próprio, nunca copiadas. Definida em
  `.claude/skills/study-notes/SKILL.md`; o script `scripts/arvore.mjs` dela
  lista e valida a árvore de notas.
- Nomes de skills são em inglês; o conteúdo delas segue em pt-BR como o resto.

## Notas de PR

Cada branch de código ganha um arquivo em `.claude/pr-notes/<branch>.md` com as
seções **Contexto**, **Decisões** (cada uma com as alternativas descartadas e o
porquê), **Validado manualmente**, **Fora de escopo** e **Problemas
encontrados**. Leia as notas existentes antes de mexer numa área: elas guardam
as lições que o código não conta. Atualize a nota da branch ao longo do
trabalho, não só no fim.

## Como trabalhar aqui

- Antes de propor uma biblioteca nova, procure o que o Gatsby já traz em
  `node_modules` (foi assim que a prévia do editor ganhou Markdown e Prism).
- Mudança de layout ou de conteúdo: valide com `make build` e uma captura em
  Chrome headless antes de dizer que está pronta. Descreva no resumo o que foi
  verificado e o que não foi.
- Conteúdo de teste criado em `content/` precisa sair antes do fim da tarefa.
- Perguntas de produto (mudar texto do site, ligar seção, publicar) são do dono.
  Marque com `[CONFIRMAR: …]` em vez de decidir.
