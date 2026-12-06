import { useEffect, useState } from 'react';
import { Lock, Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { BottomSheet } from '../components/ui/BottomSheet';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useHorta } from '../context/HortaContext';
import type { ReportStatus } from '../types';

export function ReportDetailPage() {
  const { reportId } = useParams<{ reportId: string }>();
  const navigate = useNavigate();
  const { data, saveReport, deleteReport, showToast } = useHorta();
  const { permissions } = useAuth();

  const report = data.reports.find((r) => r.id === reportId);

  const [done, setDone] = useState(report?.done ?? '');
  const [notDone, setNotDone] = useState(report?.notDone ?? '');
  const [how, setHow] = useState(report?.how ?? '');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  useEffect(() => {
    if (!report) return;
    setDone(report.done);
    setNotDone(report.notDone);
    setHow(report.how);
  }, [report]);

  if (!report) {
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
        <div className="bg-white border border-line rounded-[20px] p-6 text-center space-y-3">
          <p className="font-display font-bold text-sm text-ink">Relatório não encontrado</p>
          <p className="text-xs text-ink-muted">
            Este diário pode ter sido removido ou não existe mais.
          </p>
          <button
            type="button"
            onClick={() => navigate('/relatorios')}
            className="min-h-[44px] px-5 rounded-xl bg-forest text-white text-xs font-semibold"
          >
            Voltar para Relatórios
          </button>
        </div>
      </div>
    );
  }

  const handleSave = (nextStatus: ReportStatus) => {
    if (nextStatus === 'Enviado' && !done.trim()) {
      showToast('Preencha o campo "O que foi realizado?" antes de enviar.');
      return;
    }

    saveReport(report.id, {
      done: done.trim(),
      notDone: notDone.trim(),
      how: how.trim(),
      status: nextStatus,
    });
    showToast(
      nextStatus === 'Enviado'
        ? 'Relatório enviado com sucesso!'
        : 'Rascunho salvo com sucesso.',
    );
    navigate('/relatorios');
  };

  const handleConfirmDelete = () => {
    deleteReport(report.id);
    setDeleteModalOpen(false);
    showToast('Relatório apagado com sucesso.');
    navigate('/relatorios');
  };

  return (
    <div className="space-y-4 animate-view">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/relatorios')}
          className="min-h-[36px] text-xs font-semibold text-forest flex items-center gap-1 hover:underline"
        >
          <span>←</span>
          <span>Relatórios</span>
        </button>
        <StatusBadge status={report.status} />
      </div>

      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-forest">
          Relatório pós-evento · D10
        </p>
        <h1 className="font-display text-2xl font-extrabold text-ink mt-0.5">Diário da visita</h1>
        <p className="text-xs text-ink-muted mt-1">
          {report.fullDate} · {report.visit} · {report.author}, {report.role}
        </p>
      </div>

      {!permissions.canWriteReports && (
        <div className="bg-cream border border-line rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-ink-muted">
          <Lock className="w-3.5 h-3.5 text-ink-subtle shrink-0" aria-hidden="true" />
          <span>Modo somente leitura para o seu perfil atual.</span>
        </div>
      )}

      <div className="bg-white border border-line rounded-[20px] p-4 space-y-4 shadow-2xs">
        <div>
          <label htmlFor="rep-done" className="block text-xs font-semibold text-ink mb-1.5">
            O que foi realizado?
          </label>
          <textarea
            id="rep-done"
            rows={3}
            disabled={!permissions.canWriteReports}
            value={done}
            onChange={(e) => setDone(e.target.value)}
            placeholder="Descreva o que foi realizado durante a atividade..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest resize-none disabled:opacity-75"
          />
        </div>

        <div>
          <label htmlFor="rep-not-done" className="block text-xs font-semibold text-ink mb-1.5">
            O que não foi realizado e por quê?
          </label>
          <textarea
            id="rep-not-done"
            rows={3}
            disabled={!permissions.canWriteReports}
            value={notDone}
            onChange={(e) => setNotDone(e.target.value)}
            placeholder="Registre pendências e motivos, se houver..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest resize-none disabled:opacity-75"
          />
        </div>

        <div>
          <label htmlFor="rep-how" className="block text-xs font-semibold text-ink mb-1.5">
            Como as atividades foram executadas?
          </label>
          <textarea
            id="rep-how"
            rows={3}
            disabled={!permissions.canWriteReports}
            value={how}
            onChange={(e) => setHow(e.target.value)}
            placeholder="Explique a organização da equipe e o uso de ferramentas..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest resize-none disabled:opacity-75"
          />
        </div>

        {permissions.canWriteReports && (
          <>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleSave('Rascunho')}
                className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink hover:bg-sage-soft active:scale-95 transition"
              >
                Salvar rascunho
              </button>
              <button
                type="button"
                onClick={() => handleSave('Enviado')}
                className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition"
              >
                Enviar relatório
              </button>
            </div>

            <div className="pt-2 border-t border-line">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                className="w-full min-h-[44px] rounded-xl bg-danger-bg border border-danger-border text-danger-text text-xs font-semibold flex items-center justify-center gap-2 hover:bg-red-100/70 active:scale-[0.99] transition"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>Apagar relatório</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Modal de confirmação destrutiva */}
      <BottomSheet
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        ariaLabel="Confirmar exclusão do relatório"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-danger-bg border border-danger-border text-danger-text flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-danger-text">
              Ação destrutiva
            </p>
            <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">
              Apagar relatório?
            </h3>
          </div>
        </div>

        <div className="bg-cream border border-line rounded-2xl p-3.5 text-xs space-y-1 text-ink">
          <p>
            <strong>Data:</strong> {report.fullDate}
          </p>
          <p>
            <strong>Visita:</strong> {report.visit}
          </p>
          <p>
            <strong>Autor:</strong> {report.author} ({report.role})
          </p>
          <p className="pt-0.5 flex items-center gap-1.5">
            <strong>Status:</strong> <StatusBadge status={report.status} />
          </p>
        </div>

        <p className="text-xs text-ink-muted leading-relaxed">
          Este relatório será removido da lista de diários da horta e os contadores da Visão Geral
          serão atualizados automaticamente.
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setDeleteModalOpen(false)}
            className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="min-h-[44px] rounded-xl bg-danger-text text-white text-xs font-semibold hover:opacity-95 active:scale-95 transition"
          >
            Apagar relatório
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
