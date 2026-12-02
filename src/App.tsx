import { useState } from 'react';
import { AlertTriangle, LogOut, RotateCcw, ShieldCheck } from 'lucide-react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { RevalidationModal } from './components/domain/RevalidationModal';
import { AppShell } from './components/layout/AppShell';
import { StatusBadge } from './components/ui/StatusBadge';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HortaProvider, useHorta } from './context/HortaContext';
import { LoginPage } from './pages/LoginPage';
import { PeoplePage } from './pages/PeoplePage';
import { SprintPlaceholderPage } from './pages/SprintPlaceholderPage';
import { formatUserRoleLabel } from './utils/permissions';

function ProtectedShell() {
  const { currentUser, permissions, availableProfiles, loginAsProfile, logout } = useAuth();
  const { data, toastMessage, revalidatePerson, revalidateAllPending, resetDemoData, showToast } =
    useHorta();
  const navigate = useNavigate();
  const [revalModalOpen, setRevalModalOpen] = useState(false);

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  const roleLabel = formatUserRoleLabel(currentUser);

  const handleConfirmRevalidation = () => {
    if (permissions.canRevalidateOthers && currentUser.status === 'Ativo') {
      revalidateAllPending();
      showToast(`Revalidação semestral ${data.semester} confirmada para vínculos pendentes.`);
    } else {
      revalidatePerson(currentUser.id);
      showToast(`Vínculo de ${currentUser.name} confirmado para ${data.semester}!`);
    }
    setRevalModalOpen(false);
  };

  return (
    <>
      <AppShell
        headerSubtitle={`${currentUser.name} · ${roleLabel}`}
        drawerSubtitle={`${currentUser.name} · ${roleLabel}`}
        toastMessage={toastMessage}
        topBanner={
          permissions.needsRevalidation ? (
            <div className="mb-4 bg-warn-bg border border-warn-border rounded-2xl p-3.5 flex items-center justify-between gap-3 animate-view">
              <div className="flex items-start gap-2.5 min-w-0">
                <AlertTriangle
                  className="w-4 h-4 text-warn-text shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-warn-text">
                    Vínculo {data.semester} aguardando confirmação
                  </p>
                  <p className="text-[11px] text-warn-text/85 mt-0.5">
                    Revalide sua permanência para manter acesso pleno aos canais operacionais.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRevalModalOpen(true)}
                className="shrink-0 min-h-[38px] px-3 rounded-xl bg-warn-text text-white text-[11px] font-semibold active:scale-95 transition"
              >
                Revalidar
              </button>
            </div>
          ) : null
        }
        drawerExtra={(closeMenu) => (
          <div className="pt-3 space-y-3">
            {/* Cartão do perfil e vínculo atual */}
            <div className="bg-sage-soft border border-sage-border rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-forest">
                  Semestre {data.semester}
                </span>
                <StatusBadge
                  status={currentUser.status === 'Ativo' ? 'Vínculo ativo' : 'A revalidar'}
                />
              </div>
              <p className="text-xs text-ink-muted">
                Acesso: <strong className="text-ink">{currentUser.name}</strong> ({roleLabel})
              </p>
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  setRevalModalOpen(true);
                }}
                className="w-full min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-[0.99] transition"
              >
                Gerenciar meu vínculo
              </button>
            </div>

            {/* Seletor rápido de perfil (modo demonstração) */}
            <div className="bg-white border border-line rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-forest" aria-hidden="true" />
                <p className="text-[11px] font-bold uppercase tracking-wider text-forest">
                  Trocar perfil (modo demonstração)
                </p>
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {availableProfiles.map((profile) => {
                  const isCurrent = profile.id === currentUser.id;
                  return (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => {
                        loginAsProfile(profile.id);
                        closeMenu();
                      }}
                      className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition active:scale-[0.99] ${
                        isCurrent
                          ? 'bg-sage border-forest/30 text-forest'
                          : 'bg-cream border-line text-ink hover:bg-sage-soft'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">{profile.name}</p>
                        <p className="text-[10px] text-ink-muted truncate">
                          {formatUserRoleLabel(profile)}
                        </p>
                      </div>
                      <span className="text-[10px] font-bold shrink-0">
                        {isCurrent ? 'Atual ✓' : 'Usar'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Ações de demonstração e logout */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  closeMenu();
                }}
                className="min-h-[44px] px-3 rounded-xl bg-white border border-line text-ink text-xs font-semibold hover:bg-sage-soft active:scale-[0.99] transition flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5 text-forest" aria-hidden="true" />
                <span>Resetar demo</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  logout();
                  navigate('/login', { replace: true });
                }}
                className="min-h-[44px] px-3 rounded-xl bg-danger-bg border border-danger-border text-danger-text text-xs font-semibold hover:bg-red-100/70 active:scale-[0.99] transition flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sair</span>
              </button>
            </div>
          </div>
        )}
      />

      <RevalidationModal
        isOpen={revalModalOpen}
        onClose={() => setRevalModalOpen(false)}
        semester={data.semester}
        targetName={currentUser.name}
        isCoordinatorAction={permissions.canRevalidateOthers && currentUser.status === 'Ativo'}
        onConfirm={handleConfirmRevalidation}
      />
    </>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/visitante"
        element={
          <div className="app-shell px-4 py-6">
            <SprintPlaceholderPage
              title="Novo visitante"
              subtitle="Seu primeiro contato com a horta"
              issueNumber={9}
              desireCode="D09"
              assignees={['@paulo-junior360', '@jostudent007']}
              summary="Formulário/questionário padrão de entrada para novos visitantes com validação de campos obrigatórios e aviso sobre menores de idade."
            />
          </div>
        }
      />

      <Route element={<ProtectedShell />}>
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
                  Login mockado e RBAC configurados (Issue #3)
                </p>
                <p className="text-xs text-ink-muted leading-relaxed">
                  Abra o botão <strong>Menu</strong> no topo para trocar rapidamente entre os
                  perfis da hierarquia ou testar a revalidação semestral.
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
        <Route path="/pessoas" element={<PeoplePage />} />
        <Route
          path="/pessoas/novo-visitante"
          element={
            <SprintPlaceholderPage
              title="Novo visitante"
              subtitle="Seu primeiro contato com a horta"
              issueNumber={9}
              desireCode="D09"
              assignees={['@paulo-junior360', '@jostudent007']}
              summary="Formulário/questionário padrão de entrada para novos visitantes com validação de campos obrigatórios e aviso sobre menores de idade."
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
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </HortaProvider>
  );
}

export default App;
