import { useMemo, useState } from 'react';
import { Lock } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { DelegateTaskModal } from '../components/domain/DelegateTaskModal';
import { EventModal } from '../components/domain/EventModal';
import { BottomSheet } from '../components/ui/BottomSheet';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useHorta, type NewEventInput } from '../context/HortaContext';

type InfoModal = 'divulgar' | 'presencas' | 'diarios' | null;

export function VisitDetailsPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const {
    data,
    communityPeople,
    getFeaturedEvent,
    updateEvent,
    cycleTaskStatus,
    delegateTask,
    showToast,
  } = useHorta();
  const { currentUser, permissions } = useAuth();

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [delegateModalOpen, setDelegateModalOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModal>(null);
  const [onlyMine, setOnlyMine] = useState(false);

  const event = useMemo(
    () => data.events.find((e) => e.id === eventId) ?? getFeaturedEvent(),
    [data.events, eventId, getFeaturedEvent],
  );

  const eventTasks = useMemo(() => {
    const exact = data.tasks.filter((t) => t.eventId === event.id);
    return exact.length > 0 ? exact : event.featured ? data.tasks : [];
  }, [data.tasks, event.id, event.featured]);

  const isMyTask = (assignee: string, assigneePersonId?: string) => {
    if (!currentUser) return false;
    return (
      assigneePersonId === currentUser.id ||
      assignee.toLowerCase().startsWith(currentUser.name.toLowerCase())
    );
  };

  const myTasksCount = useMemo(
    () => eventTasks.filter((t) => isMyTask(t.assignee, t.assigneePersonId)).length,
    [eventTasks, currentUser],
  );

  const visibleTasks = useMemo(
    () => (onlyMine ? eventTasks.filter((t) => isMyTask(t.assignee, t.assigneePersonId)) : eventTasks),
    [eventTasks, onlyMine, currentUser],
  );

  const uniqueAssignees = useMemo(
    () => new Set(eventTasks.map((t) => t.assignee.split(' · ')[0])).size,
    [eventTasks],
  );

  const teamMembers = useMemo(
    () => communityPeople.filter((p) => !p.roles.includes('Visitante')),
    [communityPeople],
  );

  const handleSaveEvent = (input: NewEventInput) => {
    updateEvent(event.id, input);
    showToast('Evento atualizado com sucesso.');
  };

  const handleConfirmDelegation = (
    taskId: string,
    assigneeLabel: string,
    assigneePersonId?: string,
  ) => {
    const delegator = currentUser
      ? `${currentUser.name} · ${currentUser.roles[0]}`
      : 'Gabriel · Bolsista';
    delegateTask(taskId, assigneeLabel, delegator, assigneePersonId);
    showToast('Delegação atualizada com sucesso.');
  };

  const handleCycleStatus = (taskId: string) => {
    if (!permissions.canUpdateTaskStatus) {
      showToast('Apenas a equipe operacional pode alterar o status das tarefas.');
      return;
    }
    const nextStatus = cycleTaskStatus(taskId);
    if (nextStatus) {
      showToast(`Status atualizado para "${nextStatus}".`);
    }
  };

  return (
    <div className="space-y-4 animate-view">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/agenda')}
          className="min-h-[36px] text-xs font-semibold text-forest flex items-center gap-1 hover:underline"
        >
          <span>←</span>
          <span>Calendário</span>
        </button>
        <StatusBadge status={event.status} />
      </div>

      {/* Cabeçalho do evento */}
      <section className="bg-white border border-line rounded-[20px] p-4 shadow-2xs space-y-3">
        <div>
          <h1 className="font-display text-xl font-extrabold text-ink leading-snug">
            {event.title}
          </h1>
          <p className="text-xs text-ink-muted mt-1.5 font-medium">
            {event.dateLabel} · {event.time}
          </p>
          <p className="text-xs text-ink-muted">{event.local}</p>
          <p className="text-xs font-semibold text-forest mt-2">
            {uniqueAssignees} {uniqueAssignees === 1 ? 'responsável' : 'responsáveis'} /{' '}
            {eventTasks.length} {eventTasks.length === 1 ? 'tarefa prevista' : 'tarefas previstas'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          {permissions.canManageEvents ? (
            <button
              type="button"
              onClick={() => setEditModalOpen(true)}
              className="min-h-[44px] px-3 rounded-xl bg-cream border border-line text-xs font-semibold text-ink hover:bg-sage-soft active:scale-95 transition"
            >
              Editar
            </button>
          ) : (
            <div className="min-h-[44px] px-3 rounded-xl bg-cream border border-line text-[11px] font-medium text-ink-subtle flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Coordenação</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => setInfoModal('divulgar')}
            className="min-h-[44px] px-3 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition"
          >
            Divulgar
          </button>
        </div>
      </section>

      {/* Sub-abas internas */}
      <div className="grid grid-cols-3 gap-1 bg-white border border-line rounded-2xl p-1.5">
        <button
          type="button"
          className="min-h-[40px] px-2 rounded-xl bg-sage text-forest text-xs font-bold"
        >
          Tarefas
        </button>
        <button
          type="button"
          onClick={() => setInfoModal('presencas')}
          className="min-h-[40px] px-2 rounded-xl text-ink-muted hover:bg-cream text-xs font-semibold transition"
        >
          Presenças
        </button>
        <button
          type="button"
          onClick={() => setInfoModal('diarios')}
          className="min-h-[40px] px-2 rounded-xl text-ink-muted hover:bg-cream text-xs font-semibold transition leading-tight"
        >
          Relatórios anteriores
        </button>
      </div>

      {/* Cabeçalho e ações da lista de tarefas (D06 / D07) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display font-bold text-base text-ink">
            Todas as tarefas ({eventTasks.length})
          </h2>
          {myTasksCount > 0 ? (
            <button
              type="button"
              onClick={() => setOnlyMine((prev) => !prev)}
              className={`min-h-[32px] px-3 rounded-full text-[11px] font-semibold border transition ${
                onlyMine
                  ? 'bg-forest text-white border-forest'
                  : 'bg-sage-soft text-forest border-sage-border'
              }`}
            >
              Minhas ({myTasksCount})
            </button>
          ) : (
            <span className="text-[11px] text-ink-muted">
              {permissions.canUpdateTaskStatus ? 'Toque no status' : 'Somente leitura'}
            </span>
          )}
        </div>

        {(permissions.canDelegateTasks || permissions.canCreateTasks) && (
          <div className="grid grid-cols-2 gap-2.5">
            {permissions.canDelegateTasks ? (
              <button
                type="button"
                disabled={eventTasks.length === 0}
                onClick={() => setDelegateModalOpen(true)}
                className="min-h-[44px] px-3 rounded-xl bg-white border border-line text-xs font-semibold text-ink hover:border-forest/40 active:scale-95 transition disabled:opacity-50"
              >
                Delegar tarefa
              </button>
            ) : (
              <div className="min-h-[44px] px-3 rounded-xl bg-cream border border-line text-[11px] text-ink-subtle flex items-center justify-center">
                Bolsista delega
              </div>
            )}

            {permissions.canCreateTasks ? (
              <button
                type="button"
                onClick={() => navigate(`/agenda/${event.id}/nova-tarefa`)}
                className="min-h-[44px] px-3 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition"
              >
                + Nova tarefa
              </button>
            ) : (
              <div className="min-h-[44px] px-3 rounded-xl bg-cream border border-line text-[11px] text-ink-subtle flex items-center justify-center">
                Técnico define
              </div>
            )}
          </div>
        )}

        {!permissions.canDelegateTasks && !permissions.canCreateTasks && (
          <div className="bg-cream border border-line rounded-xl px-3.5 py-2.5 text-[11px] text-ink-muted">
            Fluxo D06: <strong>Técnico</strong> define demandas → <strong>Bolsista</strong> delega
            → <strong>Voluntário</strong> executa.
          </div>
        )}
      </div>

      {/* Lista de tarefas */}
      {visibleTasks.length === 0 ? (
        <div className="bg-white border border-line rounded-2xl p-6 text-center space-y-2">
          <p className="text-sm font-semibold text-ink">Nenhuma tarefa registrada para esta visita</p>
          <p className="text-xs text-ink-muted">
            {permissions.canCreateTasks
              ? 'Use o botão "+ Nova tarefa" para cadastrar as demandas desta atividade.'
              : 'As tarefas definidas pelo Técnico aparecerão aqui.'}
          </p>
        </div>
      ) : (
        <section className="space-y-2.5">
          {visibleTasks.map((task) => {
            const mine = isMyTask(task.assignee, task.assigneePersonId);
            return (
              <div
                key={task.id}
                className={`bg-white border rounded-2xl p-4 space-y-3 shadow-2xs ${
                  mine ? 'border-forest/45 ring-1 ring-forest/15' : 'border-line'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    {mine && (
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-sage text-forest px-2 py-0.5 rounded-full">
                        Sua tarefa
                      </span>
                    )}
                    <p className="font-semibold text-sm text-ink leading-snug">{task.title}</p>
                    {task.description && (
                      <p className="text-xs text-ink-muted leading-relaxed">{task.description}</p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCycleStatus(task.id)}
                    title={
                      permissions.canUpdateTaskStatus
                        ? 'Alterar status da tarefa'
                        : 'Status da tarefa'
                    }
                    className="shrink-0 min-h-[32px] flex items-center active:scale-95 transition"
                  >
                    <StatusBadge status={task.status} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-line/70 text-xs">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                      Delegação
                    </p>
                    <p className="font-medium text-ink mt-0.5">{task.delegator}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
                      Responsável
                    </p>
                    <p className="font-medium text-ink mt-0.5">{task.assignee}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Modais */}
      <EventModal
        isOpen={editModalOpen}
        editingEvent={event}
        onClose={() => setEditModalOpen(false)}
        onSave={handleSaveEvent}
      />

      <DelegateTaskModal
        isOpen={delegateModalOpen}
        tasks={eventTasks}
        teamMembers={teamMembers}
        delegatorLabel={
          currentUser ? `${currentUser.name} · ${currentUser.roles[0]}` : 'Gabriel · Bolsista'
        }
        eventDateLabel={event.dateLabel}
        onClose={() => setDelegateModalOpen(false)}
        onConfirm={handleConfirmDelegation}
      />

      <BottomSheet
        isOpen={infoModal === 'divulgar'}
        onClose={() => setInfoModal(null)}
        ariaLabel="Prévia da divulgação"
      >
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-forest">
            Marketing e comunicação · D12
          </p>
          <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">
            Prévia da divulgação
          </h3>
        </div>
        <div className="bg-forest text-white rounded-2xl p-4 space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-sage">
            Horta Comunitária · UFRN
          </span>
          <p className="font-display font-bold text-base">{event.title}</p>
          <p className="text-xs text-sage/90">
            {event.dateLabel} · {event.time}
          </p>
          <p className="text-xs text-white/80">
            {event.local} · {event.category}.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setInfoModal(null)}
            className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              setInfoModal(null);
              showToast('Prévia de divulgação copiada/compartilhada (simulação).');
            }}
            className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold"
          >
            Simular compartilhamento
          </button>
        </div>
      </BottomSheet>

      <BottomSheet
        isOpen={infoModal === 'presencas'}
        onClose={() => setInfoModal(null)}
        ariaLabel="Chamada da próxima visita"
      >
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-forest">
            {event.dateLabel} · {event.status}
          </p>
          <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">
            Chamada da próxima visita
          </h3>
        </div>
        <p className="text-xs text-ink-muted leading-relaxed">
          A chamada será realizada pelos voluntários durante a atividade. Bolsistas, voluntários,
          participantes e visitantes têm suas presenças registradas por evento.
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setInfoModal(null)}
            className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              setInfoModal(null);
              navigate('/presencas');
            }}
            className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold"
          >
            Ver módulo Presenças
          </button>
        </div>
      </BottomSheet>

      <BottomSheet
        isOpen={infoModal === 'diarios'}
        onClose={() => setInfoModal(null)}
        ariaLabel="Diário da próxima visita"
      >
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-forest">
            {event.dateLabel} · {event.status}
          </p>
          <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">
            Diário da próxima visita
          </h3>
        </div>
        <p className="text-xs text-ink-muted leading-relaxed">
          O diário registra as atividades ao fim do dia. Esta visita ainda está programada. Consulte
          os relatórios das atividades anteriores para conhecer o fluxo de preenchimento.
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setInfoModal(null)}
            className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              setInfoModal(null);
              navigate('/relatorios');
            }}
            className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold"
          >
            Ver módulo Relatórios
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
