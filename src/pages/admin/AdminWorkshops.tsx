import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  listAllWorkshops,
  listRegistrations,
  saveWorkshop,
  setRegistrationStatus,
  type Workshop,
  type WorkshopRegistration,
} from "@/lib/admin";
import {
  emptyToNull,
  Field,
  formatDateTime,
  fromLocalInput,
  ListState,
  numberOrNull,
  PageHeader,
  selectClassName,
  toLocalInput,
  useAction,
} from "./shared";

const STATUSES: Workshop["status"][] = ["draft", "published", "cancelled"];

const WorkshopForm = ({ workshop, onDone }: { workshop: Workshop | null; onDone: () => void }) => {
  const { run, busy } = useAction();
  const [form, setForm] = useState({
    title: workshop?.title ?? "",
    slug: workshop?.slug ?? "",
    description: workshop?.description ?? "",
    starts_at: toLocalInput(workshop?.starts_at ?? null),
    registration_closes_at: toLocalInput(workshop?.registration_closes_at ?? null),
    duration_minutes: workshop?.duration_minutes?.toString() ?? "60",
    age_min: workshop?.age_min?.toString() ?? "",
    age_max: workshop?.age_max?.toString() ?? "",
    format: workshop?.format ?? "Online",
    seat_limit: workshop?.seat_limit?.toString() ?? "",
    price: workshop?.price?.toString() ?? "",
    status: workshop?.status ?? ("draft" as Workshop["status"]),
  });
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const price = numberOrNull(form.price);
    const ok = await run(
      () =>
        saveWorkshop(
          {
            title: form.title.trim(),
            slug: form.slug.trim(),
            description: emptyToNull(form.description),
            starts_at: fromLocalInput(form.starts_at)!,
            registration_closes_at: fromLocalInput(form.registration_closes_at),
            duration_minutes: numberOrNull(form.duration_minutes),
            age_min: numberOrNull(form.age_min),
            age_max: numberOrNull(form.age_max),
            format: emptyToNull(form.format),
            seat_limit: Number(form.seat_limit),
            is_free: !price,
            price: price || null,
            status: form.status,
          },
          workshop?.id,
        ),
      workshop ? "Workshop updated" : "Workshop added",
    );
    if (ok) onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Title" htmlFor="workshop-title">
        <Input id="workshop-title" value={form.title} onChange={set("title")} required />
      </Field>
      <Field label="Web address name" htmlFor="workshop-slug" hint="The page will be at /workshops/this-name.">
        <Input id="workshop-slug" value={form.slug} onChange={set("slug")} pattern="[a-z0-9]+(-[a-z0-9]+)*" required />
      </Field>
      <Field label="Description" htmlFor="workshop-description">
        <Textarea id="workshop-description" value={form.description} onChange={set("description")} rows={3} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Starts (your local time)" htmlFor="workshop-starts">
          <Input id="workshop-starts" type="datetime-local" value={form.starts_at} onChange={set("starts_at")} required />
        </Field>
        <Field label="Registration closes" htmlFor="workshop-closes" hint="Leave empty to close when the workshop starts.">
          <Input id="workshop-closes" type="datetime-local" value={form.registration_closes_at} onChange={set("registration_closes_at")} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Seat limit" htmlFor="workshop-seats">
          <Input id="workshop-seats" type="number" min={1} value={form.seat_limit} onChange={set("seat_limit")} required />
        </Field>
        <Field label="Minutes" htmlFor="workshop-duration">
          <Input id="workshop-duration" type="number" min={1} value={form.duration_minutes} onChange={set("duration_minutes")} />
        </Field>
        <Field label="Youngest age" htmlFor="workshop-age-min">
          <Input id="workshop-age-min" type="number" min={0} value={form.age_min} onChange={set("age_min")} />
        </Field>
        <Field label="Oldest age" htmlFor="workshop-age-max">
          <Input id="workshop-age-max" type="number" min={0} value={form.age_max} onChange={set("age_max")} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Format" htmlFor="workshop-format">
          <Input id="workshop-format" value={form.format} onChange={set("format")} />
        </Field>
        <Field label="Price" htmlFor="workshop-price" hint="Leave empty for a free workshop.">
          <Input id="workshop-price" type="number" min={0} step="0.01" value={form.price} onChange={set("price")} />
        </Field>
        <Field label="Status" htmlFor="workshop-status">
          <select id="workshop-status" className={selectClassName} value={form.status} onChange={set("status")}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </Field>
      </div>
      <DialogFooter>
        <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save workshop"}</Button>
      </DialogFooter>
    </form>
  );
};

