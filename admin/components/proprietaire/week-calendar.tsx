"use client";

import { parseDay, toMinutes } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Appointment, Service, TeamMember } from "@/types/proprietaire";

const HOUR_HEIGHT = 60;
const weekday = new Intl.DateTimeFormat("fr-FR", { weekday: "short" });

interface CalendarDay {
  date: string;
  open: boolean;
  start: string;
  end: string;
}

interface WeekCalendarProps {
  days: CalendarDay[];
  today: string;
  appointments: Appointment[];
  services: Pick<Service, "id" | "durationMinutes">[];
  team: Pick<TeamMember, "id" | "name" | "color">[];
  onSelect: (appointment: Appointment) => void;
}

/**
 * Week grid: one column per day, appointments placed by time and colored by
 * professional. Each professional has their own lane inside a day.
 */
export function WeekCalendar({ days, today, appointments, services, team, onSelect }: WeekCalendarProps) {
  const openDays = days.filter((day) => day.open);
  const first = openDays.length ? Math.min(...openDays.map((day) => toMinutes(day.start))) : 9 * 60;
  const last = openDays.length ? Math.max(...openDays.map((day) => toMinutes(day.end))) : 19 * 60;
  const startHour = Math.floor(first / 60);
  const hours = Array.from({ length: Math.ceil(last / 60) - startHour }, (_, index) => startHour + index);
  const top = (minutes: number) => ((minutes - startHour * 60) / 60) * HOUR_HEIGHT;

  return (
    <div className="overflow-x-auto rounded-xl border bg-card">
      <div className="grid min-w-[800px] grid-cols-[56px_repeat(7,minmax(0,1fr))]">
        {/* Day headers */}
        <div className="border-b" />
        {days.map((day) => (
          <div key={day.date} className="flex flex-col items-center border-b border-l py-2">
            <span className="text-xs text-muted-foreground uppercase">{weekday.format(parseDay(day.date))}</span>
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-full font-bold",
                day.date === today && "bg-primary text-primary-foreground",
              )}
            >
              {parseDay(day.date).getDate()}
            </span>
          </div>
        ))}

        {/* Hours */}
        <div className="relative" style={{ height: hours.length * HOUR_HEIGHT }}>
          {hours.map((hour) => (
            <span key={hour} className="absolute right-2 text-xs text-muted-foreground" style={{ top: top(hour * 60) }}>
              {hour}h
            </span>
          ))}
        </div>

        {days.map((day) => (
          <div key={day.date} className={cn("relative border-l", !day.open && "bg-muted")} style={{ height: hours.length * HOUR_HEIGHT }}>
            {hours.map((hour) => (
              <div key={hour} className="absolute inset-x-0 border-t" style={{ top: top(hour * 60) }} />
            ))}
            {!day.open && <span className="absolute inset-x-0 top-3 text-center text-xs font-semibold text-muted-foreground">Fermé</span>}

            {appointments
              .filter((appointment) => appointment.date === day.date)
              .map((appointment) => {
                const service = services.find((item) => item.id === appointment.serviceId);
                const lane = team.findIndex((member) => member.id === appointment.memberId);
                const member = team[lane];
                if (!service || !member) return null;
                const start = toMinutes(appointment.start);
                const cancelled = appointment.status === "CANCELLED" || appointment.status === "REJECTED";
                return (
                  <button
                    key={appointment.id}
                    type="button"
                    onClick={() => onSelect(appointment)}
                    className={cn(
                      "absolute overflow-hidden rounded-md border px-1.5 py-1 text-left text-xs hover:shadow-md",
                      appointment.status === "PENDING" && "border-dashed",
                      cancelled && "line-through opacity-50",
                    )}
                    style={{
                      top: top(start) + 1,
                      height: Math.max((service.durationMinutes / 60) * HOUR_HEIGHT - 2, 22),
                      left: `calc(${(lane / team.length) * 100}% + 2px)`,
                      width: `calc(${100 / team.length}% - 4px)`,
                      borderColor: member.color,
                      backgroundColor: `color-mix(in oklch, ${member.color} 15%, var(--card))`,
                    }}
                  >
                    <span className="block font-bold">{appointment.start}</span>
                    <span className="block truncate">{appointment.clientName}</span>
                  </button>
                );
              })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 border-t px-4 py-2 text-xs text-muted-foreground">
        {team.map((member) => (
          <span key={member.id} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: member.color }} />
            {member.name}
          </span>
        ))}
        <span>Bordure pointillée : à confirmer</span>
      </div>
    </div>
  );
}
