import { useMemo, useState } from 'react';
import { CheckCircle2, Lock, Search, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ManageRolesModal } from '../components/domain/ManageRolesModal';
import { RevalidationModal } from '../components/domain/RevalidationModal';
import { StatusBadge } from '../components/ui/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useHorta } from '../context/HortaContext';
import type { LinkStatus, Person, Role } from '../types';
import { formatUserRoleLabel } from '../utils/permissions';

type FilterChip = 'todos' | 'bolsista' | 'voluntario' | 'participante' | 'visitante' | 'revalidar';

const FILTER_CHIPS: { id: FilterChip; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'bolsista', label: 'Bolsistas / Técnico' },
  { id: 'voluntario', label: 'Voluntários' },
  { id: 'participante', label: 'Participantes' },
  { id: 'visitante', label: 'Visitantes' },
  { id: 'revalidar', label: 'A revalidar' },
];

export function PeoplePage() {
  const {
    data,
    communityPeople,
    updatePersonRoles,
    revalidateAllPending,
    revalidatePerson,
    showToast,
  } = useHorta();
  const { currentUser, permissions } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterChip>('todos');
  const [managingPerson, setManagingPerson] = useState<Person | null>(null);
  const [revalModalOpen, setRevalModalOpen] = useState(false);

  const pendingInList = useMemo(
    () => communityPeople.filter((p) => p.status === 'A revalidar').length,
    [communityPeople],
  );
  // Espelha o indicador ilustrativo do MVP (Rodrigo + 4 da comunidade = 5)
  const revalidateTotal = pendingInList > 0 ? 4 + pendingInList : 0;
  const totalCommunity = 22 + communityPeople.length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return communityPeople.filter((person) => {
      const rolesJoined = person.roles.join(' ').toLowerCase();
      const matchesQuery =
        !q ||
        person.name.toLowerCase().includes(q) ||
        rolesJoined.includes(q) ||
        person.status.toLowerCase().includes(q) ||
        (person.subgrupo?.toLowerCase().includes(q) ?? false);

      if (!matchesQuery) return false;

      switch (activeFilter) {
        case 'bolsista':
          return (
            person.roles.includes('Bolsista') ||
            person.roles.includes('Técnico') ||
            person.roles.includes('Técnico temporário')
          );
        case 'voluntario':
          return person.roles.includes('Voluntário') || person.roles.includes('Voluntária');
        case 'participante':
          return person.roles.includes('Participante');
        case 'visitante':
          return person.roles.includes('Visitante');
        case 'revalidar':
          return person.status === 'A revalidar';
        default:
          return true;
      }
    });
  }, [communityPeople, search, activeFilter]);

  const handleSaveRoles = (personId: string, roles: Role[], status: LinkStatus) => {
    const target = communityPeople.find((p) => p.id === personId);
    updatePersonRoles(personId, roles, status);
    showToast(`Papéis de ${target?.name ?? 'usuário'} atualizados.`);
  };

  const handleConfirmRevalidation = () => {
    if (permissions.canRevalidateOthers) {
      revalidateAllPending();
      showToast(`Revalidação semestral ${data.semester} confirmada.`);
    } else if (currentUser) {
      revalidatePerson(currentUser.id);
      showToast(`Permanência de ${currentUser.name} confirmada em ${data.semester}.`);
    }
    setRevalModalOpen(false);
  };

  return (
    <div className="space-y-4 animate-view">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-ink">Pessoas</h1>
        <p className="text-xs text-ink-muted mt-0.5">
          Acompanhe vínculos e a jornada de cada pessoa.
        </p>
      </div>

      {/* Banner de revalidação semestral (D04) */}
      {permissions.canRevalidateOthers && revalidateTotal > 0 ? (
        <section className="bg-warn-bg border border-warn-border rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-warn-text">
              {revalidateTotal} vínculos precisam de confirmação
            </p>
            <p className="text-xs text-warn-text/85 mt-0.5">
              Acesso aos canais condicionado ao vínculo ativo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRevalModalOpen(true)}
            className="shrink-0 min-h-[40px] px-3 rounded-xl bg-warn-text text-white text-xs font-semibold active:scale-95 transition"
          >
            Revisar vínculos
          </button>
        </section>
      ) : permissions.needsRevalidation ? (
        <section className="bg-warn-bg border border-warn-border rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-warn-text">
              Seu vínculo {data.semester} aguarda confirmação
            </p>
            <p className="text-xs text-warn-text/85 mt-0.5">
              Confirme sua permanência para liberar acesso aos canais internos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setRevalModalOpen(true)}
            className="shrink-0 min-h-[40px] px-3 rounded-xl bg-warn-text text-white text-xs font-semibold active:scale-95 transition"
          >
            Confirmar
          </button>
        </section>
      ) : (
        <section className="bg-sage-soft border border-sage-border rounded-2xl p-3.5 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-forest shrink-0" aria-hidden="true" />
          <p className="text-xs font-semibold text-forest">
            {permissions.canRevalidateOthers
              ? `Todos os vínculos da equipe estão revalidados para ${data.semester}.`
              : `Seu vínculo está ativo e validado para ${data.semester}.`}
          </p>
        </section>
      )}

      {/* Busca + filtros por papel + Adicionar pessoa */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search
            className="w-4 h-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome ou vínculo"
            className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-line text-ink placeholder:text-ink-subtle focus:outline-none focus:border-forest"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {FILTER_CHIPS.map((chip) => {
            const active = chip.id === activeFilter;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setActiveFilter(chip.id)}
                className={`shrink-0 min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition ${
                  active
                    ? 'bg-forest text-white border-forest'
                    : 'bg-white text-ink-muted border-line hover:bg-sage-soft'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {permissions.isOperationalTeam && (
          <button
            type="button"
            onClick={() => navigate('/pessoas/novo-visitante')}
            className="w-full min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-[0.99] transition shadow-xs flex items-center justify-center gap-1.5"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            <span>Adicionar pessoa</span>
          </button>
        )}
      </div>

      {/* Lista de pessoas */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display font-bold text-base text-ink">Pessoas da comunidade</h2>
          <span className="text-xs font-medium text-ink-muted">
            Exibindo {filtered.length} de {totalCommunity}
          </span>
        </div>

        {!permissions.canManageRoles && (
          <div className="bg-cream border border-line rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-[11px] text-ink-muted">
            <Lock className="w-3.5 h-3.5 text-ink-subtle shrink-0" aria-hidden="true" />
            <span>
              Apenas a <strong>Coordenação</strong> pode alterar papéis ou atribuir funções
              acumuladas (D02).
            </span>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="bg-white border border-line rounded-2xl p-6 text-center">
            <p className="text-sm font-semibold text-ink">Nenhuma pessoa encontrada</p>
            <p className="text-xs text-ink-muted mt-1">
              Tente buscar por outro nome ou limpar o filtro selecionado.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((person) => (
              <div
                key={person.id}
                className="bg-white border border-line rounded-2xl p-4 flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm text-ink">{person.name}</p>
                    <StatusBadge status={person.status} />
                  </div>
                  <p className="text-xs text-ink-muted mt-1">{formatUserRoleLabel(person)}</p>
                </div>

                {permissions.canManageRoles ? (
                  <button
                    type="button"
                    onClick={() => setManagingPerson(person)}
                    className="shrink-0 min-h-[40px] px-3 rounded-xl bg-cream border border-line text-xs font-semibold text-forest hover:bg-sage-soft active:scale-95 transition"
                  >
                    Gerenciar →
                  </button>
                ) : (
                  <span className="shrink-0 text-[11px] font-medium text-ink-subtle px-2.5 py-1 rounded-lg bg-cream border border-line">
                    Somente leitura
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <ManageRolesModal
        person={managingPerson}
        semester={data.semester}
        onClose={() => setManagingPerson(null)}
        onSave={handleSaveRoles}
      />

      <RevalidationModal
        isOpen={revalModalOpen}
        onClose={() => setRevalModalOpen(false)}
        semester={data.semester}
        targetName={currentUser?.name}
        isCoordinatorAction={permissions.canRevalidateOthers}
        onConfirm={handleConfirmRevalidation}
      />
    </div>
  );
}
