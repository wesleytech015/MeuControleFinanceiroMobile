<h1 align="center">MeuControle Financeiro Pessoal</h1>

<p align="center">Controle financeiro pessoal integrado à Web, ao aplicativo Mobile e ao WhatsApp.</p>
<p align="center"><strong>Projeto Integrador · Análise e Desenvolvimento de Sistemas · SENAI FATESG · 2026</strong></p>

<p align="center">
  <img alt="React Native" src="https://img.shields.io/badge/React_Native-0.88-0875C1?logo=react&amp;logoColor=white">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK_58-0758C7?logo=expo&amp;logoColor=white">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&amp;logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Supabase-336791?logo=postgresql&amp;logoColor=white">
</p>

## Índice

- [Sobre o projeto](#sobre-o-projeto)
- [Problema e solução](#problema-e-solução)
- [Funcionalidades](#funcionalidades)
- [Arquitetura da solução](#arquitetura-da-solução)
- [Tecnologias utilizadas](#tecnologias-utilizadas)
- [Equipe de desenvolvimento](#equipe-de-desenvolvimento)
- [Estrutura de diretórios](#estrutura-de-diretórios)
- [Pré-requisitos](#pré-requisitos)
- [Instalação e execução](#instalação-e-execução)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Geração do APK Android](#geração-do-apk-android)
- [Segurança e autenticação](#segurança-e-autenticação)
- [Git Flow e colaboração](#git-flow-e-colaboração)
- [Gerenciamento do projeto](#gerenciamento-do-projeto)
- [Testes e qualidade](#testes-e-qualidade)
- [Limitações e melhorias futuras](#limitações-e-melhorias-futuras)
- [Screenshots](#screenshots)
- [Links úteis](#links-úteis)

## Sobre o projeto

O MeuControle Financeiro Pessoal ajuda a registrar receitas e despesas e a acompanhar o saldo da conta. A solução começou como uma planilha Excel, evoluiu para uma aplicação Web, ganhou um aplicativo Mobile e incorporou um canal de lançamento pelo WhatsApp.

O diferencial é poder usar os três canais com o mesmo backend e banco de dados. Este repositório mantém o aplicativo Mobile e sua configuração de distribuição. A documentação descreve a integração em `develop` após o PR #9. Checkouts anteriores, como `feature/build-apk`, podem ter versões diferentes das dependências e ainda carecer da aba WhatsApp, da pesquisa no histórico e dos filtros incorporados pelo PR.

## Problema e solução

Quando o lançamento fica para depois, pequenas despesas podem ser esquecidas e o saldo consultado deixa de refletir os gastos recentes. A proposta é facilitar o registro no momento da transação. O usuário pode lançar e revisar movimentações no aplicativo ou na Web e, após vincular o número, enviar um lançamento pelo WhatsApp para confirmação na própria conversa. O backend usa a mesma conta para identificar e persistir essas operações.

## Funcionalidades

| Área | Funcionalidades implementadas em `develop` |
| --- | --- |
| Conta e sessão | Cadastro, login JWT, restauração da sessão no celular, navegação protegida e logout. |
| Dashboard | Saldo, receitas e despesas acumulados em todo o período e as cinco movimentações mais recentes. |
| Receitas e despesas | Cadastro, edição e exclusão de movimentações com confirmação, incluindo descrição, valor, data, categoria e forma de pagamento. |
| Histórico financeiro | Filtros por mês, categoria e tipo. Busca por descrição, categoria ou forma de pagamento. |
| Resumo do histórico | Contagem de lançamentos, totais e saldo conforme os filtros aplicados. |
| WhatsApp | Consulta do vínculo e do número mascarado, geração de código temporário, cópia do comando, atualização do status e desvinculação. |
| API | Comunicação com o backend compartilhado e tratamento de falhas de rede, sessão e respostas inválidas. |

O vínculo com WhatsApp exige uma sessão real e depende da configuração da integração no backend. Na aba WhatsApp, o usuário informa o número com DDI e DDD, copia o comando temporário e o envia a partir do número informado para o número do projeto. Depois, pode atualizar o status pelo aplicativo.

## Arquitetura da solução

```mermaid
flowchart TD
    subgraph canais["Canais de interação"]
        web["Web · React, Vite e Vercel"]
        mobile["Mobile · React Native, Expo e TypeScript"]
        whatsapp["WhatsApp · Meta WhatsApp Cloud API"]
    end

    subgraph backend["Backend centralizado · Render"]
        api["Node.js e Express · API REST"]
        webhook["Webhooks do WhatsApp"]
        regras["Autenticação e regras de negócio"]
        api --> regras
        webhook --> regras
    end

    subgraph persistencia["Persistência"]
        banco[("PostgreSQL · Supabase")]
    end

    web -->|HTTPS| api
    mobile -->|HTTPS| api
    whatsapp -->|Notificações HTTPS| webhook
    webhook -->|Respostas via Cloud API| whatsapp
    regras --> banco
```

O aplicativo envia requisições HTTPS à API. O backend autentica a conta, aplica as regras de negócio e concentra o acesso ao PostgreSQL. Os webhooks recebem eventos do WhatsApp, enquanto o aplicativo usa a API REST para gerenciar o vínculo. [Repositório da Web e do backend](https://github.com/wesleytech015/MeuControleFinanceiroWeb)

## Tecnologias utilizadas

As versões Mobile abaixo vêm do `package-lock.json` de `develop`. A Web e o backend têm dependências próprias no repositório MeuControleFinanceiroWeb.

| Tecnologia | Finalidade | Camada |
| --- | --- | --- |
| React Native 0.88.1, React 19.3.0 | Componentes e interface do aplicativo | Mobile |
| Expo SDK 58 (`expo` 58.1.1), TypeScript 6.0.3 | Ambiente de desenvolvimento e tipagem | Mobile |
| React Navigation 7 (`native` 7.5.1, `bottom-tabs` 7.21.0) | Navegação por abas | Mobile |
| Expo Secure Store 58.0.3 | Armazenamento da sessão em Android e iOS | Mobile |
| Expo Clipboard 58.0.4 | Cópia do comando de vínculo | Mobile |
| Expo Font 58.0.12 | Suporte ao carregamento de fontes, incluindo fontes de ícones | Mobile |
| React, Vite e Vercel | Interface, build e hospedagem da aplicação Web | Web |
| Node.js, Express e Render | Execução e hospedagem da API REST e dos webhooks | Backend |
| PostgreSQL e Supabase | Banco relacional e hospedagem dos dados | Persistência |
| Meta WhatsApp Cloud API | Recebimento e envio de mensagens | WhatsApp |
| EAS Build e Android Studio | Compilação em nuvem e teste em emulador, respectivamente | Distribuição e testes |
| Git, GitHub e Jira | Versionamento, revisão e acompanhamento do trabalho | Colaboração |

## Equipe de desenvolvimento

| Integrante | Responsabilidades principais |
| --- | --- |
| Wesley | Liderança técnica, arquitetura, configuração da base, integração, versionamento e distribuição do APK. |
| Marcus | Dashboard financeiro. |
| Eliezer | Receitas, despesas e integração com WhatsApp. |
| Davi | Movimentações, filtros e histórico financeiro. |

## Estrutura de diretórios

Árvore dos principais arquivos em `develop`.

```text
MeuControleFinanceiroMobile/
├── assets/                         # Ícones e recursos usados pelo Expo
├── docs/                           # Contratos e guias de autenticação, Dashboard e segurança
├── src/
│   ├── auth/                       # Tipos e validações de formulários
│   ├── components/                 # Controle de acesso e componentes compartilhados
│   ├── config/                     # URL da API e modo de autenticação
│   ├── context/                    # Sessão compartilhada e operações de login e logout
│   ├── navigation/                 # Navegação por abas
│   ├── screens/                    # Login, cadastro e telas após autenticação
│   ├── services/                   # HTTP, sessão, Dashboard, movimentações e WhatsApp
│   ├── theme/                      # Cores compartilhadas
│   └── types/                      # Contratos de API, autenticação e navegação
├── tests/                          # Testes executados pelo Node.js
├── App.tsx                         # Composição da aplicação
├── index.ts                        # Ponto de entrada Expo
├── app.json                        # Configuração do Expo e vínculo EAS
├── eas.json                        # Perfis de distribuição Android
├── .env.example                    # Modelo de configuração local
├── .nvmrc                          # Versão principal do Node.js
├── package.json                    # Dependências e scripts
├── package-lock.json               # Versões resolvidas pelo npm
└── tsconfig.json                    # Configuração TypeScript
```

## Pré-requisitos

- Node.js 24 LTS, a partir de 24.3 e abaixo de 25, conforme `.nvmrc` e `package.json`, com npm.
- Git e um editor como VS Code.
- Expo Go compatível com o SDK 58 para desenvolvimento em dispositivo físico. Para iniciar pelo QR code, conecte o computador e o celular à mesma rede.
- Android Studio com um dispositivo virtual Android, caso prefira testar no emulador. A compilação em nuvem pelo EAS requer uma conta Expo com acesso ao projeto e pode ser feita sem Android Studio.
- Para simular iOS localmente, use macOS com o simulador do Xcode.

## Instalação e execução

```powershell
git clone https://github.com/wesleytech015/MeuControleFinanceiroMobile.git
cd MeuControleFinanceiroMobile
git switch develop
npm.cmd ci
Copy-Item .env.example .env
```

Edite o `.env` conforme a seção seguinte e inicie o Expo. Abra o Expo Go no celular Android e leia o QR code.

```powershell
npx.cmd expo start --go --clear
```

| Objetivo | Comando |
| --- | --- |
| Abrir no Android pelo servidor de desenvolvimento | `npm.cmd run android` |
| Abrir no navegador com React Native Web | `npm.cmd run web` |
| Abrir no iOS em ambiente compatível | `npm.cmd run ios` |
| Verificar os tipos | `npm.cmd run typecheck` |
| Exportar o bundle JavaScript Android | `npx.cmd expo export --platform android` |

O modo Web do Expo executa a interface deste repositório no navegador. A aplicação Web integrada à solução tem repositório e implantação próprios. Os comandos de desenvolvimento iniciam o Expo. Para obter um instalador Android, use o fluxo EAS.

## Variáveis de ambiente

No `.env` local, use os valores abaixo para acessar a API hospedada no Render.

```dotenv
EXPO_PUBLIC_API_URL=https://meucontrolefinanceiroweb.onrender.com/api
EXPO_PUBLIC_AUTH_MODE=api
```

- `EXPO_PUBLIC_API_URL` é a URL base do Express com o sufixo `/api`. Em desenvolvimento, para acessar um backend local em aparelho físico, use o IPv4 acessível do computador e a porta do serviço. No emulador Android, `10.0.2.2` aponta para o computador host. HTTP local só é aceito em desenvolvimento.
- `EXPO_PUBLIC_AUTH_MODE` seleciona `api` para autenticação real ou `mock` para demonstração em desenvolvimento. O mock usa sessão sem JWT e os recursos financeiros e de vínculo exigem sessão API.

Reinicie o Expo após editar o arquivo. As variáveis `EXPO_PUBLIC_*` são incorporadas ao aplicativo. Mantenha senhas, JWTs, chaves e segredos em armazenamento apropriado e preserve o `.env` fora do Git.

## Geração do APK Android

Use a branch `develop` atualizada para gerar builds de homologação a partir do código integrado. O projeto já está vinculado ao EAS por `extra.eas.projectId` em `app.json`. Com uma conta Expo autorizada, execute na raiz do projeto.

```powershell
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

No PowerShell, use `npx.cmd` se a execução de scripts estiver bloqueada.

| Perfil | Artefato | Uso |
| --- | --- | --- |
| `preview` | APK | Distribuição interna e instalação direta no Android, independente do Expo Go. |
| `production` | AAB | Distribuição pela Google Play. Configure a URL HTTPS e o modo `api` no ambiente correspondente do EAS antes de compilar. |

A compilação ocorre na nuvem. Quando terminar, o Expo disponibiliza um link para baixar o artefato.

1. **Dispositivo físico** — abra o link no Android, baixe o APK e abra o arquivo. Se solicitado, autorize a instalação de aplicativos pela origem usada para abrir o arquivo.
2. **Emulador** — inicie um dispositivo virtual no Android Studio, baixe o APK e arraste o arquivo para a janela do emulador.
3. **Atualização** — mantenha o identificador `com.meucontrolefinanceiro.mobile`, reutilize a chave de assinatura Android da equipe e aumente `android.versionCode` em relação à instalação anterior. O EAS lê esse valor de `app.json` porque `appVersionSource` é `local`. Instale o novo APK sobre a versão anterior e guarde a chave de assinatura fora do repositório.

O perfil `preview` usa a API do Render com autenticação real. Cadastros e movimentações podem gravar dados no PostgreSQL de produção. Use dados de teste autorizados. [Guia de APK do Expo](https://docs.expo.dev/build-reference/apk/)

## Segurança e autenticação

| Responsabilidade | Implementação |
| --- | --- |
| Aplicativo | Cadastro em `POST /api/usuarios` e login em `POST /api/login`. A navegação é protegida pelo contexto de autenticação, que verifica o formato, a origem e a expiração disponível na sessão ao restaurá-la. |
| Aplicativo | Sessão em Expo Secure Store no Android e no iOS. Na execução Web do Expo, a sessão fica em memória e precisa ser recriada após recarregar a página. |
| Aplicativo | URL HTTPS obrigatória em builds de produção. Dashboard, movimentações e WhatsApp enviam `Authorization: Bearer <token>` nas chamadas protegidas. Cada serviço fornece o cabeçalho à sua requisição. |
| Backend | Valida credenciais, emite e verifica o JWT, controla o acesso às operações e processa o acesso ao banco. A validação local da sessão serve à navegação. A autorização efetiva ocorre na API. |
| Encerramento da sessão | O logout exclui a sessão local. O cliente atual opera sem renovação automática ou revogação do JWT no logout. |

Credenciais e segredos do backend ficam fora do aplicativo. A restauração descarta sessões inválidas e bloqueia o acesso se o armazenamento seguro falhar. Uma sessão incompatível após a atualização pode exigir novo login. [Guia de segurança do repositório](docs/seguranca.md)

## Git Flow e colaboração

**`feature/*` → `develop` → `main`**

A `main` é a branch estável. A `develop` recebe integração e homologação. Ambas são protegidas no fluxo da equipe. Cada integrante trabalha em uma branch própria, abre um Pull Request para `develop` e solicita revisão de outro integrante. O merge ocorre após as validações e a revisão. A promoção para `main` também passa por Pull Request.

Com o diretório de trabalho limpo, atualize a base antes de criar uma branch.

```powershell
git switch develop
git fetch origin
git merge --ff-only origin/develop
git switch -c feature/nome-da-tarefa
```

Use Conventional Commits, por exemplo `docs: atualiza instruções de homologação`. Descreva no PR as mudanças, os testes e as limitações encontradas. É proibido usar force push em branches compartilhadas. Preserve fora dos commits arquivos `.env`, credenciais, bancos locais, `node_modules`, `.expo` e artefatos de build.

## Gerenciamento do projeto

A equipe organiza as entregas no Jira com Kanban. Cada tarefa tem um responsável. A branch, os commits e o Pull Request no GitHub registram a implementação. Referencie a tarefa do Jira no PR e anexe as evidências de revisão ou homologação ao cartão antes de concluí-lo.

**A Fazer → Em Andamento → Em Revisão/Teste → Concluído**

## Testes e qualidade

Execute os comandos a partir da raiz, depois de instalar as dependências do lockfile da branch usada.

```powershell
npm.cmd test
npx.cmd tsc --noEmit
npx.cmd expo install --check
npx.cmd expo-doctor
npm.cmd audit
```

| Ambiente | O que verificar |
| --- | --- |
| Suíte Node.js | Validação de formulários, sessões, Dashboard, movimentações e contrato do vínculo com WhatsApp. Parte dos testes simula HTTP. |
| Expo Go | Navegação, login e cadastro, rejeição de credenciais, Dashboard vazio e preenchido, formulários, filtros, busca e logout. No modo mock, valide apenas o fluxo demonstrativo. |
| Dispositivo físico | Abertura e atualização do APK, persistência após reiniciar, rede móvel ou Wi-Fi, teclado, fontes ampliadas e operação de cópia do código de vínculo. |
| Emulador Android | Instalação, abertura e navegação com o APK, além da compatibilidade com a versão Android do dispositivo virtual. |
| API e banco de teste | Valide cadastro e autenticação reais, persistência de movimentações, isolamento entre contas e vínculo com um número autorizado. Remova somente os dados criados pelo teste. |

Registre o commit, o perfil, o identificador do build, o ambiente da API, o aparelho ou emulador e os cenários executados. O resultado do `npm audit` depende das dependências e dos avisos disponíveis no momento da execução. Analise o impacto antes de aplicar correções automáticas.

**Evidências históricas do projeto.** O PR #9 foi integrado à `develop` no commit `1bc6814`. A equipe registrou TypeScript sem erros e 20 de 20 verificações do Expo Doctor aprovadas na branch de integração, além da geração de um APK pelo EAS e da sua instalação e execução no emulador Android. Para homologar outro APK, vincule novas evidências ao commit e ao artefato testados.

## Limitações e melhorias futuras

| Limitação atual | Melhoria proposta |
| --- | --- |
| A suíte existente cobre contratos e lógica com testes automatizados, incluindo respostas simuladas. | Ampliar a cobertura com testes de integração e ponta a ponta. Medir desempenho no aplicativo e carga na API. |
| A sessão do cliente não conta com renovação automática e o logout é local. | Avaliar renovação segura e revogação de sessão com o backend. |
| A disponibilidade do vínculo depende da configuração do WhatsApp no servidor. | Registrar o fluxo completo de homologação do número, do webhook e da confirmação do lançamento. |
| A homologação histórica citada é Android. | Validar o comportamento e a experiência em dispositivos iOS e ampliar testes de acessibilidade. |

Reavalie os avisos das dependências antes de distribuir novas versões. Os guias em `docs/` registram decisões e contratos de etapas anteriores. Confira o código e a implantação antes de aplicar instruções históricas sobre o backend.

## Screenshots

As capturas serão adicionadas em `docs/images/` após a homologação da variante apresentada à banca. Estão previstas as telas de Login, Dashboard, Receitas, Despesas, Movimentações e WhatsApp. Use uma conta de demonstração e oculte dados pessoais e códigos de vínculo.

## Links úteis

| Recurso | Endereço |
| --- | --- |
| Repositório Mobile | [MeuControleFinanceiroMobile no GitHub](https://github.com/wesleytech015/MeuControleFinanceiroMobile) |
| Repositório Web e backend | [MeuControleFinanceiroWeb no GitHub](https://github.com/wesleytech015/MeuControleFinanceiroWeb) |
| Aplicação Web | [MeuControle Financeiro Pessoal na Vercel](https://meucontrolefinanceiroweb.vercel.app/) |
| API REST | [URL base no Render](https://meucontrolefinanceiroweb.onrender.com/api) |
| Projeto Expo EAS | [MeuControleFinanceiroMobile no Expo](https://expo.dev/accounts/wesleysouza015/projects/meu-controle-financeiro-mobile) |
| Documentação Mobile | [Autenticação](docs/autenticacao-mobile.md) · [Dashboard](docs/dashboard-mobile.md) · [Segurança](docs/seguranca.md) · [Rotinas do repositório](skills.md) |
