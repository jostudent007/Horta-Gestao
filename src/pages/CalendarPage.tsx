import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { EventModal } from '../components/domain/EventModal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useHorta, type NewEventInput } from '../context/HortaContext';

const WEEKDAYS = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'] as const;

interface CalendarNavState {
  selectedDay?: number;
  month?: 'NOV' | 'DEZ';
}

export function CalendarPage() {
  const { data, addEvent, updateEvent, showToast } = useHorta();
  const { permissions } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const navState = (location.state as CalendarNavState | null) ?? null;

  const [mode, setMode] = useState<'mes' | 'semestre'>(
    navState?.month === 'DEZ' ? 'semestre' : 'mes',
  );
  const [selectedDay, setSelectedDay] = useState<number | null>(
    navState?.month === 'NOV' && navState.selectedDay ? navState.selectedDay : 24,
  );
  const [eventModalOpen, setEventModalOpen] = useState(false);

  const novEvents = useMemo(
    () => data.events.filter((e) => e.month === 'NOV').sort((a, b) => a.day - b.day),
    [data.events],
  );
  const dezEvents = useMemo(
    () => data.events.filter((e) => e.month === 'DEZ').sort((a, b) => a.day - b.day),
    [data.events],
  );
  const eventDays = useMemo(() => new Set(novEvents.map((e) => e.day)), [novEvents]);

  // Novembro de 2026 começa no Domingo (SEG=0 ... DOM=6 -> 6 slots vazios antes do dia 1)
  const calendarCells = useMemo<(number | null)[]>(
    () => [...Array(6).fill(null), ...Array.from({ length: 30 }, (_, i) => i + 1)],
    [],
  );

  const selectedDayEvents = useMemo(
    () => (selectedDay ? novEvents.filter((e) => e.day === selectedDay) : []),
    [novEvents, selectedDay],
  );

  const handleSaveEvent = (input: NewEventInput, editingId?: string) => {
    if (editingId) {
      updateEvent(editingId, input);
      showToast('Evento atualizado no calendário.');
    } else {
      const created = addEvent(input);
      if (created.month === 'DEZ') {
        setMode('semestre');
      } else {
        setSelectedDay(created.day);
        setMode('mes');
      }
      showToast('Novo evento adicionado ao calendário.');
    }
  };

  return (
    <div className="space-y-4 animate-view">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Calendário</h1>
        <p className="text-xs font-medium text-ink-muted mt-0.5">
          Novembro de 2026 · Semestre {data.semester}
        </p>
      </div>

      {/* Controles: Mês / Semestre + Novo evento */}
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex bg-white border border-line rounded-xl p-1">
          <button
            type="button"
            onClick={() => setMode('mes')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              mode === 'mes' ? 'bg-sage text-forest' : 'text-ink-muted'
            }`}
          >
            Mês
          </button>
          <button
            type="button"
            onClick={() => setMode('semestre')}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
              mode === 'semestre' ? 'bg-sage text-forest' : 'text-ink-muted'
            }`}
          >
            Semestre
          </button>
        </div>

        {permissions.canManageEvents && (
          <button
            type="button"
            onClick={() => setEventModalOpen(true)}
            className="min-h-[44px] px-4 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition shadow-xs"
          >
            + Novo evento
          </button>
        )}
      </div>

      {mode === 'mes' ? (
        <>
          {/* Grade Mensal de Novembro de 2026 */}
          <section className="bg-white border border-line rounded-[20px] p-4 shadow-2xs">
            <div className="grid grid-cols-7 text-center mb-2">
              {WEEKDAYS.map((d) => (
                <span key={d} className="text-[10px] font-bold text-ink-subtle tracking-wider py-1">
                  {d}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1.5 text-center">
              {calendarCells.map((day, idx) => {
                if (!day) return <div key={`empty-${idx}`} />;
                const hasEvent = eventDays.has(day);
                const isFeatured = day === 24;
                const isSelected = day === selectedDay;

                let btnClass = 'text-ink hover:bg-cream';
                let dotClass = 'bg-forest';

                if (isFeatured) {
                  btnClass = 'bg-forest text-white font-bold shadow-xs';
                  dotClass = 'bg-sage-strong';
                } else if (isSelected) {
                  btnClass = 'bg-sage text-forest font-bold ring-1 ring-forest/30';
                  dotClass = 'bg-forest';
                }

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`mx-auto w-10 h-11 rounded-xl flex flex-col items-center justify-center transition active:scale-95 ${btnClass}`}
                  >
                    <span className="text-xs leading-none">{day}</span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full mt-1 ${hasEvent ? dotClass : 'opacity-0'}`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-[11px] text-ink-muted">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-forest" />
                Com atividade
              </span>
              <span className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded bg-forest text-white text-[10px] font-bold">
                  24
                </span>
                Visita em destaque
              </span>
            </div>
          </section>

          {/* Destaque do dia selecionado */}
          {selectedDayEvents.length > 0 && (
            <section className="bg-sage-soft border border-sage-border rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-forest">
                  Dia {selectedDay} de novembro
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedDay(null)}
                  className="text-[11px] font-semibold text-ink-muted hover:text-ink"
                >
                  Mostrar todos
                </button>
              </div>
              {selectedDayEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white rounded-xl p-3 border border-sage-border/70 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-ink truncate">{ev.title}</p>
                    <p className="text-xs text-ink-muted">
                      {ev.time} · {ev.category}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/agenda/${ev.id}`)}
                    className="shrink-0 min-h-[36px] px-3 py-1.5 rounded-lg bg-forest text-white text-xs font-semibold"
                  >
                    Abrir →
                  </button>
                </div>
              ))}
            </section>
          )}

          {/* Lista Atividades de novembro */}
          <section className="space-y-2.5 pt-1">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-ink">Atividades de novembro</h2>
              <span className="text-xs font-semibold text-ink-muted">
                {novEvents.length} eventos
              </span>
            </div>

            <div className="space-y-2">
              {novEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() =>
                    ev.featured ? navigate(`/agenda/${ev.id}`) : setSelectedDay(ev.day)
                  }
                  className={`w-full bg-white border rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left hover:border-forest/40 transition ${
                    ev.day === selectedDay
                      ? 'border-forest ring-1 ring-forest/20'
                      : 'border-line'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center shrink-0 border border-line ${
                        ev.featured ? 'bg-forest text-white' : 'bg-cream text-forest'
                      }`}
                    >
                      <span className="font-display text-sm font-extrabold leading-none">
                        {String(ev.day).padStart(2, '0')}
                      </span>
                      <span className="text-[9px] font-bold uppercase mt-0.5">{ev.month}</span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-ink truncate">{ev.title}</p>
                      <p className="text-xs text-ink-muted mt-0.5">
                        {ev.time} · {ev.category}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 flex flex-col items-end gap-1">
                    <StatusBadge status={ev.status} />
                    {ev.featured && (
                      <span className="text-[11px] font-semibold text-forest">Planejamento →</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </section>
        </>
      ) : (
        /* Visão Semestral */
        <section className="space-y-3">
          <div className="bg-white border border-line rounded-[20px] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-base text-ink">
                Visão semestral · {data.semester}
              </h2>
              <span className="text-[11px] font-semibold bg-sage text-forest px-2.5 py-0.5 rounded-full">
                {data.events.length} atividades
              </span>
            </div>
            <p className="text-xs text-ink-muted">
              Cadastro de eventos realizado pela Coordenação. Toque em Novembro para explorar a
              grade mensal.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setMode('mes')}
                className="bg-sage-soft border border-sage-border rounded-2xl p-4 text-left hover:border-forest/40 transition"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-forest">Novembro</p>
                <p className="font-display text-2xl font-extrabold text-ink mt-1">
                  {novEvents.length}
                </p>
                <p className="text-xs text-ink-muted mt-0.5">atividades no mês</p>
              </button>

              <div className="bg-cream border border-line rounded-2xl p-4 text-left">
                <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Dezembro
                </p>
                <p className="font-display text-2xl font-extrabold text-ink mt-1">
                  {dezEvents.length}
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  {dezEvents.length === 1 ? 'atividade prevista' : 'atividades previstas'}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-display font-bold text-sm text-ink px-1">
              Próximas atividades do semestre
            </h3>
            {[...novEvents.filter((e) => e.day >= 24), ...dezEvents].map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => navigate(`/agenda/${ev.id}`)}
                className="w-full bg-white border border-line rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left hover:border-forest/40 transition"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-forest uppercase">
                    {String(ev.day).padStart(2, '0')} {ev.month} · {ev.time}
                  </p>
                  <p className="font-semibold text-sm text-ink mt-0.5 truncate">{ev.title}</p>
                </div>
                <div className="shrink-0">
                  <StatusBadge status={ev.status} />
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      <EventModal
        isOpen={eventModalOpen}
        editingEvent={null}
        onClose={() => setEventModalOpen(false)}
        onSave={handleSaveEvent}
      />
    </div>
  );
}
