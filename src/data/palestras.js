/**
 * Palestras — lista estática, na ordem exata do site aprovado.
 * `ano` vazio = mesma safra da linha anterior. `categoria` colore a etiqueta.
 * `link` (opcional) leva aos slides publicados em `static/palestras/`.
 */
const palestras = [
  {
    ano: "2026",
    evento: "DevFest Salvador",
    titulo:
      "Nota fiscal sem formulário: agentes de IA que entendem de emissão",
    categoria: "IA",
    link: "/palestras/devfest-salvador-2026/",
  },
  {
    ano: "2024",
    evento: "Google I/O Salvador",
    titulo:
      "Kubernetes para DEVs: o mínimo necessário para mandar bem na sua empresa",
    categoria: "Engenharia",
  },
  {
    ano: "2022",
    evento: "In-company",
    titulo: "Construa o inquebrável: arquiteturas defensivas para devs cautelosos",
    categoria: "Arquitetura",
  },
  { ano: "", evento: "In-company", titulo: "Hexagonal Architecture", categoria: "Arquitetura" },
  { ano: "", evento: "In-company", titulo: "Building Scalable Restaurants", categoria: "Arquitetura" },
  { ano: "2021", evento: "In-company", titulo: "Defensive Software Delivery", categoria: "Engenharia" },
  { ano: "2020", evento: "Meetup SanarTech", titulo: "O Manual do Trabalho Remoto", categoria: "Gestão" },
  { ano: "2019", evento: "NoSQL:BA", titulo: "Fast results with Elasticsearch", categoria: "Engenharia" },
  { ano: "2018", evento: "Linguágil", titulo: "Remote Lifestyle", categoria: "Gestão" },
  {
    ano: "2016",
    evento: "Semcomp",
    titulo: "Maintaining 200+ spiders and still having time to sleep",
    categoria: "Engenharia",
  },
  { ano: "", evento: "Hackagilize", titulo: "Crawling the web like a boss", categoria: "Engenharia" },
]

export default palestras
