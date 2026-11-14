---
title: "Requisitos de Software Seguro"
description: ""
maturidade: em-aberto   # em-aberto | revisada
atualizado: 2026-10-14
# ordem: 10        <- opcional: ordena entre as irmãs (sem ela, alfabética)
# publicado: false <- descomente para tirar esta nota do ar
---

Os 3 Rs dos requisitos de segurança:

1. Reliability: o software funciona como esperado;
2. Resiliência: medida da habilidade de resistir a ataques e erros do usuário;
3. Recoverability: capacidade de restaurar a aplicação para um estado operacional após downtime causado acidentalmente ou intencionalmente.

### Requisitos Funcionais e Não Funcionais

Requisitos funcionais definem o que a aplicação precisa alcançar em termos de necessidades e expectativas, principalmente relacionados a funcionalidades. Esses requisitos são capturados por requisitos de negócio, use cases e stories.

Requisitos não funcionais, também chamados de atributos de qualidade, descrevem as capacidades gerais de uma aplicação incluindo: operacionais, deploy, segurança e continuidade.

Os requisitos sempre precisam ser: testáveis, mensuráveis, claros, completos, não ambíguos, e consistentes.

### Requisitos de Compliance

Compliance é diferente de segurança e tem duas formas básicas: externa e interna. Externos envolvem estatutos, regulações, leis, requisitos da indústria, etc. Por exemplo: FISMA, SOX, GLBA, HIPAA, GDPR, CCPA, PCI-DSS, CMMC. Já os internos envolvem práticas determinadas pela organização, como por exemplo: governança, políticas, padrões, frameworks, protocolos e procedimentos.

### Requisitos de Classificação de Dados

Depois das pessoas, os dados são o recurso mais importante das organizações. A classificação é o processo de categorizar os dados de forma a ser fácil armazenar, gerenciar, recuperar e proteger. Essa categorização pode ser baseada em sensitividade (baixa, moderada ou alta) e criticidade (makes money vs costs money).

Quando falamos de dados, geralmente nos preocupamos com: 

- Ownership dos dados: quem é responsável por proteger o dado versus quem tem a custódia (faz o trabalho delegado pelo dono).
- Rotulos: processo de adição de tags em dados crus como imagens, vídeos, textos e áudios a fim de melhor identificá-los. Também serve para descrever conteúdos que são confidenciais, privados, pessoais, etc.
- Tipos de dados: estruturados (BDs, planilhas, XML, JSON) ou não estruturados (formato livre, tempo real, big data, etc).
- Ciclo de vida: geração, armazenamento, retenção e descarte.
- Manuseio dos dados: importante ser responsável pelo processo de manuseio. Por exemplo, PII deve ser tratado com cuidado enquanto que dados públicos não necessitam de tanto cuidado.

### Requisitos de Privacidade

Privacidade de informação é o direito de ter algum controle sobre como seus dados pessoais são coletados e usados. A privacidade assegura proteção no que tange a confidencialidade e o acesso a determinados dados.

```
Privacidade é diferente de Segurança.

- Segurança é o motivo pelo qual você tranca a porta.
- Privacidade é o motivo pelo qual você fecha as persianas.
```

As principais preocupações envolvendo privacidade são: escopo (quantos dados são necessários coletar?) direito dos usuários, disposição, retenção (o que deve reter, onde e por quanto tempo), anonimização e cross border (em qual país deve residir os dados? quais leis se aplicam? existe transferência entre jurisdições?). Algumas considerações: 
PII (Personally Identifiable Information), PHI (Protected Health Information), PFI (Personally Identifiable Financial Information / PIFI).


### Provisionamento de Acesso a Dados

É preciso determinar quem tem acesso ao quê. Portanto, é preciso se preocupar com o provisionamento de contas de acesso com as devidas permissões; service accounts para processos em background; processo de reapproval para avaliar quais papéis precisam ser mudados ao longo do tempo para tratar com as mudanças nos dados.
