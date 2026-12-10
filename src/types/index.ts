export type Role =
  | 'Coordenadora'
  | 'Técnico'
  | 'Técnico temporário'
  | 'Bolsista'
  | 'Voluntário'
  | 'Voluntária'
  | 'Participante'
  | 'Visitante';

export type LinkStatus = 'Ativo' | 'A revalidar';

export interface Person {
  id: string;
  name: string;
  roles: Role[];
  status: LinkStatus;
  email: string;
  subgrupo?: 'Marketing';
  universityLink?: string;
  firstEventId?: string;
  motivation?: string;
  attendanceCount?: number;
  isSystemCoordinator?: boolean;
}

export type EventMonth = 'NOV' | 'DEZ';

export type EventStatus = 'Concluída' | 'Programada' | 'Em organização';

export interface HortaEvent {
  id: string;
  day: number;
  month: EventMonth;
  dateLabel: string;
  time: string;
  title: string;
  category: string;
  status: EventStatus;
  publico: string;
  local: string;
  featured?: boolean;
}

export type TaskStatus = 'A fazer' | 'Em andamento' | 'Concluída';

export interface Task {
  id: string;
  eventId: string;
  title: string;
  description?: string;
  delegator: string;
  assignee: string;
  assigneePersonId?: string;
  status: TaskStatus;
}

export type AttendanceStatus = 'Presente' | 'Ausente' | 'Pendente';

export interface AttendanceRecord {
  id: string;
  eventId: string;
  personId: string;
  name: string;
  role: string;
  status: AttendanceStatus;
}

export type ReportStatus = 'Rascunho' | 'Enviado' | 'Pendente';

export interface Report {
  id: string;
  eventId?: string;
  date: string;
  fullDate: string;
  visit: string;
  author: string;
  role: string;
  status: ReportStatus;
  done: string;
  notDone: string;
  how: string;
}

export type ChannelId = 'geral' | 'equipe' | 'tarefas' | 'marketing';

export interface ChannelMessage {
  id: string;
  author: string;
  time: string;
  title?: string;
  body: string;
  hasEventLink?: boolean;
  eventId?: string;
}

export interface HortaData {
  semester: string;
  events: HortaEvent[];
  tasks: Task[];
  people: Person[];
  attendance: AttendanceRecord[];
  reports: Report[];
  messages: Record<ChannelId, ChannelMessage[]>;
}
