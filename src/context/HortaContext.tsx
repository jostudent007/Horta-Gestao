import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { storageService } from '../services/storageService';
import type {
  AttendanceStatus,
  ChannelId,
  HortaData,
  HortaEvent,
  LinkStatus,
  Person,
  Report,
  ReportStatus,
  Role,
  Task,
  TaskStatus,
} from '../types';

export interface NewEventInput {
  title: string;
  day: number;
  month?: 'NOV' | 'DEZ';
  time: string;
  publico: string;
  category?: string;
}

export interface NewTaskInput {
  eventId: string;
  title: string;
  description: string;
  assignee: string;
  assigneePersonId?: string;
  delegator: string;
}

export interface NewVisitorInput {
  name: string;
  email: string;
  universityLink: string;
  firstEventId?: string;
  motivation?: string;
}

export interface NewReportInput {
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

interface HortaContextValue {
  data: HortaData;
  toastMessage: string | null;
  showToast: (message: string) => void;
  communityPeople: Person[];
  getFeaturedEvent: () => HortaEvent;
  addEvent: (input: NewEventInput) => HortaEvent;
  updateEvent: (eventId: string, input: Partial<NewEventInput>) => void;
  addTask: (input: NewTaskInput) => Task;
  cycleTaskStatus: (taskId: string) => TaskStatus | null;
  delegateTask: (taskId: string, assignee: string, delegator: string, assigneePersonId?: string) => void;
  updatePersonRoles: (personId: string, roles: Role[], status: LinkStatus) => void;
  revalidatePerson: (personId: string) => void;
  revalidateAllPending: () => void;
  addVisitor: (input: NewVisitorInput) => Person;
  setAttendanceStatus: (personId: string, status: AttendanceStatus) => void;
  saveReport: (reportId: string, patch: Pick<Report, 'done' | 'notDone' | 'how' | 'status'>) => void;
  addReport: (input: NewReportInput) => Report;
  deleteReport: (reportId: string) => void;
  publishMessage: (channel: ChannelId, author: string, body: string, title?: string) => void;
  resetDemoData: () => void;
}

const HortaContext = createContext<HortaContextValue | null>(null);

export function HortaProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<HortaData>(() => storageService.loadData());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    storageService.saveData(data);
  }, [data]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const communityPeople = useMemo(
    () => data.people.filter((person) => !person.isSystemCoordinator),
    [data.people],
  );

  const getFeaturedEvent = useCallback(() => {
    return data.events.find((e) => e.featured) ?? data.events[0];
  }, [data.events]);

  const addEvent = useCallback((input: NewEventInput): HortaEvent => {
    const month = input.month ?? 'NOV';
    const monthLabel = month === 'NOV' ? 'nov' : 'dez';
    const created: HortaEvent = {
      id: `ev-${Date.now()}`,
      day: input.day,
      month,
      dateLabel: `${String(input.day).padStart(2, '0')} ${monthLabel} 2026`,
      time: input.time,
      title: input.title.trim(),
      category: input.category ?? 'Extensão',
      status: 'Programada',
      publico: input.publico.trim() || 'Comunidade',
      local: 'Horta Comunitária, UFRN',
    };
    setData((prev) => ({ ...prev, events: [...prev.events, created] }));
    return created;
  }, []);

  const updateEvent = useCallback((eventId: string, input: Partial<NewEventInput>) => {
    setData((prev) => ({
      ...prev,
      events: prev.events.map((ev) => {
        if (ev.id !== eventId) return ev;
        const nextDay = input.day ?? ev.day;
        const nextMonth = input.month ?? ev.month;
        const monthLabel = nextMonth === 'NOV' ? 'nov' : 'dez';
        return {
          ...ev,
          title: input.title?.trim() || ev.title,
          day: nextDay,
          month: nextMonth,
          dateLabel: `${String(nextDay).padStart(2, '0')} ${monthLabel} 2026`,
          time: input.time?.trim() || ev.time,
          publico: input.publico?.trim() || ev.publico,
        };
      }),
    }));
  }, []);

  const addTask = useCallback((input: NewTaskInput): Task => {
    const created: Task = {
      id: `t-${Date.now()}`,
      eventId: input.eventId,
      title: input.title.trim(),
      description: input.description.trim(),
      delegator: input.delegator,
      assignee: input.assignee,
      assigneePersonId: input.assigneePersonId,
      status: 'A fazer',
    };
    setData((prev) => ({ ...prev, tasks: [created, ...prev.tasks] }));
    return created;
  }, []);

  const cycleTaskStatus = useCallback(
    (taskId: string): TaskStatus | null => {
      const order: TaskStatus[] = ['A fazer', 'Em andamento', 'Concluída'];
      const target = data.tasks.find((t) => t.id === taskId);
      if (!target) return null;
      const nextStatus = order[(order.indexOf(target.status) + 1) % order.length];
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t)),
      }));
      return nextStatus;
    },
    [data.tasks],
  );

  const delegateTask = useCallback(
    (taskId: string, assignee: string, delegator: string, assigneePersonId?: string) => {
      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, assignee, delegator, assigneePersonId } : t,
        ),
      }));
    },
    [],
  );

  const updatePersonRoles = useCallback((personId: string, roles: Role[], status: LinkStatus) => {
    setData((prev) => ({
      ...prev,
      people: prev.people.map((person) =>
        person.id === personId
          ? { ...person, roles: roles.length > 0 ? roles : person.roles, status }
          : person,
      ),
    }));
  }, []);

  const revalidatePerson = useCallback((personId: string) => {
    setData((prev) => ({
      ...prev,
      people: prev.people.map((person) =>
        person.id === personId ? { ...person, status: 'Ativo' } : person,
      ),
    }));
  }, []);

  const revalidateAllPending = useCallback(() => {
    setData((prev) => ({
      ...prev,
      people: prev.people.map((person) =>
        person.status === 'A revalidar' ? { ...person, status: 'Ativo' } : person,
      ),
    }));
  }, []);

  const addVisitor = useCallback((input: NewVisitorInput): Person => {
    const created: Person = {
      id: `p-${Date.now()}`,
      name: input.name.trim(),
      email: input.email.trim(),
      roles: ['Visitante'],
      status: 'Ativo',
      universityLink: input.universityLink,
      firstEventId: input.firstEventId,
      motivation: input.motivation?.trim(),
      attendanceCount: 1,
    };
    setData((prev) => ({ ...prev, people: [...prev.people, created] }));
    return created;
  }, []);

  const setAttendanceStatus = useCallback((personId: string, status: AttendanceStatus) => {
    setData((prev) => ({
      ...prev,
      attendance: prev.attendance.map((item) =>
        item.personId === personId ? { ...item, status } : item,
      ),
    }));
  }, []);

  const saveReport = useCallback(
    (reportId: string, patch: Pick<Report, 'done' | 'notDone' | 'how' | 'status'>) => {
      setData((prev) => ({
        ...prev,
        reports: prev.reports.map((rep) => (rep.id === reportId ? { ...rep, ...patch } : rep)),
      }));
    },
    [],
  );

  const addReport = useCallback((input: NewReportInput): Report => {
    const created: Report = {
      id: `rep-${Date.now()}`,
      ...input,
    };
    setData((prev) => ({ ...prev, reports: [created, ...prev.reports] }));
    return created;
  }, []);

  const deleteReport = useCallback((reportId: string) => {
    setData((prev) => ({
      ...prev,
      reports: prev.reports.filter((rep) => rep.id !== reportId),
    }));
  }, []);

  const publishMessage = useCallback(
    (channel: ChannelId, author: string, body: string, title?: string) => {
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}h${String(now.getMinutes()).padStart(2, '0')}`;
      setData((prev) => ({
        ...prev,
        messages: {
          ...prev.messages,
          [channel]: [
            {
              id: `msg-${Date.now()}`,
              author,
              time,
              title: title ?? (channel === 'geral' ? 'Novo aviso publicado' : 'Nova atualização no tópico'),
              body: body.trim(),
              hasEventLink: false,
            },
            ...prev.messages[channel],
          ],
        },
      }));
    },
    [],
  );

  const resetDemoData = useCallback(() => {
    const fresh = storageService.resetData();
    setData(fresh);
    showToast('Dados de demonstração (2026.2) restaurados.');
  }, [showToast]);

  const value = useMemo<HortaContextValue>(
    () => ({
      data,
      toastMessage,
      showToast,
      communityPeople,
      getFeaturedEvent,
      addEvent,
      updateEvent,
      addTask,
      cycleTaskStatus,
      delegateTask,
      updatePersonRoles,
      revalidatePerson,
      revalidateAllPending,
      addVisitor,
      setAttendanceStatus,
      saveReport,
      addReport,
      deleteReport,
      publishMessage,
      resetDemoData,
    }),
    [
      data,
      toastMessage,
      showToast,
      communityPeople,
      getFeaturedEvent,
      addEvent,
      updateEvent,
      addTask,
      cycleTaskStatus,
      delegateTask,
      updatePersonRoles,
      revalidatePerson,
      revalidateAllPending,
      addVisitor,
      setAttendanceStatus,
      saveReport,
      addReport,
      deleteReport,
      publishMessage,
      resetDemoData,
    ],
  );

  return <HortaContext.Provider value={value}>{children}</HortaContext.Provider>;
}

export function useHorta(): HortaContextValue {
  const ctx = useContext(HortaContext);
  if (!ctx) {
    throw new Error('useHorta deve ser utilizado dentro de <HortaProvider>');
  }
  return ctx;
}
