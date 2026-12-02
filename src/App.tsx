import { RotateCcw } from 'lucide-react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { HortaProvider, useHorta } from './context/HortaContext';
import { SprintPlaceholderPage } from './pages/SprintPlaceholderPage';

function AppRoutes() {
  const { data, toastMessage, resetDemoData } = useHorta();

  return (
    <Routes>
      <Route
        element={
          <AppShell
            headerSubtitle={`Semestre ${data.semester} · Gestão`}
            toastMessage={toastMessage}
            drawerExtra={(closeMenu) => (
              <div className="pt-3 space-y-2.5">
                <div className="bg-sage-soft border border-sage-border rounded-2xl p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-forest">
                      Semestre {data.semester}
                    </span>
                    <span className="text-[11px] font-semibold bg-white text-forest px-2.5 py-0.5 rounded-full border border-sage-border">
                      Dados locais ativos
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted">
                    Alterações são salvas automaticamente no navegador (<code>localStorage</code>).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      closeMenu();
                    }}
                    className="w-full min-h-[44px] rounded-xl bg-white border border-sage-border text-forest text-xs font-semibold hover:bg-sage active:scale-[0.99] transition flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Resetar dados de demonstração</span>
                  </button>
                </div>
              </div>
            )}
          />
        }
      >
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
                  Camada de dados e persistência pronta (Issue #2)
                </p>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {data.events.length} eventos, {data.tasks.length} tarefas e{' '}
                  {data.people.length} perfis carregados do seed {data.semester} com persistência
                  em localStorage.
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
  );
}

export function App() {
  return (
    <HortaProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </HortaProvider>
  );
}

export default App;
