import { useState, type FormEvent } from 'react';
import { AlertTriangle, Lock, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { RevalidationModal } from '../components/domain/RevalidationModal';
import { BottomSheet } from '../components/ui/BottomSheet';
import { useAuth } from '../context/AuthContext';
import { useHorta } from '../context/HortaContext';
import type { ChannelId } from '../types';

interface ChannelMeta {
  id: ChannelId;
  label: string;
  subtitle: string;
  restricted: boolean;
}

const CHANNELS: ChannelMeta[] = [
  {
    id: 'geral',
    label: 'Geral avisos',
    subtitle: 'Eventos e informações da horta',
    restricted: false,
  },
  {
    id: 'equipe',
    label: 'Equipe',
    subtitle: 'Bolsistas e voluntários',
    restricted: true,
  },
  {
    id: 'tarefas',
    label: 'Tarefas',
    subtitle: 'Criação e alinhamento de tarefas',
    restricted: true,
  },
  {
    id: 'marketing',
    label: 'Marketing',
    subtitle: 'Marketing e divulgação (D12)',
    restricted: true,
  },
];

export function CommunicationPage() {
  const { data, publishMessage, revalidatePerson, showToast } = useHorta();
  const { currentUser, permissions } = useAuth();
  const navigate = useNavigate();

  const [activeChannel, setActiveChannel] = useState<ChannelId>('geral');
  const [draftText, setDraftText] = useState('');
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [revalModalOpen, setRevalModalOpen] = useState(false);

  const channelMeta = CHANNELS.find((c) => c.id === activeChannel) ?? CHANNELS[0];
  const messages = data.messages[activeChannel] ?? [];

  const canReadChannel = (() => {
    if (activeChannel === 'geral') return true;
    if (activeChannel === 'marketing') return permissions.canAccessMarketingChannel;
    return permissions.canAccessOperationalChannels;
  })();

  const canPostInChannel = (() => {
    if (!canReadChannel) return false;
    if (activeChannel === 'geral') return permissions.canPostGeneralNotices;
    return true;
  })();

  const authorLabel = currentUser
    ? currentUser.isSystemCoordinator
      ? 'Coordenação'
      : `${currentUser.name} · ${currentUser.subgrupo ?? currentUser.roles[0]}`
    : 'Coordenação';

  const handleOpenReview = (e: FormEvent) => {
    e.preventDefault();
    const text =
      draftText.trim() ||
      'Vamos alinhar as atividades da próxima visita. Confira o calendário e as tarefas atribuídas.';
    setPendingMessage(text);
  };

  const handleConfirmPublish = () => {
    if (!pendingMessage) return;
    publishMessage(activeChannel, authorLabel, pendingMessage);
    setDraftText('');
    setPendingMessage(null);
    showToast('Mensagem publicada no canal.');
  };

  const handleConfirmRevalidation = () => {
    if (!currentUser) return;
    revalidatePerson(currentUser.id);
    setRevalModalOpen(false);
    showToast(`Vínculo de ${currentUser.name} confirmado! Acesso aos canais liberado.`);
  };

  return (
    <div className="space-y-4 animate-view">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Comunicação</h1>
        <p className="text-xs text-ink-muted mt-0.5">
          Menos ruído. Mais alinhamento entre as equipes.
        </p>
      </div>

      {/* Chips deslizáveis de canais */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CHANNELS.map((ch) => {
          const isActive = ch.id === activeChannel;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveChannel(ch.id)}
              className={`shrink-0 min-h-[40px] px-4 rounded-full text-xs font-semibold border transition flex items-center gap-1.5 ${
                isActive
                  ? 'bg-forest text-white border-forest'
                  : 'bg-white text-ink-muted border-line hover:bg-sage-soft'
              }`}
            >
              {ch.restricted && <Lock className="w-3 h-3 opacity-80" aria-hidden="true" />}
              <span>{ch.label}</span>
            </button>
          );
        })}
      </div>

      {/* Cabeçalho do canal ativo */}
      <div className="bg-sage-soft border border-sage-border rounded-2xl px-4 py-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-display font-bold text-sm text-forest">{channelMeta.label}</p>
          <p className="text-[11px] text-ink-muted truncate">{channelMeta.subtitle}</p>
        </div>
        <span
          className={`shrink-0 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
            channelMeta.restricted
              ? 'bg-white text-forest border-sage-border'
              : 'bg-sage text-forest border-sage-border'
          }`}
        >
          {channelMeta.restricted ? 'Acesso restrito' : 'Canal aberto'}
        </span>
      </div>

      {/* Verificação de permissão (D03 / D04) */}
      {!canReadChannel ? (
        permissions.isOperationalTeam && permissions.needsRevalidation ? (
          <section className="bg-warn-bg border border-warn-border rounded-[20px] p-5 text-center space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-white border border-warn-border text-warn-text mx-auto flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-warn-text">
                Revalidação semestral pendente (D04)
              </h2>
              <p className="text-xs text-warn-text/90 mt-1 leading-relaxed">
                Para evitar ruído de ex-integrantes, confirme sua permanência em{' '}
                <strong>{data.semester}</strong> para manter acesso ativo aos canais internos da
                equipe.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRevalModalOpen(true)}
              className="w-full min-h-[44px] rounded-xl bg-warn-text text-white text-xs font-semibold active:scale-[0.99] transition"
            >
              Confirmar meu vínculo agora
            </button>
          </section>
        ) : (
          <section className="bg-white border border-line rounded-[20px] p-5 text-center space-y-3 shadow-2xs">
            <div className="w-11 h-11 rounded-2xl bg-sage-soft border border-sage-border text-forest mx-auto flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display font-bold text-base text-ink">
                Espaço restrito à equipe operacional
              </h2>
              <p className="text-xs text-ink-muted mt-1 leading-relaxed">
                O canal <strong>{channelMeta.label}</strong> é dedicado ao alinhamento interno de{' '}
                <strong>Coordenação, Técnico, Bolsistas e Voluntários</strong> (D03). Acompanhe os
                comunicados públicos em <strong>Geral avisos</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveChannel('geral')}
              className="w-full min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-[0.99] transition"
            >
              Voltar para Geral avisos
            </button>
          </section>
        )
      ) : (
        <>
          {/* Divisor de data */}
          <div className="flex items-center gap-3">
            <div className="h-px bg-line flex-1" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
              Hoje · 19 de novembro
            </span>
            <div className="h-px bg-line flex-1" />
          </div>

          {/* Feed de mensagens */}
          <section className="space-y-3">
            {messages.map((msg) => (
              <article
                key={msg.id}
                className="bg-white border border-line rounded-2xl p-4 space-y-2 shadow-2xs"
              >
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-bold text-forest truncate">{msg.author}</span>
                  <span className="text-[11px] text-ink-subtle shrink-0">{msg.time}</span>
                </div>
                {msg.title && <h3 className="font-semibold text-sm text-ink">{msg.title}</h3>}
                <p className="text-xs text-ink-muted leading-relaxed">{msg.body}</p>
                {msg.hasEventLink && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => navigate(`/agenda/${msg.eventId ?? 'ev-24'}`)}
                      className="inline-flex items-center gap-1 min-h-[36px] text-xs font-semibold text-forest bg-sage-soft px-3 py-1.5 rounded-xl hover:bg-sage transition"
                    >
                      <span>Abrir evento</span>
                      <span>→</span>
                    </button>
                  </div>
                )}
              </article>
            ))}
          </section>

          {/* Composer ou aviso de canal informativo */}
          {canPostInChannel ? (
            <form
              onSubmit={handleOpenReview}
              className="bg-white border border-line rounded-2xl p-3 space-y-2.5 shadow-2xs"
            >
              <textarea
                id="comm-input"
                rows={2}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                placeholder={
                  activeChannel === 'geral'
                    ? 'Escreva um novo aviso para a comunidade...'
                    : 'Escreva uma resposta para este tópico...'
                }
                className="w-full px-3 py-2 rounded-xl bg-cream border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest resize-none"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-ink-subtle truncate">
                  Publicando como {authorLabel}
                </span>
                <button
                  type="submit"
                  className="shrink-0 min-h-[40px] px-4 rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{activeChannel === 'geral' ? 'Publicar aviso' : 'Enviar resposta'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="bg-cream border border-line rounded-2xl p-3.5 flex items-center gap-2.5 text-xs text-ink-muted">
              <Lock className="w-4 h-4 text-ink-subtle shrink-0" aria-hidden="true" />
              <span>
                Canal informativo moderado pela <strong>Coordenação</strong> para manter os avisos
                gerais sem ruído (D03).
              </span>
            </div>
          )}
        </>
      )}

      {/* Modal Bottom Sheet: Revisar mensagem */}
      <BottomSheet
        isOpen={Boolean(pendingMessage)}
        onClose={() => setPendingMessage(null)}
        ariaLabel="Revisar mensagem antes de enviar"
      >
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-forest">
            Publicar em {channelMeta.label}
          </p>
          <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">Revisar mensagem</h3>
          <p className="text-xs text-ink-muted mt-0.5">Autoria: {authorLabel}</p>
        </div>

        <div className="bg-cream border border-line rounded-2xl p-3.5 text-xs text-ink leading-relaxed">
          {pendingMessage}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setPendingMessage(null)}
            className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirmPublish}
            className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition"
          >
            Enviar mensagem
          </button>
        </div>
      </BottomSheet>

      <RevalidationModal
        isOpen={revalModalOpen}
        onClose={() => setRevalModalOpen(false)}
        semester={data.semester}
        targetName={currentUser?.name}
        onConfirm={handleConfirmRevalidation}
      />
    </div>
  );
}
