import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { SprintPlaceholderPage } from './pages/SprintPlaceholderPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route
            path="/"
            element={
              <div className="space-y-4 animate-view">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-forest">
                    O semestre em um só lugar
                  </p>
                  <h1 className="font-display text-2xl font-extrabold text-ink mt-0.5">
                    Visão geral
                  </h1>
                </div>
                <section className="bg-white border border-line rounded-[20px] p-5 space-y-2 shadow-2xs">
                  <p className="font-display font-bold text-sm text-forest">
                    Base mobile-first pronta (Issue #1)
                  </p>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Shell responsivo, navegação inferior com 4 abas, menu lateral e componentes UI
                    configurados. Os módulos da Sprint 1 serão integrados nas próximas issues.
                  </p>
                </section>
              </div>
            }
          />
          <Route
            path="/agenda"
            element={
              <SprintPlaceholderPage
                title="Calendário"
                subtitle="Novembro de 2026 · Semestre 2026.2"
                issueNumber={5}
                desireCode="D05 / D06 / D07"
                assignees={['@RodrigoFaustin0', '@Klyyyf', '@jostudent007']}
                summary="Calendário mensal/semestral, detalhes da visita, delegação e criação de tarefas."
              />
            }
          />
          <Route
            path="/pessoas"
            element={
              <SprintPlaceholderPage
                title="Pessoas"
                subtitle="Acompanhe vínculos e a jornada de cada pessoa."
                issueNumber={4}
                desireCode="D02 / D04"
                assignees={['@jostudent007', '@Klyyyf']}
                summary="Listagem, busca, gerenciamento/acúmulo de papéis e revalidação semestral."
              />
            }
          />
          <Route
            path="/comunicacao"
            element={
              <SprintPlaceholderPage
                title="Comunicação"
                subtitle="Menos ruído. Mais alinhamento entre as equipes."
                issueNumber={8}
                desireCode="D03 / D12"
                assignees={['@RodrigoFaustin0', '@Gabriel-Braga-dev']}
                summary="Fóruns e canais segmentados (Geral avisos, Equipe operacional, Tarefas e Marketing) com controle de acesso por perfil e vínculo ativo."
              />
            }
          />
          <Route
            path="/presencas"
            element={
              <SprintPlaceholderPage
                title="Presenças"
                subtitle="Registros de participação e histórico acadêmico."
                issueNumber={6}
                desireCode="D08 / D11"
                assignees={['@RodrigoFaustin0', '@Klyyyf']}
                summary="Lista de chamada por evento (Presente, Ausente e Pendente) e consolidado de histórico de frequência para certificação."
              />
            }
          />
          <Route
            path="/relatorios"
            element={
              <SprintPlaceholderPage
                title="Relatórios"
                subtitle="Diários da horta · Do planejado à prática."
                issueNumber={7}
                desireCode="D10"
                assignees={['@Klyyyf', '@Gabriel-Braga-dev']}
                summary="Registro de diários pós-visita por bolsistas e voluntários, com edição, rascunho, envio e exclusão com confirmação."
              />
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
