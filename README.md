# 🌱 Horta Comunitária · UFRN — Sistema de Gestão de Pessoas e Atividades

> Subprojeto desenvolvido pelo **Grupo 5** para a disciplina de **Planejamento e Gerenciamento de Projetos (UFRN)** — Semestre **2026.2**.

Aplicação web **mobile-first** voltada para centralizar a gestão de pessoas, papéis hierárquicos, calendário semestral, delegação de tarefas, registros de presença, diários pós-visita e canais de comunicação da **Horta Comunitária da UFRN**.

---

## 🎯 Problema e Objetivo

A operação da Horta Comunitária envolve múltiplos perfis (**Coordenadora, Técnico, Bolsistas, Voluntários, Participantes e Visitantes**) e sofria com comunicação fragmentada em um único grupo de rede social e dependência de planilhas avulsas.

Este sistema busca:
- Estruturar o controle de acesso e a transição/acúmulo de papéis conforme a hierarquia da horta;
- Dar visibilidade ao calendário semestral de eventos e à cadeia de delegação de tarefas (*Técnico define → Bolsista delega → Voluntário executa*);
- Organizar presenças, relatórios pós-visita (diários) e comunicação segmentada por canais.

---

## 🚀 Tecnologias Utilizadas

- **React 19** + **TypeScript**
- **Vite** (build e servidor de desenvolvimento)
- **Tailwind CSS** (design system mobile-first fiel ao protótipo validado)
- **React Router DOM** (navegação SPA)
- **Lucide React** (ícones leves)
- **Persistência local (`localStorage`)** isolada em camada `src/services/` para facilitar futura integração com API REST

---

## 📦 Roadmap e Entregas

### ✅ Sprint 1 — Base, Perfis e Agenda *(até 04/12/2026)*
- [x] Setup React + Vite + TypeScript + Tailwind e shell mobile-first (`Header`, `BottomNav` 4 abas, `MenuDrawer`, `BottomSheet`, `Toast`) — Issue #1
- [x] Modelagem TypeScript, camada `services/`, dados iniciais de demonstração (`2026.2`) e persistência em `localStorage` com opção de reset — Issue #2
- [x] Tela de Login mockado, seletor rápido de perfil (modo demonstração) e controle de permissões por hierarquia (RBAC) — Issue #3
- [x] Módulo de Pessoas: busca, gerenciamento e acúmulo de papéis pela Coordenação e revalidação semestral — Issue #4
- [x] Visão Geral, Calendário (Mês/Semestre), Detalhes da Visita, criação e delegação de tarefas com destaque individual — Issue #5

### 🚧 Sprint 2 — Diários, Chamada, Fóruns e Formulários *(05/12 a 15/12/2026)*
- [ ] Módulo de Presenças (chamada por evento) e Histórico/Certificação — Issue #6
- [ ] Módulo de Relatórios / Diários pós-visita (listar, criar, editar, rascunho, enviar e apagar) — Issue #7
- [ ] Módulo de Comunicação em canais segmentados (Geral, Equipe Operacional, Tarefas e Marketing) — Issue #8
- [ ] Formulário/questionário de entrada para cadastro de Novo Visitante — Issue #9
- [ ] Testes de QA mobile-first, validação de integração e deploy final — Issue #10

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

Para gerar o build de produção:
```bash
npm run build
npm run preview
```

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
   git checkout -b feat/issue-6-presencas
   ```
2. Faça commits descritivos usando **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).
3. Abra um Pull Request referenciando a Issue (`Closes #N`) usando o template do repositório.
4. **Definition of Done (DoD):**
   - Código implementado e revisado via Pull Request;
   - Critérios de aceitação validados pelo QA ([@paulo-junior360](https://github.com/paulo-junior360));
   - Interface responsiva e sem scroll horizontal em dispositivos móveis;
   - Entrega validada pelo PO ([@jostudent007](https://github.com/jostudent007)).
