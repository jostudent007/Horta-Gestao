import { useMemo, useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHorta } from '../context/HortaContext';

export function NewTaskPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { data, communityPeople, addTask, showToast } = useHorta();
  const { currentUser, permissions } = useAuth();

  const upcomingEvents = useMemo(
    () => data.events.filter((e) => e.status !== 'Concluída'),
    [data.events],
  );
  const teamOptions = useMemo(
    () => communityPeople.filter((p) => !p.roles.includes('Visitante')),
    [communityPeople],
  );

  const defaultEventId =
    upcomingEvents.find((e) => e.id === eventId)?.id ??
    upcomingEvents[0]?.id ??
    data.events[0]?.id ??
    'ev-24';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedEventId, setSelectedEventId] = useState(defaultEventId);
  const [assigneeId, setAssigneeId] = useState('');

  if (!permissions.canCreateTasks) {
    return (
      <div className="space-y-4 animate-view">
        <button
          type="button"
          onClick={() => navigate(`/agenda/${defaultEventId}`)}
          className="min-h-[36px] text-xs font-semibold text-forest flex items-center gap-1 hover:underline"
        >
          <span>←</span>
          <span>Voltar para a visita</span>
        </button>

        <section className="bg-white border border-line rounded-[20px] p-5 space-y-3 text-center">
          <div className="w-11 h-11 rounded-2xl bg-warn-bg border border-warn-border text-warn-text mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-lg font-extrabold text-ink">
            Acesso restrito · Criação de tarefas
          </h1>
          <p className="text-xs text-ink-muted leading-relaxed">
            Pela hierarquia da horta (D06), apenas a <strong>Coordenação</strong> ou quem exerce a
            função de <strong>Técnico</strong> pode cadastrar novas tarefas.
          </p>
          <button
            type="button"
            onClick={() => navigate(`/agenda/${defaultEventId}`)}
            className="w-full min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold"
          >
            Voltar para Detalhes da visita
          </button>
        </section>
      </div>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const person = teamOptions.find((p) => p.id === assigneeId);
    if (!title.trim() || !description.trim() || !person) return;

    const delegator = currentUser
      ? `${currentUser.name} · ${currentUser.roles[0]}`
      : 'Gabriel · Bolsista';

    addTask({
      eventId: selectedEventId,
      title: title.trim(),
      description: description.trim(),
      delegator,
      assignee: `${person.name} · ${person.roles[0]}`,
      assigneePersonId: person.id,
    });

    showToast('Nova tarefa adicionada ao planejamento da visita.');
    navigate(`/agenda/${selectedEventId}`);
  };

  return (
    <div className="space-y-4 animate-view">
      <button
        type="button"
        onClick={() => navigate(`/agenda/${defaultEventId}`)}
        className="min-h-[36px] text-xs font-semibold text-forest flex items-center gap-1 hover:underline"
      >
        <span>←</span>
        <span>Criação de tarefas</span>
      </button>

      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Nova tarefa</h1>
        <p className="text-xs text-ink-muted mt-0.5">
          Organize o trabalho da equipe para a próxima atividade.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-line rounded-[20px] p-4 space-y-4 shadow-2xs"
      >
        <div className="flex items-center justify-between border-b border-line pb-2.5">
          <span className="text-xs font-bold text-ink">Detalhes da tarefa</span>
          <span className="text-[11px] text-ink-subtle">* Campos obrigatórios</span>
        </div>

        <div>
          <label htmlFor="task-title" className="block text-xs font-semibold text-ink mb-1.5">
            Título da tarefa *
          </label>
          <input
            id="task-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex.: preparar os canteiros"
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest"
          />
        </div>

        <div>
          <label htmlFor="task-desc" className="block text-xs font-semibold text-ink mb-1.5">
            Descrição *
          </label>
          <textarea
            id="task-desc"
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descreva o que precisa ser feito e os materiais necessários."
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest resize-none"
          />
        </div>

        <div>
          <label htmlFor="task-visit" className="block text-xs font-semibold text-ink mb-1.5">
            Visita ou atividade *
          </label>
          <select
            id="task-visit"
            required
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
          >
            {upcomingEvents.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title} · {ev.dateLabel} {ev.time}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="task-assignee" className="block text-xs font-semibold text-ink mb-1.5">
            Responsável pela execução *
          </label>
          <select
            id="task-assignee"
            required
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
          >
            <option value="">Selecione uma pessoa</option>
            {teamOptions.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} · {person.roles[0]}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => navigate(`/agenda/${defaultEventId}`)}
            className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition"
          >
            Criar tarefa
          </button>
        </div>
      </form>
    </div>
  );
}
