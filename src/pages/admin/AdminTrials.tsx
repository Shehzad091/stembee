import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  getTrialSettings,
  listTrialBookings,
  saveTrialSettings,
  setTrialStatus,
  type TrialBooking,
} from "@/lib/admin";
import { Field, formatDateTime, ListState, PageHeader, selectClassName, useAction } from "./shared";

const STATUSES: TrialBooking["status"][] = ["booked", "attended", "no_show", "cancelled"];
const label = (status: string) => status.replace("_", " ");

const SettingsCard = () => {
  const { data } = useQuery({ queryKey: ["admin", "trial-settings"], queryFn: getTrialSettings });
  const { run, busy } = useAction();
  const [form, setForm] = useState({ capacity: "", notice: "", days: "", times: "" });

  useEffect(() => {
    if (data) {
      setForm({
        capacity: String(data.slot_capacity),
        notice: String(data.min_notice_hours),
        days: String(data.max_days_ahead),
        times: data.slot_times_utc.map((time) => time.slice(0, 5)).join(", "),
      });
    }
  }, [data]);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle className="text-lg">Booking rules</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            run(
              () =>
                saveTrialSettings({
                  slot_capacity: Number(form.capacity),
                  min_notice_hours: Number(form.notice),
                  max_days_ahead: Number(form.days),
                  slot_times_utc: form.times.split(",").map((time) => time.trim()).filter(Boolean),
                }),
              "Booking rules saved",
            );
          }}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Bookings per slot" htmlFor="trial-capacity">
              <Input id="trial-capacity" type="number" min={1} value={form.capacity} onChange={set("capacity")} required />
            </Field>
            <Field label="Minimum notice (hours)" htmlFor="trial-notice">
              <Input id="trial-notice" type="number" min={0} value={form.notice} onChange={set("notice")} required />
            </Field>
            <Field label="Bookable days ahead" htmlFor="trial-days">
              <Input id="trial-days" type="number" min={1} value={form.days} onChange={set("days")} required />
            </Field>
          </div>
          <Field
            label="Slot start times (UTC)"
            htmlFor="trial-times"
            hint="Comma separated, 24-hour, in UTC. Pakistan time is UTC+5, so 13:00 here is 6:00 PM in Pakistan."
          >
            <Input id="trial-times" value={form.times} onChange={set("times")} pattern="\s*\d{1,2}:\d{2}(\s*,\s*\d{1,2}:\d{2})*\s*" required />
          </Field>
          <Button type="submit" disabled={busy || !data}>{busy ? "Saving..." : "Save rules"}</Button>
        </form>
      </CardContent>
    </Card>
  );
};

const AdminTrials = () => {
  const { data: bookings, isLoading, error } = useQuery({ queryKey: ["admin", "trials"], queryFn: listTrialBookings });
  const { run, busy } = useAction();
  const [upcomingOnly, setUpcomingOnly] = useState(true);

  const now = Date.now();
  const shown = (bookings ?? [])
    .filter((booking) => !upcomingOnly || new Date(booking.slot_start).getTime() >= now)
    .sort((a, b) => (upcomingOnly ? a.slot_start.localeCompare(b.slot_start) : b.slot_start.localeCompare(a.slot_start)));

  return (
    <>
      <PageHeader title="Trial bookings" description="Free trial classes booked from the website." />
      <SettingsCard />
      <div className="mb-4 flex gap-2" role="tablist" aria-label="Which bookings">
        <Button role="tab" aria-selected={upcomingOnly} size="sm" variant={upcomingOnly ? "default" : "outline"} onClick={() => setUpcomingOnly(true)}>
          Upcoming
        </Button>
        <Button role="tab" aria-selected={!upcomingOnly} size="sm" variant={!upcomingOnly ? "default" : "outline"} onClick={() => setUpcomingOnly(false)}>
          All
        </Button>
      </div>
      <ListState isLoading={isLoading} error={error} isEmpty={shown.length === 0} emptyText={upcomingOnly ? "No upcoming trial classes." : "No trial bookings yet."}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>When (Pakistan time)</TableHead>
              <TableHead>Parent</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Grade</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((booking) => (
              <TableRow key={booking.id}>
                <TableCell className="font-medium">{formatDateTime(booking.slot_start)}</TableCell>
                <TableCell>{booking.parent_name}</TableCell>
                <TableCell>
                  <p>{booking.email}</p>
                  <p className="text-xs text-muted-foreground">{booking.phone}</p>
                </TableCell>
                <TableCell>{booking.child_grade ?? "—"}</TableCell>
                <TableCell>
                  <select
                    aria-label={`Status of ${booking.parent_name}'s booking`}
                    className={`${selectClassName} w-36`}
                    value={booking.status}
                    disabled={busy}
                    onChange={(e) =>
                      run(() => setTrialStatus(booking.id, e.target.value as TrialBooking["status"]), "Booking updated")
                    }
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>{label(status)}</option>
                    ))}
                  </select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListState>
    </>
  );
};

export default AdminTrials;
