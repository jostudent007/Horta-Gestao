# 🌱 Horta Comunitária · UFRN — Sistema de Gestão de Pessoas e Atividades

> Subprojeto desenvolvido pelo **Grupo 5** para a disciplina de **Planejamento e Gerenciamento de Projetos (UFRN)** — Semestre **2026.2**.

🔗 **Aplicação publicada (mobile-first):** https://horta-gestao-kappa.vercel.app

Aplicação web **mobile-first** voltada para centralizar a gestão de pessoas, papéis hierárquicos, calendário semestral, delegação de tarefas, registros de presença, diários pós-visita, canais segmentados de comunicação e questionário de entrada de visitantes da **Horta Comunitária da UFRN**.

---

## 🎯 Problema e Objetivo

A operação da Horta Comunitária envolve múltiplos perfis (**Coordenadora, Técnico, Bolsistas, Voluntários, Participantes e Visitantes**) e sofria com comunicação fragmentada em um único grupo de rede social e dependência de planilhas avulsas.

Este sistema busca:
- Estruturar o controle de acesso e a transição/acúmulo de papéis conforme a hierarquia da horta;
- Dar visibilidade ao calendário semestral de eventos e à cadeia de delegação de tarefas (*Técnico define → Bolsista delega → Voluntário executa*);
- Organizar presenças, relatórios pós-visita (diários), comunicação segmentada por canais e cadastro inicial de visitantes.

---

## 📸 Capturas de Tela (Mobile-First)

Visualização das principais telas da aplicação em viewport mobile (`375×812`):

| Login e Perfis Demo | Visão Geral | Calendário (Mês/Semestre) | Detalhes da Visita e Tarefas |
| :---: | :---: | :---: | :---: |
| <img src="./docs/screenshots/01-login.png" alt="Tela de Login e Perfis Demo" width="200" /> | <img src="./docs/screenshots/02-visao-geral.png" alt="Visão Geral da Horta" width="200" /> | <img src="./docs/screenshots/03-calendario.png" alt="Calendário Mensal e Semestral" width="200" /> | <img src="./docs/screenshots/04-visita-tarefas.png" alt="Detalhes da Visita e Destaque Sua Tarefa" width="200" /> |

| Gestão de Pessoas e Papéis | Comunicação por Canais | Presenças e Certificação | Relatórios (Diários) |
| :---: | :---: | :---: | :---: |
| <img src="./docs/screenshots/05-pessoas.png" alt="Gestão de Pessoas e Revalidação Semestral" width="200" /> | <img src="./docs/screenshots/06-comunicacao.png" alt="Canais Segmentados de Comunicação" width="200" /> | <img src="./docs/screenshots/07-presencas.png" alt="Chamada por Evento e Histórico" width="200" /> | <img src="./docs/screenshots/08-relatorios.png" alt="Diários Pós-Visita" width="200" /> |

---

## 🚀 Tecnologias Utilizadas

- **React 19** + **TypeScript**
- **Vite 6** (build e servidor de desenvolvimento)
- **Tailwind CSS v4** (design system mobile-first fiel ao protótipo validado)
- **React Router DOM v7** (navegação SPA)
- **Lucide React** (ícones leves)
- **Persistência local (`localStorage`)** isolada em `src/services/` para facilitar futura integração com API REST

---

## 📦 Roadmap e Entregas

### ✅ Sprint 1 — Base, Perfis e Agenda *(entregue em 04/12/2026)*
- [x] Setup React + Vite + TypeScript + Tailwind e shell mobile-first (`Header`, `BottomNav` 4 abas, `MenuDrawer`, `BottomSheet`, `Toast`) — Issue #1 / PR #11
- [x] Modelagem TypeScript, camada `services/`, dados iniciais de demonstração (`2026.2`) e persistência em `localStorage` com opção de reset — Issue #2 / PR #12
- [x] Tela de Login mockado, seletor rápido de perfil (modo demonstração) e controle de permissões por hierarquia (RBAC) — Issue #3 / PR #13
- [x] Módulo de Pessoas: busca, filtros por papel, gerenciamento/acúmulo de papéis pela Coordenação e revalidação semestral — Issue #4 / PR #14
- [x] Visão Geral, Calendário (Mês/Semestre), Detalhes da Visita, criação e delegação de tarefas com destaque individual — Issue #5 / PR #15
- [x] Ajuste de posicionamento/animação do `MenuDrawer` no desktop — PR #16

