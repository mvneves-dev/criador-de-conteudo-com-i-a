# Estúdio de Conteúdo

> **Aplicação online:** [https://mvneves-dev.github.io/criador-de-conteudo-com-i-a/](https://mvneves-dev.github.io/criador-de-conteudo-com-i-a/)

Organize pautas e produza carrosséis revisáveis, com edição visual e exportação de slides prontos para publicação manual.

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.19-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-CDN-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

## O problema e a solução

Criar conteúdo recorrente exige organizar ideias, transformar pautas em roteiros, revisar cada slide e preparar os arquivos para publicação. Quando essas etapas ficam espalhadas entre notas, documentos e ferramentas de design, é fácil perder o contexto ou publicar uma versão ainda não revisada.

O Estúdio de Conteúdo reúne banco de ideias, carrosséis e edição em um fluxo local. Um briefing pode gerar um rascunho por meio de um provedor compatível com OpenAI Chat Completions, ou pode ser copiado para outra ferramenta. O texto é editável, os slides podem ser reordenados e estilizados, e a exportação gera PNGs individuais ou um ZIP. A publicação continua manual e nenhum conteúdo é enviado automaticamente às redes sociais.

## Arquitetura e decisões técnicas

- **Local-first:** ideias e carrosséis são persistidos no `localStorage` por `src/nucleo.ts`. O hook `db.observar` usa `StorageEvent` para atualizar dados em outras abas da mesma origem.
- **Separação por responsabilidade:** os tipos, prompts, temas, exportação e operações de dados estão em `src/lib/`; componentes visuais reutilizáveis ficam em `src/components/`; os fluxos de tela estão em `src/telas/`.
- **Modelagem de domínio:** `src/lib/tipos.ts` representa carrosséis, slides, ideias e seus estados (`rascunho`, `pronto`, `publicado`, `ideia`, `produzindo`).
- **Geração sem lock-in:** chave, URL Base e modelo são configuráveis na aba Integrações / API. A configuração salva no navegador prevalece sobre as variáveis de desenvolvimento. O gerador usa o endpoint `/chat/completions`, e a alternativa de copiar o prompt permite usar outra ferramenta.
- **Revisão humana:** geração produz texto para revisão; o usuário edita os slides e escolhe quando exportar/publicar. A aplicação não tem integração de publicação.
- **Exportação no cliente:** `src/lib/exportar.ts` desenha slides de 1080 × 1080 em Canvas e empacota vários PNGs em um arquivo ZIP, sem serviço de renderização remoto.
- **Privacidade:** os dados e a chave de API ficam no armazenamento do navegador, sem criptografia ou sincronização remota. Ao gerar, o briefing digitado é enviado diretamente ao provedor escolhido; não configure segredos de produção nem inclua dados sensíveis.

```mermaid
flowchart LR
    U[Pessoa criadora] --> UI[React: ideias, lista e editor]
    UI --> Domain[Prompts, temas e regras de conteúdo]
    Domain --> Store[(localStorage)]
    Store -->|StorageEvent| UI
    UI -->|briefing explícito| API[Provedor OpenAI-compatible]
    API -->|texto para revisar| UI
    UI --> Canvas[Canvas 1080 × 1080]
    Canvas --> Export[PNG ou ZIP]
    Export -->|publicação manual| Social[Canal social]
```

## Funcionalidades e fluxos principais

| Área | Entrega |
| --- | --- |
| **Carrosséis** | Lista, busca e filtros por perfil e estado; criação, duplicação e remoção de rascunhos. |
| **Banco de ideias** | Registra assunto e formato, acompanha ideias em produção ou publicadas e transforma uma pauta em carrossel. |
| **Criar conteúdo** | Monta um briefing com assunto, público, objetivo, tom e quantidade de slides; gera texto pela API configurada ou permite colar uma resposta externa. |
| **Editor** | Edita título e texto de cada slide, altera o perfil e tema, muda a ordem, adiciona/remove slides e acompanha o resultado visual. |
| **Exportação** | Baixa o slide atual em PNG ou todos os slides em ZIP, em 1080 × 1080. |
| **Integrações / API** | Salva chave, URL Base e modelo localmente; testa a conexão sem enviar o conteúdo salvo. O fluxo de geração transmite o briefing digitado ao endpoint escolhido. |

### Fluxo de produção

1. Registre uma pauta no Banco de ideias ou inicie um carrossel.
2. Para gerar texto, preencha o briefing e use o provedor salvo na aba Integrações / API. Como alternativa, copie o prompt e cole em outra ferramenta.
3. Revise o texto e monte o carrossel; ajuste conteúdo, ordem, tema e perfil no editor.
4. Marque o estado apropriado e exporte o slide ou o conjunto em ZIP.
5. Publique manualmente no canal social e atualize o estado do carrossel na aplicação.

O estado “Publicado” é um registro manual: o sistema não confirma publicação nem consulta métricas das redes sociais.

## Stack tecnológica

| Tecnologia | Versão / papel | Justificativa |
| --- | --- | --- |
| React | 18.3.1 | Componentes e estado da interface. |
| TypeScript | 5.6.3 | Tipos para dados, estados e contratos do aplicativo. |
| Vite | 5.4.19 | Servidor de desenvolvimento e build de produção. |
| Tailwind CSS | CDN | Classes utilitárias carregadas pelo `index.html`. |
| lucide-react | 0.462.0 | Ícones de navegação e controles. |
| Canvas API | Navegador | Renderização local dos slides em alta resolução. |
| localStorage / StorageEvent | Navegador | Persistência local e atualização entre abas. |

## Estrutura do projeto

```text
src/
├── components/
│   ├── EditorSlide.tsx       # Formulário de edição do slide
│   ├── SlideCanvas.tsx       # Prévia do slide em Canvas
│   └── ...                   # Avisos e confirmações reutilizáveis
├── lib/
│   ├── dados.ts              # Coleções e dados de demonstração
│   ├── exportar.ts           # PNG e arquivo ZIP
│   ├── prompt.ts             # Briefing e leitura da resposta do provedor
│   ├── temas.ts              # Paletas visuais
│   ├── tipos.ts              # Modelos de domínio
│   └── ...                   # Persistência ponte e classes visuais
├── telas/
│   ├── Lista.tsx             # Biblioteca e estados editoriais
│   ├── Ideias.tsx            # Banco de pautas
│   ├── Editor.tsx            # Edição e exportação do carrossel
│   ├── ComClaude.tsx         # Briefing, geração e revisão
│   └── IntegracoesApi.tsx    # Configuração e teste do provedor
├── App.tsx                   # Navegação principal
├── main.tsx                  # Entrada React
├── nucleo.ts                 # Persistência local e adaptador HTTP
└── vite-env.d.ts             # Tipos do ambiente Vite
```

## Como executar localmente

Requisitos: Node.js e npm.

```powershell
git clone <URL_DO_REPOSITORIO>
Set-Location criador-de-conteudo-com-i-a
npm install
npm run dev
```

Para validar a versão de produção e a tipagem:

```powershell
npm run build
npx tsc --noEmit
```

### Configuração opcional da API

Abra **Integrações / API** e configure chave, URL Base e modelo. Provedores compatíveis incluem OpenAI, Groq, OpenRouter e servidores locais como Ollama. A URL informada deve ser a base do serviço; o cliente usa `/chat/completions`. Provedores acessados pelo navegador precisam permitir CORS.

Para desenvolvimento local, copie `.env.example` para `.env.local` e informe:

```dotenv
VITE_OPENAI_API_KEY=
VITE_OPENAI_BASE_URL=https://api.openai.com/v1
VITE_OPENAI_MODEL=gpt-4o-mini
```

Variáveis `VITE_*` são incluídas no bundle do cliente. Não as use para segredos de produção. Sem uma chave válida, a geração mostra um erro orientando a configurar a API; a cópia do prompt continua disponível.

## Roadmap

1. Adicionar testes para o parser de respostas, estrutura dos slides e geração de arquivos PNG/ZIP.
2. Persistir os dados em um repositório remoto opcional, mantendo a interface desacoplada do armazenamento.
3. Adicionar calendário editorial, responsáveis e fluxo de aprovação com histórico de alterações.
4. Integrar publicação e métricas somente por APIs oficiais, com autorização explícita e revisão antes de publicar.
