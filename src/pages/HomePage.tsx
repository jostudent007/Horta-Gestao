import { useMemo, useState } from 'react';
import { CheckSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RevalidationModal } from '../components/domain/RevalidationModal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useHorta } from '../context/HortaContext';

export function HomePage() {
  const {
    data,
    communityPeople,
    getFeaturedEvent,
    revalidateAllPending,
    revalidatePerson,
    showToast,
  } = useHorta();
  const { currentUser, permissions } = useAuth();
  const navigate = useNavigate();

  const [revalModalOpen, setRevalModalOpen] = useState(false);

  const featured = getFeaturedEvent();
  const novCount = String(data.events.filter((e) => e.month === 'NOV').length).padStart(2, '0');
  const activePeople = 22 + communityPeople.length;
  const openTasks = String(data.tasks.filter((t) => t.status !== 'Concluída').length).padStart(
    2,
    '0',
  );
  const pendingReports = String(
    data.reports.filter((r) => r.status !== 'Enviado').length,
  ).padStart(2, '0');

  const pendingInList = communityPeople.filter((p) => p.status === 'A revalidar').length;
  const revalidateCount = String(pendingInList > 0 ? 4 + pendingInList : 0).padStart(2, '0');
  const multiRoleCount = String(
    Math.max(communityPeople.filter((p) => p.roles.length > 1).length, 2),
  ).padStart(2, '0');

  const upcomingEvents = useMemo(() => {
    const monthRank = { NOV: 0, DEZ: 1 } as const;
    return data.events
      .filter((e) => e.status !== 'Concluída')
      .sort((a, b) => monthRank[a.month] - monthRank[b.month] || a.day - b.day)
      .slice(0, 4);
  }, [data.events]);

  const scheduledCount = useMemo(
    () => data.events.filter((e) => e.status !== 'Concluída').length,
    [data.events],
  );

  const myOpenTasks = useMemo(() => {
    if (!currentUser) return [];
    return data.tasks.filter(
      (t) =>
        t.status !== 'Concluída' &&
        (t.assigneePersonId === currentUser.id ||
          t.assignee.toLowerCase().startsWith(currentUser.name.toLowerCase())),
    );
  }, [currentUser, data.tasks]);

  const myTasksCount = myOpenTasks.length;
  const myTaskTargetEvent = useMemo(() => {
    const targetId = myOpenTasks[0]?.eventId;
    return (targetId ? data.events.find((e) => e.id === targetId) : null) ?? featured;
  }, [myOpenTasks, data.events, featured]);

  const latestGeneralNotice = data.messages.geral[0] ?? null;

  const handleConfirmRevalidation = () => {
    if (permissions.canRevalidateOthers) {
      revalidateAllPending();
      showToast(`Revalidação semestral ${data.semester} confirmada.`);
    } else if (currentUser) {
      revalidatePerson(currentUser.id);
      showToast(`Vínculo de ${currentUser.name} confirmado em ${data.semester}.`);
    }
    setRevalModalOpen(false);
  };

  return (
    <div className="space-y-5 animate-view">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-forest">
          O semestre em um só lugar
        </p>
        <h1 className="font-display text-2xl font-extrabold text-ink mt-0.5">Visão geral</h1>
      </div>

      {/* Card de destaque verde-floresta */}
      <section className="bg-forest text-white rounded-[20px] p-5 shadow-md relative overflow-hidden">
        <div className="absolute -right-6 -top-6 w-28 h-28 rounded-full bg-white/5 pointer-events-none" />
        <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-white/15 text-sage px-2.5 py-1 rounded-full">
          Próxima visita
        </span>
        <h2 className="font-display text-xl font-bold mt-2.5 leading-snug">{featured.title}</h2>
        <p className="text-xs text-sage/90 mt-1.5 font-medium">
          {String(featured.day).padStart(2, '0')} {featured.month.toLowerCase()} · {featured.time}
        </p>
        <p className="text-xs text-white/75 mt-0.5">{featured.local}</p>
        <button
          type="button"
          onClick={() => navigate(`/agenda/${featured.id}`)}
          className="mt-4 w-full min-h-[44px] py-3 px-4 rounded-xl bg-sage text-forest font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-white active:scale-[0.99] transition shadow-xs"
        >
          <span>Ver próxima visita</span>
          <span>→</span>
        </button>
      </section>

      {/* Destaque individualizado de tarefas (D07) quando o usuário logado tem tarefas atribuídas */}
      {myTasksCount > 0 && currentUser && (
        <button
          type="button"
          onClick={() => navigate(`/agenda/${myTaskTargetEvent.id}`)}
          className="w-full bg-sage-soft border border-sage-border rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left hover:bg-sage active:scale-[0.99] transition"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-forest text-white flex items-center justify-center shrink-0">
              <CheckSquare className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-forest">
                Você tem {myTasksCount}{' '}
                {myTasksCount === 1 ? 'tarefa atribuída' : 'tarefas atribuídas'}
              </p>
              <p className="text-[11px] text-ink-muted truncate">
                {myTaskTargetEvent.title} ({myTaskTargetEvent.dateLabel}) · Toque para acompanhar
              </p>
            </div>
          </div>
          <span className="text-forest text-sm font-bold shrink-0">→</span>
        </button>
      )}

      {/* Grade 2x2 de Indicadores */}
      <section className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => navigate('/agenda')}
          className="bg-white border border-line rounded-2xl p-4 text-left hover:border-forest/30 active:scale-[0.98] transition shadow-2xs"
        >
          <p className="text-[11px] font-semibold text-ink-muted leading-tight">
            Atividades neste mês
          </p>
          <p className="font-display text-2xl font-extrabold text-ink mt-2">{novCount}</p>
          <p className="text-[11px] text-forest font-medium mt-1">
            {scheduledCount} {scheduledCount === 1 ? 'programada' : 'programadas'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/pessoas')}
          className="bg-white border border-line rounded-2xl p-4 text-left hover:border-forest/30 active:scale-[0.98] transition shadow-2xs"
        >
          <p className="text-[11px] font-semibold text-ink-muted leading-tight">Pessoas ativas</p>
          <p className="font-display text-2xl font-extrabold text-ink mt-2">{activePeople}</p>
          <p className="text-[11px] text-forest font-medium mt-1">6 papéis</p>
        </button>

        <button
          type="button"
          onClick={() => navigate(`/agenda/${featured.id}`)}
          className="bg-white border border-line rounded-2xl p-4 text-left hover:border-forest/30 active:scale-[0.98] transition shadow-2xs"
        >
          <p className="text-[11px] font-semibold text-ink-muted leading-tight">
            Tarefas em aberto
          </p>
          <p className="font-display text-2xl font-extrabold text-ink mt-2">{openTasks}</p>
          <p className="text-[11px] text-ink-muted font-medium mt-1">Próxima visita</p>
        </button>

        <button
          type="button"
          onClick={() => navigate('/relatorios')}
          className="bg-white border border-line rounded-2xl p-4 text-left hover:border-forest/30 active:scale-[0.98] transition shadow-2xs"
        >
          <p className="text-[11px] font-semibold text-ink-muted leading-tight">
            Relatórios pendentes
          </p>
          <p className="font-display text-2xl font-extrabold text-ink mt-2">{pendingReports}</p>
          <p className="text-[11px] text-warn-text font-medium mt-1">Aguardando envio</p>
        </button>
      </section>

      {/* Na agenda */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-ink">Na agenda</h3>
          <button
            type="button"
            onClick={() => navigate('/agenda')}
            className="min-h-[36px] text-xs font-semibold text-forest hover:underline"
          >
            Ver calendário →
          </button>
        </div>

        <div className="space-y-2.5">
          {upcomingEvents.map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() =>
                ev.id === featured.id
                  ? navigate(`/agenda/${ev.id}`)
                  : navigate('/agenda', { state: { selectedDay: ev.day, month: ev.month } })
              }
              className="w-full bg-white border border-line rounded-2xl p-3.5 flex items-center gap-3.5 text-left hover:border-forest/30 active:scale-[0.99] transition"
            >
              <div
                className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0 ${
                  ev.featured ? 'bg-forest text-white' : 'bg-sage-soft text-forest'
                }`}
              >
                <span className="font-display text-base font-extrabold leading-none">
                  {String(ev.day).padStart(2, '0')}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider mt-0.5">
                  {ev.month}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-ink truncate">{ev.title}</p>
                <p className="text-xs text-ink-muted mt-0.5">
                  {ev.time} · {ev.category}
                </p>
                <div className="mt-1.5">
                  <StatusBadge status={ev.status} />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Precisam da sua atenção */}
      <section className="space-y-3">
        <h3 className="font-display font-bold text-base text-ink">Precisam da sua atenção</h3>
        <div className="bg-white border border-line rounded-2xl divide-y divide-line overflow-hidden">
          <button
            type="button"
            onClick={() =>
              permissions.canRevalidateOthers || permissions.needsRevalidation
                ? setRevalModalOpen(true)
                : navigate('/pessoas')
            }
            className="w-full min-h-[60px] p-3.5 flex items-center gap-3 text-left hover:bg-cream/60 transition"
          >
            <span className="w-9 h-9 rounded-xl bg-warn-bg text-warn-text border border-warn-border font-display font-extrabold text-sm flex items-center justify-center shrink-0">
              {revalidateCount}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ink">Vínculos aguardando revalidação</p>
              <p className="text-xs text-ink-muted">
                {permissions.canRevalidateOthers
                  ? 'Revisar permanência na equipe'
                  : permissions.needsRevalidation
                    ? 'Confirmar sua permanência no semestre'
                    : 'Consultar situação dos vínculos'}
              </p>
            </div>
            <span className="text-ink-subtle text-sm">→</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/relatorios')}
            className="w-full min-h-[60px] p-3.5 flex items-center gap-3 text-left hover:bg-cream/60 transition"
          >
            <span className="w-9 h-9 rounded-xl bg-warn-bg text-warn-text border border-warn-border font-display font-extrabold text-sm flex items-center justify-center shrink-0">
              {pendingReports}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ink">Relatórios após as visitas</p>
              <p className="text-xs text-ink-muted">Acompanhar entregas pendentes</p>
            </div>
            <span className="text-ink-subtle text-sm">→</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/pessoas')}
            className="w-full min-h-[60px] p-3.5 flex items-center gap-3 text-left hover:bg-cream/60 transition"
          >
            <span className="w-9 h-9 rounded-xl bg-sage text-forest font-display font-extrabold text-sm flex items-center justify-center shrink-0">
              {multiRoleCount}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-ink">Pessoas com mais de um papel</p>
              <p className="text-xs text-ink-muted">Revisar atribuições acumuladas</p>
            </div>
            <span className="text-ink-subtle text-sm">→</span>
          </button>
        </div>
      </section>

      {/* Da comunidade · Aviso Geral */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-base text-ink">Da comunidade</h3>
          <button
            type="button"
            onClick={() => navigate('/comunicacao')}
            className="min-h-[36px] text-xs font-semibold text-forest hover:underline"
          >
            Abrir canais →
          </button>
        </div>
        <button
          type="button"
          onClick={() => navigate('/comunicacao')}
          className="w-full bg-white border border-line rounded-2xl p-4 text-left hover:border-forest/30 transition"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider bg-sage text-forest px-2.5 py-0.5 rounded-full">
              Aviso geral
            </span>
            <span className="text-[11px] text-ink-muted">
              {latestGeneralNotice
                ? `${latestGeneralNotice.author} · ${latestGeneralNotice.time}`
                : 'Coordenação · hoje, 09h'}
            </span>
          </div>
          <p className="font-semibold text-sm text-ink mt-2">
            {latestGeneralNotice?.title ?? 'Organização das visitas de novembro'}
          </p>
          <p className="text-xs text-ink-muted mt-1 leading-relaxed">
            {latestGeneralNotice?.body ??
              'Confira o calendário e confirme suas responsabilidades antes de cada atividade.'}
          </p>
        </button>
      </section>

      <RevalidationModal
        isOpen={revalModalOpen}
        onClose={() => setRevalModalOpen(false)}
        semester={data.semester}
        targetName={currentUser?.name}
        isCoordinatorAction={permissions.canRevalidateOthers}
        onConfirm={handleConfirmRevalidation}
      />
    </div>
  );
}
