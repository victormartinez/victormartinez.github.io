---
name: editor
description: Sobe o editor local de conteúdo do site (notas de estudo, textos do blog e posts do LinkedIn) com `make editor` em http://localhost:8100 e confirma que está respondendo. Use quando o usuário pedir para abrir, subir, iniciar ou reiniciar o editor, ou quiser escrever uma nota, texto ou post pelo navegador.
argument-hint: "[PORTA=8101] [sem-abrir]"
allowed-tools: Bash(make editor*), Bash(curl *), Bash(lsof *), Bash(open *), Bash(kill *), Bash(sleep *)
---

# Subir o editor

O editor é um servidor Node pequeno (`scripts/editor-notas/servidor.mjs`) que
grava direto em `content/notas/`, `content/blog/` e `content/linkedin/`. O
`make editor` já resolve o Node do `.nvmrc` pelo nvm; não chame `node` direto.
Salvar no editor **não publica** nada.

Argumentos recebidos: `$ARGUMENTS`

- `PORTA=<n>` troca a porta (padrão 8100).
- `sem-abrir` não abre o navegador (`NAO_ABRIR=1`), útil quando o usuário já
  tem a aba aberta ou está em teste.

## Passos

1. **Veja se já está no ar** na porta escolhida:

   ```bash
   curl -s -o /dev/null -w '%{http_code}' http://localhost:8100/
   ```

   Se responder `200`, não suba outro: o `make editor` falharia com
   `EADDRINUSE`. Abra a aba com `open http://localhost:8100/` (a menos que
   tenha vindo `sem-abrir`) e vá para o passo 4.

2. **Suba em segundo plano** (Bash com `run_in_background: true`), a partir da
   raiz do repositório:

   ```bash
   make editor                       # padrão
   make editor PORTA=8101            # outra porta
   NAO_ABRIR=1 make editor           # sem abrir o navegador
   ```

   O processo fica vivo até ser encerrado. Não espere ele terminar.

3. **Confirme que respondeu**: repita o `curl` do passo 1 a cada segundo, por
   até 15 segundos, até receber `200`. Se não responder, leia a saída do
   processo em segundo plano. Causas comuns:
   - `EADDRINUSE`: outro editor já está nessa porta. Volte ao passo 1 ou use
     `PORTA=8101`.
   - `nvm não encontrado` / Node ausente: rode `make deps` ou peça ao usuário
     para instalar o Node do `.nvmrc`.
   - `prévia desligada`: falta um pacote transitivo em `node_modules`. O editor
     funciona sem prévia; `make deps` resolve.

4. **Responda em poucas linhas**: o endereço, que o salvamento é automático e
   grava em disco, que publicar continua sendo `make publicar MSG="..."` (só o
   dono roda), e que `make dev` em outro terminal faz o link "Ver no site"
   abrir a página de verdade. Se o editor já estava rodando, diga isso.

## Para encerrar

Mate o processo em segundo plano que você iniciou (ou, se foi iniciado fora da
sessão, `lsof -nP -iTCP:8100 -sTCP:LISTEN` mostra o PID). Nunca encerre um
editor que o usuário esteja usando sem perguntar: há autosave, mas uma
gravação em andamento pode se perder.
