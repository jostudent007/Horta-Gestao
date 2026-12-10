import { useMemo, useState } from 'react';
import { Award, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '../components/ui/BottomSheet';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useHorta } from '../context/HortaContext';
import type { AttendanceRecord, AttendanceStatus } from '../types';
import { formatUserRoleLabel } from '../utils/permissions';

const STATUS_OPTIONS: {
  value: AttendanceStatus;
  buttonClass: string;
}[] = [
  {
    value: 'Presente',
    buttonClass: 'bg-sage text-forest border border-sage-border',
  },
  {
    value: 'Ausente',
    buttonClass: 'bg-danger-bg border border-danger-border text-danger-text',
  },
  {
    value: 'Pendente',
    buttonClass: 'bg-warn-bg border border-warn-border text-warn-text',
  },
];

export function AttendancePage() {
  const { data, communityPeople, setAttendanceStatus, showToast } = useHorta();
  const { currentUser, permissions } = useAuth();
  const navigate = useNavigate();

  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const defaultHistoryPersonId = useMemo(() => {
    if (!permissions.canRecordAttendance && currentUser) {
      return currentUser.id;
    }
    return 'p5'; // Joadson (04 presenças), fiel ao MVP
  }, [permissions.canRecordAttendance, currentUser]);

  const [selectedHistoryPersonId, setSelectedHistoryPersonId] = useState<string>(
    defaultHistoryPersonId,
  );

  const effectiveHistoryPersonId = permissions.canRecordAttendance
    ? selectedHistoryPersonId
    : currentUser?.id ?? defaultHistoryPersonId;

  const historyPerson = useMemo(
    () =>
      communityPeople.find((p) => p.id === effectiveHistoryPersonId) ??
      communityPeople.find((p) => p.id === 'p5') ??
      communityPeople[0],
    [communityPeople, effectiveHistoryPersonId],
  );

  const historyAttendanceCount = useMemo(() => {
    if (!historyPerson) return 0;
    const base = historyPerson.attendanceCount ?? 0;
    const rec = data.attendance.find((a) => a.personId === historyPerson.id);
    if (!rec) return base;
    // Ajusta dinamicamente caso o status do evento de 17 nov tenha mudado em relação ao seed
    const seedWasPresent = ['p1', 'p2', 'p4', 'p5'].includes(historyPerson.id);
    if (seedWasPresent && rec.status !== 'Presente') return Math.max(0, base - 1);
    if (!seedWasPresent && rec.status === 'Presente') return base + 1;
    return base;
  }, [historyPerson, data.attendance]);

  const presentCount = data.attendance.filter((a) => a.status === 'Presente').length;
  const absentCount = data.attendance.filter((a) => a.status === 'Ausente').length;
  const pendingCount = data.attendance.filter((a) => a.status === 'Pendente').length;

  const visibleAttendance = useMemo(() => {
    if (permissions.canRecordAttendance) return data.attendance;
    if (!currentUser) return [];
    return data.attendance.filter((a) => a.personId === currentUser.id);
  }, [data.attendance, permissions.canRecordAttendance, currentUser]);

  const resolveRoleLabel = (item: AttendanceRecord): string => {
    const person = data.people.find((p) => p.id === item.personId);
    return person ? formatUserRoleLabel(person) : item.role;
  };

  const handleSelectStatus = (status: AttendanceStatus) => {
    if (!editingRecord) return;
    setAttendanceStatus(editingRecord.personId, status);
    showToast(`Presença de ${editingRecord.name} atualizada para "${status}".`);
    setEditingRecord(null);
  };

  return (
    <div className="space-y-4 animate-view">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Presenças</h1>
        <p className="text-xs text-ink-muted mt-0.5">
          Registros de participação e histórico acadêmico.
        </p>
      </div>

      {/* Card do evento */}
      <section className="bg-white border border-line rounded-[20px] p-4 space-y-3 shadow-2xs">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-sage text-forest px-2.5 py-0.5 rounded-full">
              Atividade concluída
            </span>
            <h2 className="font-display font-bold text-base text-ink mt-2">
              Visita prática turma universitária
            </h2>
            <p className="text-xs text-ink-muted mt-0.5">17 nov 2026 · 08h30–11h30</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/agenda')}
            className="shrink-0 min-h-[36px] text-xs font-semibold text-forest hover:underline"
          >
            Ver calendário
          </button>
        </div>

        <button
          type="button"
          onClick={() => setHistoryOpen(true)}
          className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-sage-soft border border-sage-border text-xs font-semibold text-forest flex items-center justify-between gap-2 hover:bg-sage active:scale-[0.99] transition"
        >
          <span className="flex items-center gap-2.5 min-w-0 text-left">
            <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0 leading-tight">
              <span className="block font-semibold text-forest">Histórico e certificação</span>
              <span className="block text-[11px] font-medium text-ink-muted truncate mt-0.5">
                {historyPerson?.name} · {String(historyAttendanceCount).padStart(2, '0')}{' '}
                {historyAttendanceCount === 1 ? 'presença' : 'presenças'}
              </span>
            </span>
          </span>
          <span className="shrink-0 font-bold text-forest">→</span>
        </button>
      </section>

      {/* Resumo dinâmico (para equipe operacional) ou aviso somente leitura */}
      {permissions.canRecordAttendance ? (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-base text-ink">Registro de participação</h3>
            <span className="text-[11px] text-ink-muted">Toque no status</span>
          </div>

          <div className="bg-white border border-line rounded-2xl p-3 flex items-center justify-around text-center shadow-2xs">
            <div>
              <p className="font-display text-lg font-extrabold text-forest">{presentCount}</p>
              <p className="text-[11px] text-ink-muted">
                {presentCount === 1 ? 'presente' : 'presentes'}
              </p>
            </div>
            <div className="w-px h-7 bg-line" />
            <div>
              <p className="font-display text-lg font-extrabold text-danger-text">{absentCount}</p>
              <p className="text-[11px] text-ink-muted">
                {absentCount === 1 ? 'ausência' : 'ausências'}
              </p>
            </div>
            <div className="w-px h-7 bg-line" />
            <div>
              <p className="font-display text-lg font-extrabold text-warn-text">{pendingCount}</p>
              <p className="text-[11px] text-ink-muted">
                {pendingCount === 1 ? 'pendente' : 'pendentes'}
              </p>
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-cream border border-line rounded-2xl p-3.5 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-ink-subtle shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-ink-muted leading-relaxed">
            <p className="font-semibold text-ink">Consulta individual de frequência</p>
            <p className="mt-0.5">
              O lançamento de chamada (D08) é feito pela equipe operacional (Voluntários, Bolsistas,
              Técnico ou Coordenação).
            </p>
          </div>
        </section>
      )}

      {/* Lista de chamada */}
      <section className="space-y-2">
        {visibleAttendance.length === 0 ? (
          <div className="bg-white border border-line rounded-2xl p-5 text-center space-y-1.5 shadow-2xs">
            <p className="text-sm font-semibold text-ink">
              Nenhum registro nesta chamada concluída
            </p>
            <p className="text-xs text-ink-muted leading-relaxed">
              Sua frequência acumulada no semestre pode ser consultada acima em{' '}
              <strong>Histórico e certificação</strong>.
            </p>
          </div>
        ) : (
          visibleAttendance.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-line rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-2xs"
            >
              <div className="min-w-0">
                <p className="font-semibold text-sm text-ink truncate">{item.name}</p>
                <p className="text-xs text-ink-muted truncate">{resolveRoleLabel(item)}</p>
              </div>

              {permissions.canRecordAttendance ? (
                <button
                  type="button"
                  onClick={() => setEditingRecord(item)}
                  className="shrink-0 min-h-[36px] flex items-center active:scale-95 transition"
                >
                  <StatusBadge status={`${item.status} ▾`} />
                </button>
              ) : (
                <StatusBadge status={item.status} />
              )}
            </div>
          ))
        )}
      </section>

      {/* Bottom Sheet: Registrar presença */}
      <BottomSheet
        isOpen={Boolean(editingRecord)}
        onClose={() => setEditingRecord(null)}
        ariaLabel="Registrar presença"
      >
        {editingRecord && (
          <>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-forest">
                Visita prática · 17/11/2026 · D08
              </p>
              <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">
                Registrar presença
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                {editingRecord.name} · {resolveRoleLabel(editingRecord)}
              </p>
            </div>

            <div className="space-y-2">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectStatus(opt.value)}
                  className={`w-full min-h-[48px] px-4 rounded-xl font-bold text-sm flex items-center justify-between active:scale-[0.99] transition ${opt.buttonClass}`}
                >
                  <span>{opt.value}</span>
                  <span>{editingRecord.status === opt.value ? '✓ Atual' : ''}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setEditingRecord(null)}
              className="w-full min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
            >
              Cancelar e voltar
            </button>
          </>
        )}
      </BottomSheet>

      {/* Bottom Sheet: Histórico e certificação (D11) */}
      <BottomSheet
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
        ariaLabel="Histórico e certificação"
      >
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-forest">
            Horta Comunitária · D11
          </p>
          <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">
            Histórico e certificação
          </h3>
          {historyPerson && (
            <p className="text-xs text-ink-muted">
              {historyPerson.name} · {historyPerson.roles.join(' + ')}
            </p>
          )}
        </div>

        {permissions.canRecordAttendance && (
          <div>
            <label
              htmlFor="history-person-select"
              className="block text-xs font-semibold text-ink mb-1"
            >
              Consultar pessoa
            </label>
            <select
              id="history-person-select"
              value={effectiveHistoryPersonId}
              onChange={(e) => setSelectedHistoryPersonId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
            >
              {communityPeople.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name} · {person.roles.join(' + ')}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="bg-sage-soft border border-sage-border rounded-2xl p-4 flex items-center gap-4">
          <span className="font-display text-3xl font-extrabold text-forest">
            {String(historyAttendanceCount).padStart(2, '0')}
          </span>
          <div>
            <p className="text-sm font-bold text-ink">
              {historyAttendanceCount === 1
                ? 'presença registrada no semestre'
                : 'presenças registradas no semestre'}
            </p>
            <p className="text-xs text-ink-muted mt-0.5">Semestre {data.semester}</p>
          </div>
        </div>

        <p className="text-xs text-ink-muted leading-relaxed">
          <strong>Critérios de certificação:</strong> a definir pela Coordenação. A evolução de
          Visitante para Participante e a emissão de certificados (ex.: SIGAA) não são automáticas
          nesta proposta.
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setHistoryOpen(false)}
            className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
          >
            Fechar
          </button>
          <button
            type="button"
            onClick={() => setHistoryOpen(false)}
            className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold"
          >
            Voltar à lista
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