### 🚀 Sprint 2 — Diários, Chamada, Fóruns e Formulários *(05/12 a 15/12/2026)*
- [x] Módulo de Presenças (chamada por evento) e Histórico/Certificação — Issue #6 / PR #17
- [x] Módulo de Relatórios / Diários pós-visita (listar, criar, editar, rascunho, enviar e apagar com confirmação) — Issue #7 / PR #18
- [x] Módulo de Comunicação em canais segmentados (Geral, Equipe Operacional, Tarefas e Marketing) com RBAC e trava de revalidação — Issue #8 / PR #19
- [x] Formulário/questionário de entrada para cadastro de Novo Visitante (público e interno) — Issue #9 / PR #20
- [ ] Testes de QA mobile-first, integração entre grupos, link publicado na Vercel e revisão final — Issue #10

---

## 🎭 Perfis de Demonstração (Login Mockado)

Na tela `/login` (ou pelo **Menu → Trocar perfil**), é possível testar todas as permissões da hierarquia em 1 toque:

| Perfil | Papel no Sistema | O que testar |
|---|---|---|
| **Coordenação** (`coordenacao@ufrn.br`) | Coordenadora | Acesso total: criar/editar eventos, gerenciar/acumular papéis, publicar em `Geral avisos`, chamada e relatórios |
| **Gabriel** (`gabriel@ufrn.br`) | Bolsista + Técnico temporário | Acúmulo de função (D02): cria tarefas (Técnico), delega tarefas (Bolsista), acessa canais operacionais |
| **Samara** (`samara@ufrn.br`) | Voluntária · Marketing | Destaque *"Sua tarefa"* (D07), chamada, relatórios e canal Marketing |
| **Paulo** (`paulo@ufrn.br`) | Voluntário | Tarefas atribuídas, chamada e diários pós-visita |
| **Rodrigo** (`rodrigo@ufrn.br`) | Voluntário *(A revalidar)* | Fluxo de revalidação semestral (D04) liberando acesso aos canais internos |
| **Joadson** (`joadson@ufrn.br`) | Participante | Agenda, avisos gerais (leitura), próprio histórico (`04 presenças`) e bloqueio de canais internos |
| **Klyfithon** (`klyfithon@exemplo.com`) | Visitante | Acesso inicial de visitante e fluxo de cadastro de novo visitante (D09) |

---

## 💻 Como Rodar Localmente

```bash
# 1. Clonar o repositório
git clone https://github.com/jostudent007/Horta-Gestao.git
cd Horta-Gestao

# 2. Instalar as dependências
npm install

# 3. Iniciar o servidor de desenvolvimento
npm run dev
```

Para testar no celular na mesma rede Wi-Fi:
```bash
npm run dev -- --host
```

Para gerar o build de produção:
```bash
npm run build
npm run preview
```

---

## ☁️ Deploy na Vercel

- **Produção:** https://horta-gestao-kappa.vercel.app
- Deploy contínuo automático a cada atualização na branch `main` (com [vercel.json](./vercel.json) configurado para rotas SPA do React Router).

---

## 👥 Equipe — Grupo 5

| Integrante | Papel no Projeto | GitHub |
|---|---|---|
| **Gabriel Braga Oliveira** | Gerente Geral e Desenvolvedor | [@Gabriel-Braga-dev](https://github.com/Gabriel-Braga-dev) |
| **Joadson Ferreira do Nascimento** | Product Owner (PO) e Desenvolvedor | [@jostudent007](https://github.com/jostudent007) |
| **Klyfithon Paulo da Silva** | Desenvolvedor | [@Klyyyf](https://github.com/Klyyyf) |
| **Paulo Sérgio da Silva Júnior** | QA (Quality Assurance) e Apoio Dev | [@paulo-junior360](https://github.com/paulo-junior360) |
| **Rodrigo Faustino de Sousa** | Desenvolvedor | [@RodrigoFaustin0](https://github.com/RodrigoFaustin0) |

---

## 🔀 Fluxo de Contribuição (GitHub + Trello)

1. Escolha sua Issue atribuída no GitHub (espelhada no Trello) e crie uma branch a partir da `main`:
   ```bash
   git checkout -b feat/issue-10-qa-deploy
   ```
2. Faça commits descritivos usando **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).
3. Abra um Pull Request referenciando a Issue (`Closes #N`) usando o template do repositório.
4. **Definition of Done (DoD):**
   - Código implementado e revisado via Pull Request;
   - Critérios de aceitação validados pelo QA ([@paulo-junior360](https://github.com/paulo-junior360));
   - Interface responsiva e sem scroll horizontal em dispositivos móveis;
   - Entrega validada pelo PO ([@jostudent007](https://github.com/jostudent007)).
