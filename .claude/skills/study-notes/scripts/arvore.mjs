#!/usr/bin/env node
/**
 * Apoio da skill /study-notes.
 *
 *   arvore.mjs            lista a árvore de content/notas/ com título, ordem,
 *                         maturidade, data, descrição, TL;DR pendentes e as
 *                         URLs citadas no corpo — é o que a skill lê antes de
 *                         decidir onde a nota nova entra e se a fonte já foi
 *                         anotada.
 *   arvore.mjs --check [slug ...]
 *                         valida a árvore inteira contra o que tira nota do ar
 *                         (sem title, órfã, `ordem` repetida entre irmãs,
 *                         imagem referenciada que não existe, sem alt ou SVG sem
 *                         <title>/viewBox) e sai com 1 se achar. Para os slugs passados — as notas que a
 *                         skill acabou de escrever — avisa também o que só piora
 *                         a página: sem description, corpo sem seção "## ".
 *
 * Rodar pela raiz do repositório com o Node do .nvmrc:
 *   ./scripts/com-node.sh node .claude/skills/study-notes/scripts/arvore.mjs
 */
import { readdir, readFile } from "node:fs/promises"
import { join, relative } from "node:path"
import { BASE, RAIZ, interpretar } from "../../../../scripts/lib/notas.mjs"

const checar = process.argv.includes("--check")
const escolhidos = new Set(
  process.argv
    .slice(2)
    .filter(a => a !== "--check")
    .map(a => a.replace(/\/+$/, "")),
)

const notas = []
async function varrer(pasta, segmentos) {
  let entradas
  try {
    entradas = await readdir(pasta, { withFileTypes: true })
  } catch {
    return
  }
  const temIndex = entradas.some(e => e.isFile() && e.name === "index.md")
  if (segmentos.length) {
    if (temIndex) {
      const texto = await readFile(join(pasta, "index.md"), "utf8")
      const { campos, corpo } = interpretar(texto)
      notas.push({
        slug: segmentos.join("/"),
        pasta,
        campos,
        urls: [...new Set(corpo.match(/https?:\/\/[^\s)\]>"']+/g) ?? [])],
        // A marca que a nota de materiais usa para link ainda sem resumo.
        pendentes: (corpo.match(/Ainda sem TL;DR/g) ?? []).length,
        imagens: [...corpo.matchAll(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/g)].map(
          m => ({
            alt: m[1].trim(),
            caminho: m[2],
          }),
        ),
        secoes: (corpo.match(/^## .+$/gm) ?? []).length,
        tamanho: corpo.trim().length,
      })
    } else {
      notas.push({ slug: segmentos.join("/"), pasta, semIndex: true })
    }
  }
  for (const e of entradas) {
    if (!e.isDirectory() || /^[._]/.test(e.name)) continue
    await varrer(join(pasta, e.name), [...segmentos, e.name])
  }
}
await varrer(BASE, [])
notas.sort((a, b) => a.slug.localeCompare(b.slug))

const porSlug = new Map(notas.map(n => [n.slug, n]))
const paiDe = slug => slug.split("/").slice(0, -1).join("/")

if (!checar) {
  console.log(`content/notas/ — ${notas.length} pasta(s)\n`)
  for (const n of notas) {
    const nivel = n.slug.split("/").length - 1
    const recuo = "  ".repeat(nivel)
    if (n.semIndex) {
      console.log(
        `${recuo}${n.slug}/   [SEM index.md — pasta de imagens ou órfã]`,
      )
      continue
    }
    const c = n.campos
    const meta = [
      c.ordem !== null ? `ordem ${c.ordem}` : null,
      c.maturidade,
      c.atualizado,
      c.publicado ? null : "FORA DO AR",
      `${n.secoes} seção(ões)`,
      `${n.tamanho} caracteres`,
      n.pendentes ? `${n.pendentes} sem TL;DR` : null,
      n.imagens.length ? `${n.imagens.length} imagem(ns)` : null,
    ]
      .filter(Boolean)
      .join(" · ")
    console.log(`${recuo}${n.slug}/  "${c.title}"  (${meta})`)
    if (c.description) console.log(`${recuo}    ${c.description}`)
    for (const u of n.urls) console.log(`${recuo}    ↳ ${u}`)
  }
  process.exit(0)
}

const problemas = []
const avisos = []
for (const slug of escolhidos) {
  if (!porSlug.has(slug))
    problemas.push(`${slug}: não existe em content/notas/`)
}
for (const n of notas) {
  const onde = relative(RAIZ, join(n.pasta, "index.md"))
  if (n.semIndex) {
    // Pasta sem index.md só é problema se tiver nota dentro.
    if (notas.some(o => !o.semIndex && o.slug.startsWith(n.slug + "/"))) {
      problemas.push(
        `${n.slug}/: sem index.md, e há notas abaixo — todas ficam fora do site`,
      )
    }
    continue
  }
  if (!n.campos.title) problemas.push(`${onde}: sem title`)
  for (const img of n.imagens) {
    if (/^([a-z]+:|\/)/i.test(img.caminho)) {
      problemas.push(
        `${onde}: imagem externa ou absoluta "${img.caminho}" — imagem de nota é arquivo na pasta dela`,
      )
      continue
    }
    const arquivo = join(n.pasta, decodeURIComponent(img.caminho))
    let svg = null
    try {
      svg = /\.svg$/i.test(arquivo) ? await readFile(arquivo, "utf8") : ""
    } catch {
      problemas.push(
        `${onde}: imagem "${img.caminho}" não existe na pasta da nota`,
      )
      continue
    }
    if (!img.alt) problemas.push(`${onde}: imagem "${img.caminho}" sem alt`)
    if (svg && !/<title[\s>]/.test(svg))
      problemas.push(`${onde}: "${img.caminho}" sem <title>`)
    if (svg && !/viewBox=/.test(svg))
      problemas.push(`${onde}: "${img.caminho}" sem viewBox`)
  }
  if (escolhidos.has(n.slug)) {
    if (!n.campos.description) avisos.push(`${onde}: sem description`)
    if (!n.secoes && n.tamanho) {
      avisos.push(
        `${onde}: corpo sem nenhuma seção "## " (o índice lateral nasce delas)`,
      )
    }
    if (!n.tamanho) avisos.push(`${onde}: corpo vazio`)
    if (n.pendentes)
      avisos.push(`${onde}: ${n.pendentes} referência(s) ainda sem TL;DR`)
  }
  for (let p = paiDe(n.slug); p; p = paiDe(p)) {
    if (!porSlug.get(p) || porSlug.get(p).semIndex) {
      problemas.push(`${onde}: ancestral "${p}" sem index.md — nota órfã`)
      break
    }
  }
}
const irmas = new Map()
for (const n of notas) {
  if (n.semIndex || n.campos.ordem === null) continue
  const chave = `${paiDe(n.slug)}|${n.campos.ordem}`
  if (irmas.has(chave)) {
    problemas.push(
      `ordem ${n.campos.ordem} repetida entre irmãs: ${irmas.get(chave)} e ${n.slug}`,
    )
  } else irmas.set(chave, n.slug)
}

if (avisos.length) {
  console.log(`${avisos.length} aviso(s) nas notas escolhidas:\n`)
  for (const a of avisos) console.log(`  - ${a}`)
  console.log()
}
if (problemas.length) {
  console.error(`${problemas.length} problema(s) que tiram nota do ar:\n`)
  for (const p of problemas) console.error(`  - ${p}`)
  process.exit(1)
}
console.log(
  `OK: ${notas.filter(n => !n.semIndex).length} nota(s), nenhuma órfã, ordem sem repetição.`,
)
