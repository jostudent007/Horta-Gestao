import { useMemo, useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useHorta } from '../context/HortaContext';
import type { ReportStatus } from '../types';

export function NewReportPage() {
  const navigate = useNavigate();
  const { data, addReport, showToast } = useHorta();
  const { currentUser, permissions } = useAuth();

  const visitOptions = useMemo(
    () =>
      data.events.map((ev) => ({
        id: ev.id,
        shortDate: `${String(ev.day).padStart(2, '0')} ${ev.month.toLowerCase()}`,
        fullDate: ev.dateLabel,
        title: ev.title,
        label: `${ev.dateLabel} · ${ev.title}`,
      })),
    [data.events],
  );

  const defaultAuthor = currentUser
    ? `${currentUser.name} · ${currentUser.roles[0]}`
    : 'Samara · Voluntária';

  const defaultVisitId =
    visitOptions.find((v) => v.id === 'ev-17')?.id ?? visitOptions[0]?.id ?? '';

  const [selectedVisitId, setSelectedVisitId] = useState(defaultVisitId);
  const [authorField, setAuthorField] = useState(defaultAuthor);
  const [done, setDone] = useState('');
  const [notDone, setNotDone] = useState('');
  const [how, setHow] = useState('');

  if (!permissions.canWriteReports) {
    return (
      <div className="space-y-4 animate-view">
        <button
          type="button"
          onClick={() => navigate('/relatorios')}
          className="min-h-[36px] text-xs font-semibold text-forest flex items-center gap-1 hover:underline"
        >
          <span>←</span>
          <span>Relatórios</span>
        </button>

        <section className="bg-white border border-line rounded-[20px] p-5 space-y-3 text-center">
          <div className="w-11 h-11 rounded-2xl bg-warn-bg border border-warn-border text-warn-text mx-auto flex items-center justify-center">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 className="font-display text-lg font-extrabold text-ink">
            Acesso restrito · Novo relatório
          </h1>
          <p className="text-xs text-ink-muted leading-relaxed">
            Apenas integrantes da equipe operacional (Coordenação, Técnico, Bolsistas e Voluntários)
            podem registrar novos diários pós-visita (D10).
          </p>
          <button
            type="button"
            onClick={() => navigate('/relatorios')}
            className="w-full min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold"
          >
            Voltar para Relatórios
          </button>
        </section>
      </div>
    );
  }

  const persistReport = (status: ReportStatus) => {
    if (status === 'Enviado' && !done.trim()) {
      showToast('Preencha o campo "O que foi realizado?" antes de enviar.');
      return;
    }

    const visit = visitOptions.find((v) => v.id === selectedVisitId) ?? visitOptions[0];
    const [rawAuthor, rawRole] = authorField.includes('·')
      ? authorField.split('·').map((s) => s.trim())
      : [authorField.trim() || 'Equipe', 'Equipe'];

    addReport({
      date: visit?.shortDate ?? '17 nov',
      fullDate: visit?.fullDate ?? '17 nov 2026',
      visit: visit?.title ?? 'Visita prática',
      author: rawAuthor || 'Equipe',
      role: rawRole || 'Equipe',
      status,
      done: done.trim() || 'Registro salvo em rascunho para complementação.',
      notDone: notDone.trim(),
      how: how.trim(),
    });

    showToast(
      status === 'Enviado'
        ? 'Novo relatório enviado com sucesso!'
        : 'Novo relatório salvo como rascunho.',
    );
    navigate('/relatorios');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    persistReport('Enviado');
  };

  return (
    <div className="space-y-4 animate-view">
      <button
        type="button"
        onClick={() => navigate('/relatorios')}
        className="min-h-[36px] text-xs font-semibold text-forest flex items-center gap-1 hover:underline"
      >
        <span>←</span>
        <span>Relatórios</span>
      </button>

      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Novo relatório</h1>
        <p className="text-xs text-ink-muted mt-0.5">
          Registre as atividades e os aprendizados ao final da visita.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-line rounded-[20px] p-4 space-y-4 shadow-2xs"
      >
        <div className="flex items-center justify-between border-b border-line pb-2.5">
          <span className="text-xs font-bold text-ink">Diário de atividades</span>
          <span className="text-[11px] text-ink-subtle">* Campos obrigatórios</span>
        </div>

        <div>
          <label htmlFor="nrep-visit" className="block text-xs font-semibold text-ink mb-1.5">
            Visita ou atividade *
          </label>
          <select
            id="nrep-visit"
            required
            value={selectedVisitId}
            onChange={(e) => setSelectedVisitId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
          >
            {visitOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="nrep-author" className="block text-xs font-semibold text-ink mb-1.5">
            Autor
          </label>
          <input
            id="nrep-author"
            type="text"
            value={authorField}
            onChange={(e) => setAuthorField(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
          />
        </div>

        <div>
          <label htmlFor="nrep-done" className="block text-xs font-semibold text-ink mb-1.5">
            O que foi realizado? *
          </label>
          <textarea
            id="nrep-done"
            rows={3}
            required
            value={done}
            onChange={(e) => setDone(e.target.value)}
            placeholder="Descreva as atividades realizadas durante a visita."
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest resize-none"
          />
        </div>

        <div>
          <label htmlFor="nrep-not-done" className="block text-xs font-semibold text-ink mb-1.5">
            O que não foi realizado e por quê?
          </label>
          <textarea
            id="nrep-not-done"
            rows={2}
            value={notDone}
            onChange={(e) => setNotDone(e.target.value)}
            placeholder="Registre as pendências e explique os motivos, se houver."
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest resize-none"
          />
        </div>

        <div>
          <label htmlFor="nrep-how" className="block text-xs font-semibold text-ink mb-1.5">
            Como as atividades foram executadas?
          </label>
          <textarea
            id="nrep-how"
            rows={2}
            value={how}
            onChange={(e) => setHow(e.target.value)}
            placeholder="Descreva a divisão de grupos, materiais e dinâmica da equipe."
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => persistReport('Rascunho')}
            className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink hover:bg-sage-soft active:scale-95 transition"
          >
            Salvar rascunho
          </button>
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition"
          >
            Enviar relatório
          </button>
        </div>
      </form>
    </div>
  );
}
