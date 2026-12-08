export type DayHours = { open: string; close: string } | null;
/** 0 = domingo … 6 = sábado */
export type WeekHours = Record<"0" | "1" | "2" | "3" | "4" | "5" | "6", DayHours>;

export type BookingRules = {
  /** Intervalo entre os horários oferecidos, em minutos. */
  slotInterval: number;
  /** Quantos atendimentos podem acontecer ao mesmo tempo. */
  capacity: number;
  /** Antecedência mínima para agendar online, em horas. */
  minNoticeHours: number;
  /** Até quantos dias à frente a agenda online fica aberta. */
  maxDaysAhead: number;
  /** Se verdadeiro, agendamentos do site já entram como confirmados. */
  autoConfirm: boolean;
  /** Agenda online ligada/desligada. */
  onlineBooking: boolean;
};

export type Settings = {
  hours: WeekHours;
  rules: BookingRules;
};

/**
 * Horário do site oficial (Ter–Sex 8h–19h · Sáb 7h–16h).
 * O Google Maps mostra Ter–Sex 8h–20h · Sáb 8h–17h: confirme com a Renata e ajuste em /admin/configuracoes.
 */
export const DEFAULT_SETTINGS: Settings = {
  hours: {
    "0": null,
    "1": null,
    "2": { open: "08:00", close: "19:00" },
    "3": { open: "08:00", close: "19:00" },
    "4": { open: "08:00", close: "19:00" },
    "5": { open: "08:00", close: "19:00" },
    "6": { open: "07:00", close: "16:00" },
  },
  rules: {
    slotInterval: 30,
    capacity: 1,
    minNoticeHours: 2,
    maxDaysAhead: 60,
    autoConfirm: false,
    onlineBooking: true,
  },
};

export const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"] as const;
export const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;
