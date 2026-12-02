import { useEffect, useState, type FormEvent } from 'react';
import type { LinkStatus, Person, Role } from '../../types';
import { BottomSheet } from '../ui/BottomSheet';

interface ManageRolesModalProps {
  person: Person | null;
  semester: string;
  onClose: () => void;
  onSave: (personId: string, roles: Role[], status: LinkStatus) => void;
}

export function ManageRolesModal({
  person,
  semester,
  onClose,
  onSave,
}: ManageRolesModalProps) {
  const [selectedRoles, setSelectedRoles] = useState<Role[]>([]);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!person) return;
    setSelectedRoles(person.roles);
    setIsActive(person.status === 'Ativo');
  }, [person]);

  if (!person) return null;

  const volunteerRole: Role = person.name === 'Samara' ? 'Voluntária' : 'Voluntário';
  const availableRoles: Role[] = [
    'Visitante',
    'Participante',
    volunteerRole,
    'Bolsista',
    'Técnico temporário',
  ];

  const toggleRole = (role: Role) => {
    setSelectedRoles((prev) => {
      if (prev.includes(role)) {
        return prev.length > 1 ? prev.filter((r) => r !== role) : prev;
      }
      return [...prev, role];
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(person.id, selectedRoles, isActive ? 'Ativo' : 'A revalidar');
    onClose();
  };

  return (
    <BottomSheet
      isOpen={Boolean(person)}
      onClose={onClose}
      ariaLabel={`Gerenciar papéis de ${person.name}`}
    >
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-forest">
          Ação da Coordenação · D02
        </p>
        <h3 className="font-display text-lg font-extrabold text-ink mt-0.5">
          Gerenciar papéis · {person.name}
        </h3>
        <p className="text-xs text-ink-muted mt-0.5">
          Vínculo atual: <strong>{person.status}</strong> em {semester}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-ink">
            Papéis atribuídos (permite acúmulo simultâneo)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {availableRoles.map((role) => {
              const checked = selectedRoles.includes(role);
              return (
                <label
                  key={role}
                  className={`flex items-center gap-2 min-h-[44px] p-2.5 rounded-xl border text-xs font-medium cursor-pointer transition ${
                    checked
                      ? 'bg-sage-soft border-forest/40 text-forest'
                      : 'bg-cream border-line text-ink'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleRole(role)}
                    className="accent-forest w-4 h-4 rounded"
                  />
                  <span>{role}</span>
                </label>
              );
            })}
          </div>
        </div>

        <label className="flex items-center justify-between gap-2 p-3 rounded-xl bg-sage-soft border border-sage-border cursor-pointer">
          <div>
            <p className="text-xs font-bold text-forest">Confirmar vínculo ativo ({semester})</p>
            <p className="text-[11px] text-ink-muted">
              Marca permanência validada no semestre para acesso aos canais
            </p>
          </div>
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="accent-forest w-5 h-5"
          />
        </label>

        <p className="text-[11px] text-ink-subtle">
          Permissões acumuladas conforme as funções selecionadas (ex.: Bolsista + Técnico
          temporário).
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl bg-cream border border-line text-xs font-semibold text-ink"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-forest text-white text-xs font-semibold hover:bg-forest-dark active:scale-95 transition"
          >
            Confirmar papéis
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
