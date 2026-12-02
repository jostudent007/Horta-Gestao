import type { Person } from '../types';

export interface UserPermissions {
  isCoordinator: boolean;
  isTechnician: boolean;
  isBolsista: boolean;
  isVolunteer: boolean;
  isOperationalTeam: boolean;
  isMarketing: boolean;
  needsRevalidation: boolean;
  canManageEvents: boolean;
  canCreateTasks: boolean;
  canDelegateTasks: boolean;
  canUpdateTaskStatus: boolean;
  canManageRoles: boolean;
  canRevalidateOthers: boolean;
  canRecordAttendance: boolean;
  canWriteReports: boolean;
  canAccessOperationalChannels: boolean;
  canPostGeneralNotices: boolean;
  canAccessMarketingChannel: boolean;
}

export function getPermissions(user: Person | null): UserPermissions {
  if (!user) {
    return {
      isCoordinator: false,
      isTechnician: false,
      isBolsista: false,
      isVolunteer: false,
      isOperationalTeam: false,
      isMarketing: false,
      needsRevalidation: false,
      canManageEvents: false,
      canCreateTasks: false,
      canDelegateTasks: false,
      canUpdateTaskStatus: false,
      canManageRoles: false,
      canRevalidateOthers: false,
      canRecordAttendance: false,
      canWriteReports: false,
      canAccessOperationalChannels: false,
      canPostGeneralNotices: false,
      canAccessMarketingChannel: false,
    };
  }

  const has = (role: string) => user.roles.includes(role as Person['roles'][number]);

  const isCoordinator = has('Coordenadora');
  const isTechnician = has('Técnico') || has('Técnico temporário');
  const isBolsista = has('Bolsista');
  const isVolunteer = has('Voluntário') || has('Voluntária');
  const isOperationalTeam = isCoordinator || isTechnician || isBolsista || isVolunteer;
  const isMarketing = isCoordinator || user.subgrupo === 'Marketing';
  const needsRevalidation = user.status === 'A revalidar';

  return {
    isCoordinator,
    isTechnician,
    isBolsista,
    isVolunteer,
    isOperationalTeam,
    isMarketing,
    needsRevalidation,
    canManageEvents: isCoordinator || isTechnician,
    canCreateTasks: isCoordinator || isTechnician,
    canDelegateTasks: isCoordinator || isTechnician || isBolsista,
    canUpdateTaskStatus: isOperationalTeam,
    canManageRoles: isCoordinator,
    canRevalidateOthers: isCoordinator,
    canRecordAttendance: isOperationalTeam,
    canWriteReports: isOperationalTeam,
    canAccessOperationalChannels: isOperationalTeam && !needsRevalidation,
    canPostGeneralNotices: isCoordinator,
    canAccessMarketingChannel: (isMarketing || isOperationalTeam) && !needsRevalidation,
  };
}

export function formatUserRoleLabel(user: Person): string {
  const base = user.roles.join(' + ');
  return user.subgrupo ? `${base} · ${user.subgrupo}` : base;
}

export function getRoleCapabilitySummary(user: Person): string {
  const perms = getPermissions(user);
  if (perms.isCoordinator) {
    return 'Acesso total: eventos, papéis/acúmulo, revalidação e avisos gerais';
  }
  if (perms.isBolsista && perms.isTechnician) {
    return 'Acúmulo de função: cria tarefas (Técnico) e delega aos voluntários (Bolsista)';
  }
  if (perms.isTechnician) {
    return 'Define demandas e tarefas por evento e acompanha execução diária';
  }
  if (perms.isBolsista) {
    return 'Delega tarefas aos voluntários, acompanha chamada e diários';
  }
  if (perms.isVolunteer && perms.needsRevalidation) {
    return 'Vínculo pendente de revalidação semestral (D04) para canais internos';
  }
  if (perms.isVolunteer && perms.isMarketing) {
    return 'Executa tarefas, apoia divulgação/marketing, chamada e diários';
  }
  if (perms.isVolunteer) {
    return 'Visualiza suas tarefas em destaque, faz chamada e registra diários';
  }
  if (user.roles.includes('Participante')) {
    return 'Consulta agenda, avisos gerais e acompanha histórico de presenças';
  }
  return 'Acesso inicial de visitante: agenda pública e avisos da comunidade';
}
