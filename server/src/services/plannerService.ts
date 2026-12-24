export interface StudyTaskInput {
  subject: string;
  examDate: string; // YYYY-MM-DD
  dailyHours: number;
  today?: string; // YYYY-MM-DD
}

export interface ScheduledTask {
  scheduled_date: string;
  task_title: string;
  daily_hours: number;
  done: boolean;
}

export function generateSchedule(input: StudyTaskInput): ScheduledTask[] {
  const start = new Date(input.today || new Date().toISOString().slice(0, 10));
  const end = new Date(input.examDate);
  const diffDays = Math.max(
    1,
    Math.min(30, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)))
  );

  const templates = [
    `${input.subject}: Read summary & key concepts`,
    `${input.subject}: Review SM-2 flashcards`,
    `${input.subject}: Timed Quiz & weak-topic drill`,
  ];

  return Array.from({ length: diffDays }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return {
      scheduled_date: d.toISOString().slice(0, 10),
      task_title: templates[i % templates.length],
      daily_hours: input.dailyHours,
      done: false,
    };
  });
}

export function rescheduleMissedTasks<T extends { scheduled_date: string; done: boolean }>(
  tasks: T[],
  today: string
): T[] {
  let offset = 0;
  return tasks.map((t) => {
    if (!t.done && t.scheduled_date < today) {
      const next = new Date(today);
      next.setDate(next.getDate() + offset);
      offset += 1;
      return { ...t, scheduled_date: next.toISOString().slice(0, 10) };
    }
    return t;
  });
}
