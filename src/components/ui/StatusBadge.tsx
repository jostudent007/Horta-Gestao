interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const clean = status.replace(' ▾', '').trim();

  let tone = 'bg-stone-100 text-ink-muted';

  if (['Programada', 'Ativo', 'Vínculo ativo', 'Presente', 'Enviado', 'Concluída'].includes(clean)) {
    tone = 'bg-sage text-forest';
  } else if (
    ['Em andamento', 'Em organização', 'Rascunho', 'Pendente', 'A revalidar'].includes(clean)
  ) {
    tone = 'bg-warn-bg text-warn-text border border-warn-border';
  } else if (clean === 'Ausente') {
    tone = 'bg-danger-bg text-danger-text border border-danger-border';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${tone} ${className}`}
    >
      {status}
    </span>
  );
}
