import { useEffect, useState, type FormEvent } from 'react';
import type { Person, Task } from '../../types';
import { BottomSheet } from '../ui/BottomSheet';

interface DelegateTaskModalProps {
  isOpen: boolean;
  tasks: Task[];
  teamMembers: Person[];
  delegatorLabel: string;
  eventDateLabel: string;
  onClose: () => void;
  onConfirm: (taskId: string, assigneeLabel: string, assigneePersonId?: string) => void;
}

export function DelegateTaskModal({
  isOpen,
  tasks,
  teamMembers,
  delegatorLabel,
  eventDateLabel,
  onClose,
  onConfirm,
}: DelegateTaskModalProps) {
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [selectedPersonId, setSelectedPersonId] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setSelectedTaskId(tasks[0]?.id ?? '');
    setSelectedPersonId(teamMembers[0]?.id ?? '');
  }, [isOpen, tasks, teamMembers]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId || !selectedPersonId) return;
    const targetPerson = teamMembers.find((p) => p.id === selectedPersonId);
    if (!targetPerson) return;
    const label = `${targetPerson.name} · ${targetPerson.roles[0]}`;
    onConfirm(selectedTaskId, label, targetPerson.id);
    onClose();
  };

  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} ariaLabel="Delegar tarefa">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-forest">
          Técnico define · Bolsista delega · D06
        </p>
        <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">Delegar tarefa</h3>
        <p className="text-xs text-ink-muted">
          Evento: {eventDateLabel} · Delegação: {delegatorLabel}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="del-task" className="block text-xs font-semibold text-ink mb-1">
            Tarefa já definida
          </label>
          <select
            id="del-task"
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
          >
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="del-person" className="block text-xs font-semibold text-ink mb-1">
            Responsável pela execução
          </label>
          <select
            id="del-person"
            value={selectedPersonId}
            onChange={(e) => setSelectedPersonId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
          >
            {teamMembers.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} · {person.roles[0]}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition"
          >
            Confirmar delegação
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
