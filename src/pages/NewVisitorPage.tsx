import { useMemo, useState, type FormEvent } from 'react';
import { CheckCircle2, Leaf } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from '../components/ui/BottomSheet';
import { useAuth } from '../context/AuthContext';
import { useHorta } from '../context/HortaContext';
import type { Person } from '../types';

interface NewVisitorPageProps {
  mode?: 'internal' | 'public';
}

const UNIVERSITY_LINKS = [
  'Estudante UFRN',
  'Servidor / Docente UFRN',
  'Comunidade externa',
  'Professor(a) acompanhante',
] as const;

export function NewVisitorPage({ mode = 'internal' }: NewVisitorPageProps) {
  const navigate = useNavigate();
  const { data, addVisitor, showToast } = useHorta();
  const { loginAsProfile } = useAuth();

  const upcomingEvents = useMemo(
    () => data.events.filter((ev) => ev.status !== 'Concluída'),
    [data.events],
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [universityLink, setUniversityLink] = useState('');
  const [selectedEventId, setSelectedEventId] = useState(upcomingEvents[0]?.id ?? '');
  const [motivation, setMotivation] = useState('');
  const [createdVisitor, setCreatedVisitor] = useState<Person | null>(null);

  const selectedEvent = useMemo(
    () => upcomingEvents.find((ev) => ev.id === selectedEventId) ?? null,
    [upcomingEvents, selectedEventId],
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !universityLink) return;

    const created = addVisitor({
      name: name.trim(),
      email: email.trim(),
      universityLink,
      firstEventId: selectedEventId || undefined,
      motivation: motivation.trim(),
    });
    setCreatedVisitor(created);
  };

  const handleFinishInternal = () => {
    setCreatedVisitor(null);
    showToast('Visitante adicionado à lista da comunidade.');
    navigate('/pessoas');
  };

  const handleEnterAsVisitor = () => {
    if (!createdVisitor) return;
    const id = createdVisitor.id;
    setCreatedVisitor(null);
    loginAsProfile(id);
    navigate('/', { replace: true });
  };

  const content = (
    <div className="space-y-4 animate-view">
      {mode === 'public' && (
        <div className="flex items-center gap-2.5 pb-1">
          <div className="w-9 h-9 rounded-xl bg-forest text-white flex items-center justify-center shrink-0">
            <Leaf className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <p className="font-display font-extrabold text-[11px] tracking-[0.08em] text-forest uppercase">
              Horta Comunitária · UFRN
            </p>
            <p className="text-[11px] font-medium text-ink-muted">
              Semestre {data.semester} · Questionário de entrada
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => navigate(mode === 'public' ? '/login' : '/pessoas')}
        className="min-h-[36px] text-xs font-semibold text-forest flex items-center gap-1 hover:underline"
      >
        <span>←</span>
        <span>{mode === 'public' ? 'Voltar para o login' : 'Pessoas'}</span>
      </button>

      <div>
        <span className="text-[10px] font-bold uppercase tracking-wider bg-sage text-forest px-2.5 py-0.5 rounded-full">
          Novo visitante · D09
        </span>
        <h1 className="font-display text-2xl font-extrabold text-ink mt-1.5">
          Seu primeiro contato com a horta
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-line rounded-[20px] p-4 space-y-4 shadow-2xs"
      >
        <div className="flex items-center justify-between border-b border-line pb-2.5">
          <span className="text-xs font-bold text-ink">Questionário padrão</span>
          <span className="text-[11px] text-ink-subtle">* Campos obrigatórios</span>
        </div>

        <div>
          <label htmlFor="vis-name" className="block text-xs font-semibold text-ink mb-1.5">
            Nome completo *
          </label>
          <input
            id="vis-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Digite o nome completo"
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest"
          />
        </div>

        <div>
          <label htmlFor="vis-email" className="block text-xs font-semibold text-ink mb-1.5">
            E-mail de contato *
          </label>
          <input
            id="vis-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@exemplo.com"
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest"
          />
        </div>

        <div>
          <label htmlFor="vis-link" className="block text-xs font-semibold text-ink mb-1.5">
            Vínculo com a universidade *
          </label>
          <select
            id="vis-link"
            required
            value={universityLink}
            onChange={(e) => setUniversityLink(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
          >
            <option value="">Selecione uma opção</option>
            {UNIVERSITY_LINKS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        {upcomingEvents.length > 0 && (
          <div>
            <label htmlFor="vis-event" className="block text-xs font-semibold text-ink mb-1.5">
              Visita ou evento (opcional)
            </label>
            <select
              id="vis-event"
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink focus:outline-none focus:border-forest"
            >
              <option value="">Visita avulsa / ainda não definida</option>
              {upcomingEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title} · {ev.dateLabel}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label htmlFor="vis-motivation" className="block text-xs font-semibold text-ink mb-1.5">
            O que motivou sua visita?
          </label>
          <textarea
            id="vis-motivation"
            rows={3}
            value={motivation}
            onChange={(e) => setMotivation(e.target.value)}
            placeholder="Conte sobre seu interesse em conhecer a horta."
            className="w-full px-3.5 py-2.5 rounded-xl bg-cream border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest resize-none"
          />
        </div>

        <div className="bg-warn-bg border border-warn-border rounded-xl p-3 text-xs text-warn-text leading-relaxed">
          <strong>Atenção:</strong> Não informe dados individuais de menores. O fluxo para escolas e
          turmas do ensino fundamental será validado com a Coordenação.
        </div>

        <button
          type="submit"
          className="w-full min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-[0.99] transition shadow-xs"
        >
          Concluir cadastro
        </button>
      </form>

      {/* Bottom Sheet de confirmação */}
      <BottomSheet
        isOpen={Boolean(createdVisitor)}
        onClose={() =>
          mode === 'public' ? navigate('/login') : handleFinishInternal()
        }
        ariaLabel="Confirmação de cadastro de visitante"
      >
        {createdVisitor && (
          <>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-sage text-forest flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-forest">
                  Etapa 3 de 3 · Cadastro concluído
                </p>
                <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">
                  Visitante cadastrado
                </h3>
              </div>
            </div>

            <div className="bg-sage-soft border border-sage-border rounded-2xl p-3.5 text-xs space-y-1 text-ink">
              <p>
                <strong>Pessoa:</strong> {createdVisitor.name}
              </p>
              <p>
                <strong>Contato:</strong> {createdVisitor.email}
              </p>
              {createdVisitor.universityLink && (
                <p>
                  <strong>Vínculo:</strong> {createdVisitor.universityLink}
                </p>
              )}
              {selectedEvent && (
                <p>
                  <strong>Evento:</strong> {selectedEvent.title} ({selectedEvent.dateLabel})
                </p>
              )}
              <p>
                <strong>Perfil inicial:</strong> Visitante · Vínculo ativo {data.semester}
              </p>
            </div>

            {mode === 'public' ? (
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setCreatedVisitor(null);
                    navigate('/login');
                  }}
                  className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
                >
                  Voltar ao login
                </button>
                <button
                  type="button"
                  onClick={handleEnterAsVisitor}
                  className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition"
                >
                  Acessar a horta
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleFinishInternal}
                className="w-full min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-[0.99] transition"
              >
                Voltar para Pessoas
              </button>
            )}
          </>
        )}
      </BottomSheet>
    </div>
  );

  if (mode === 'public') {
    return <div className="app-shell px-4 py-6">{content}</div>;
  }

  return content;
}
