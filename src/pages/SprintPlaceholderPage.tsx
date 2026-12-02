import { Clock, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SprintPlaceholderPageProps {
  title: string;
  subtitle: string;
  issueNumber: number;
  desireCode: string;
  assignees: string[];
  summary: string;
}

export function SprintPlaceholderPage({
  title,
  subtitle,
  issueNumber,
  desireCode,
  assignees,
  summary,
}: SprintPlaceholderPageProps) {
  const navigate = useNavigate();

  return (
    <div className="space-y-4 animate-view">
      <div>
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider bg-warn-bg text-warn-text border border-warn-border px-2.5 py-1 rounded-full">
          <Clock className="w-3 h-3" aria-hidden="true" />
          Previsto na Sprint 2 · Issue #{issueNumber}
        </span>
        <h1 className="font-display text-2xl font-extrabold text-ink mt-2">{title}</h1>
        <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>
      </div>

      <section className="bg-white border border-line rounded-[20px] p-5 space-y-4 shadow-2xs">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-forest">
            Escopo planejado ({desireCode})
          </p>
          <p className="text-xs text-ink-muted leading-relaxed">{summary}</p>
        </div>

        <div className="bg-sage-soft border border-sage-border rounded-2xl p-3.5 space-y-1">
          <p className="text-[11px] font-bold text-forest uppercase tracking-wider">
            Responsáveis na Sprint 2 (05/12 a 15/12)
          </p>
          <p className="text-xs font-medium text-ink">{assignees.join(' · ')}</p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="w-full min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-forest-dark active:scale-[0.99] transition"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Voltar para Visão geral</span>
        </button>
      </section>
    </div>
  );
}
