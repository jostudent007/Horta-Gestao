import { FilePlus2, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useHorta } from '../context/HortaContext';

export function ReportsPage() {
  const { data } = useHorta();
  const { permissions } = useAuth();
  const navigate = useNavigate();

  const pendingCount = data.reports.filter((r) => r.status !== 'Enviado').length;

  return (
    <div className="space-y-4 animate-view">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink">Relatórios</h1>
          <p className="text-xs text-ink-muted mt-0.5">
            Diários da horta · Do planejado à prática.
          </p>
        </div>
        <span className="shrink-0 mt-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-warn-bg text-warn-text border border-warn-border">
          {pendingCount} {pendingCount === 1 ? 'pendente' : 'pendentes'}
        </span>
      </div>

      {permissions.canWriteReports ? (
        <button
          type="button"
          onClick={() => navigate('/relatorios/novo')}
          className="w-full min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-[0.99] transition shadow-xs"
        >
          + Novo relatório
        </button>
      ) : (
        <div className="bg-cream border border-line rounded-2xl p-3.5 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-ink-subtle shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs text-ink-muted leading-relaxed">
            Os diários pós-evento (D10) são preenchidos por <strong>Bolsistas</strong>,{' '}
            <strong>Voluntários</strong>, <strong>Técnico</strong> e <strong>Coordenação</strong>.
            Você pode consultar os registros abaixo em modo somente leitura.
          </p>
        </div>
      )}

      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-base text-ink">Por visita</h2>
          <span className="text-xs text-ink-muted">Novembro de 2026</span>
        </div>

        {data.reports.length === 0 ? (
          <div className="bg-white border border-line rounded-[20px] p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-sage-soft text-forest mx-auto flex items-center justify-center">
              <FilePlus2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display font-bold text-sm text-ink">
                Nenhum relatório registrado
              </p>
              <p className="text-xs text-ink-muted mt-1">
                Todos os diários foram removidos. Crie um novo relatório para registrar a próxima
                visita.
              </p>
            </div>
            {permissions.canWriteReports && (
              <button
                type="button"
                onClick={() => navigate('/relatorios/novo')}
                className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition"
              >
                + Novo relatório
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {data.reports.map((rep) => (
              <button
                key={rep.id}
                type="button"
                onClick={() => navigate(`/relatorios/${rep.id}`)}
                className="w-full bg-white border border-line rounded-2xl p-4 flex items-center justify-between gap-3 text-left hover:border-forest/40 active:scale-[0.99] transition shadow-2xs"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-forest">
                    {rep.date} · {rep.visit}
                  </p>
                  <p className="font-semibold text-sm text-ink mt-0.5 truncate">
                    {rep.author} · <span className="font-normal text-ink-muted">{rep.role}</span>
                  </p>
                </div>
                <div className="shrink-0 flex items-center gap-2">
                  <StatusBadge status={rep.status} />
                  <span className="text-ink-subtle text-sm">→</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