const Registrations = ({ workshop }: { workshop: Workshop }) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["admin", "registrations", workshop.id],
    queryFn: () => listRegistrations(workshop.id),
  });
  const { run, busy } = useAction();
  const confirmed = (data ?? []).filter((registration) => registration.status === "confirmed").length;
  const act = (registration: WorkshopRegistration, status: WorkshopRegistration["status"], message: string) =>
    run(() => setRegistrationStatus(registration.id, status), message);

  return (
    <>
      <p className="text-sm text-muted-foreground">
        {confirmed} of {workshop.seat_limit} seats confirmed. A seat must be free before someone can be promoted from the waiting list.
      </p>
      <ListState isLoading={isLoading} error={error} isEmpty={(data ?? []).length === 0} emptyText="No registrations yet.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Guardian</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(data ?? []).map((registration) => (
              <TableRow key={registration.id}>
                <TableCell>
                  <p className="font-medium">{registration.student_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {[registration.student_age && `Age ${registration.student_age}`, registration.student_grade, registration.city]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </TableCell>
                <TableCell>{registration.guardian_name}</TableCell>
                <TableCell>
                  <p>{registration.guardian_email}</p>
                  <p className="text-xs text-muted-foreground">{registration.guardian_phone}</p>
                </TableCell>
                <TableCell>
                  <Badge variant={registration.status === "confirmed" ? "default" : "secondary"}>{registration.status}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    {registration.status === "waitlisted" && (
                      <Button size="sm" disabled={busy} onClick={() => act(registration, "confirmed", `${registration.student_name} has a seat`)}>
                        Give a seat
                      </Button>
                    )}
                    {registration.status !== "cancelled" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive"
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm(`Cancel ${registration.student_name}'s registration?`)) act(registration, "cancelled", "Registration cancelled");
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListState>
    </>
  );
};

type DialogState = { kind: "edit"; workshop: Workshop | null } | { kind: "registrations"; workshop: Workshop } | null;

const AdminWorkshops = () => {
  const { data: workshops, isLoading, error } = useQuery({ queryKey: ["admin", "workshops"], queryFn: listAllWorkshops });
  const [dialog, setDialog] = useState<DialogState>(null);

  return (
    <>
      <PageHeader
        title="Workshops"
        description="Free and paid workshops. The seat limit is enforced by the database; extra registrations join the waiting list."
        action={<Button onClick={() => setDialog({ kind: "edit", workshop: null })}>Add a workshop</Button>}
      />
      <ListState isLoading={isLoading} error={error} isEmpty={(workshops ?? []).length === 0} emptyText="No workshops yet.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Workshop</TableHead>
              <TableHead>When (Pakistan time)</TableHead>
              <TableHead>Seats</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(workshops ?? []).map((workshop) => (
              <TableRow key={workshop.id}>
                <TableCell>
                  <p className="font-medium">{workshop.title}</p>
                  <p className="text-xs text-muted-foreground">/workshops/{workshop.slug}</p>
                </TableCell>
                <TableCell>{formatDateTime(workshop.starts_at)}</TableCell>
                <TableCell>{workshop.seat_limit}</TableCell>
                <TableCell>
                  <Badge variant={workshop.status === "published" ? "default" : "secondary"}>{workshop.status}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => setDialog({ kind: "registrations", workshop })}>Registrations</Button>
                    <Button variant="outline" size="sm" onClick={() => setDialog({ kind: "edit", workshop })}>Edit</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListState>

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
          {dialog?.kind === "edit" && (
            <>
              <DialogHeader>
                <DialogTitle>{dialog.workshop ? `Edit ${dialog.workshop.title}` : "Add a workshop"}</DialogTitle>
                <DialogDescription>Visible to everyone once published.</DialogDescription>
              </DialogHeader>
              <WorkshopForm workshop={dialog.workshop} onDone={() => setDialog(null)} />
            </>
          )}
          {dialog?.kind === "registrations" && (
            <>
              <DialogHeader>
                <DialogTitle>Registrations: {dialog.workshop.title}</DialogTitle>
                <DialogDescription>In the order they arrived.</DialogDescription>
              </DialogHeader>
              <Registrations workshop={dialog.workshop} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminWorkshops;
