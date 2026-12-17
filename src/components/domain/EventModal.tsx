import { useEffect, useState, type FormEvent } from 'react';
import type { NewEventInput } from '../../context/HortaContext';
import type { EventMonth, HortaEvent } from '../../types';
import { BottomSheet } from '../ui/BottomSheet';

interface EventModalProps {
  isOpen: boolean;
  editingEvent: HortaEvent | null;
  onClose: () => void;
  onSave: (input: NewEventInput, editingId?: string) => void;
}

export function EventModal({ isOpen, editingEvent, onClose, onSave }: EventModalProps) {
  const [title, setTitle] = useState('');
  const [day, setDay] = useState(28);
  const [month, setMonth] = useState<EventMonth>('NOV');
  const [time, setTime] = useState('08h30–11h30');
  const [publico, setPublico] = useState('Turma universitária');

  useEffect(() => {
    if (!isOpen) return;
    if (editingEvent) {
      setTitle(editingEvent.title);
      setDay(editingEvent.day);
      setMonth(editingEvent.month);
      setTime(editingEvent.time);
      setPublico(editingEvent.publico);
    } else {
      setTitle('Visita de turma universitária');
      setDay(28);
      setMonth('NOV');
      setTime('08h30–11h30');
      setPublico('Turma universitária');
    }
  }, [isOpen, editingEvent]);

  const maxDay = month === 'DEZ' ? 31 : 30;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave(
      {
        title: title.trim(),
        day: Math.min(maxDay, Math.max(1, Number(day) || 28)),
        month,
        time: time.trim() || '08h30–11h30',
        publico: publico.trim() || 'Comunidade',
      },
      editingEvent?.id,
    );
    onClose();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel={editingEvent ? 'Editar evento' : 'Planejar evento'}
    >
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-forest">
          Horta Comunitária · UFRN
        </p>
        <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">
          {editingEvent ? 'Editar evento' : 'Planejar evento'}
        </h3>
        <p className="text-xs text-ink-muted">Coordenação / Técnico</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="mod-ev-title" className="block text-xs font-semibold text-ink mb-1">
            Título da atividade
          </label>
          <input
            id="mod-ev-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label htmlFor="mod-ev-month" className="block text-xs font-semibold text-ink mb-1">
              Mês (2026)
            </label>
            <select
              id="mod-ev-month"
              value={month}
              onChange={(e) => setMonth(e.target.value as EventMonth)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
            >
              <option value="NOV">Novembro</option>
              <option value="DEZ">Dezembro</option>
            </select>
          </div>

          <div>
            <label htmlFor="mod-ev-day" className="block text-xs font-semibold text-ink mb-1">
              Dia ({month === 'DEZ' ? 'Dez' : 'Nov'} 2026)
            </label>
            <input
              id="mod-ev-day"
              type="number"
              min={1}
              max={maxDay}
              required
              value={day}
              onChange={(e) => setDay(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
            />
          </div>
        </div>

        <div>
          <label htmlFor="mod-ev-time" className="block text-xs font-semibold text-ink mb-1">
            Horário
          </label>
          <input
            id="mod-ev-time"
            type="text"
            required
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
          />
        </div>

        <div>
          <label htmlFor="mod-ev-public" className="block text-xs font-semibold text-ink mb-1">
            Público previsto
          </label>
          <input
            id="mod-ev-public"
            type="text"
            value={publico}
            onChange={(e) => setPublico(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
          />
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
            Salvar evento
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
