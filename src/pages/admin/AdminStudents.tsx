import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  deleteStudent,
  linkParent,
  listStudents,
  listUsers,
  saveStudent,
  setStudentLogin,
  unlinkParent,
  type StudentWithParents,
} from "@/lib/admin";
import { emptyToNull, Field, ListState, PageHeader, useAction } from "./shared";

type DialogState =
  | { kind: "edit"; student: StudentWithParents | null }
  | { kind: "link"; student: StudentWithParents }
  | { kind: "login"; student: StudentWithParents }
  | null;

const StudentForm = ({ student, onDone }: { student: StudentWithParents | null; onDone: () => void }) => {
  const { run, busy } = useAction();
  const [form, setForm] = useState({
    full_name: student?.full_name ?? "",
    date_of_birth: student?.date_of_birth ?? "",
    grade: student?.grade ?? "",
    school: student?.school ?? "",
    city: student?.city ?? "",
    country: student?.country ?? "",
  });
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: e.target.value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const ok = await run(
      () =>
        saveStudent(
          {
            full_name: form.full_name.trim(),
            date_of_birth: emptyToNull(form.date_of_birth),
            grade: emptyToNull(form.grade),
            school: emptyToNull(form.school),
            city: emptyToNull(form.city),
            country: emptyToNull(form.country),
          },
          student?.id,
        ),
      student ? "Student updated" : "Student added",
    );
    if (ok) onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Full name" htmlFor="student-name">
        <Input id="student-name" value={form.full_name} onChange={set("full_name")} required />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date of birth" htmlFor="student-dob">
          <Input id="student-dob" type="date" value={form.date_of_birth} onChange={set("date_of_birth")} />
        </Field>
        <Field label="Grade" htmlFor="student-grade">
          <Input id="student-grade" value={form.grade} onChange={set("grade")} />
        </Field>
        <Field label="School" htmlFor="student-school">
          <Input id="student-school" value={form.school} onChange={set("school")} />
        </Field>
        <Field label="City" htmlFor="student-city">
          <Input id="student-city" value={form.city} onChange={set("city")} />
        </Field>
        <Field label="Country" htmlFor="student-country">
          <Input id="student-country" value={form.country} onChange={set("country")} />
        </Field>
      </div>
      <DialogFooter>
        <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Save student"}</Button>
      </DialogFooter>
    </form>
  );
};

const LinkParentForm = ({ student, onDone }: { student: StudentWithParents; onDone: () => void }) => {
  const { run, busy } = useAction();
  const [email, setEmail] = useState("");
  const [relationship, setRelationship] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const ok = await run(() => linkParent(student.id, email, relationship), `Parent linked to ${student.full_name}`);
    if (ok) onDone();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Parent's account email" htmlFor="link-email" hint="The parent must already have signed up.">
        <Input id="link-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </Field>
      <Field label="Relationship" htmlFor="link-relationship">
        <Input id="link-relationship" placeholder="Mother, father, guardian" value={relationship} onChange={(e) => setRelationship(e.target.value)} />
      </Field>
      <DialogFooter>
        <Button type="submit" disabled={busy}>{busy ? "Linking..." : "Link parent"}</Button>
      </DialogFooter>
    </form>
  );
};

const LoginForm = ({ student, currentEmail, onDone }: { student: StudentWithParents; currentEmail: string | null; onDone: () => void }) => {
  const { run, busy } = useAction();
  const [email, setEmail] = useState("");

  return (
    <div className="space-y-4">
      {currentEmail && (
        <div className="flex items-center justify-between rounded-md border p-3 text-sm">
          <span>Signs in as <strong>{currentEmail}</strong></span>
          <Button
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={async () => {
              if (await run(() => setStudentLogin(student.id, null), "Login removed")) onDone();
            }}
          >
            Remove
          </Button>
        </div>
      )}
      <form
        className="space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          if (await run(() => setStudentLogin(student.id, email), `${student.full_name} can now sign in`)) onDone();
        }}
      >
        <Field label="Student's account email" htmlFor="login-email" hint="Invite the student from Users & roles first, with the student role.">
          <Input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <DialogFooter>
          <Button type="submit" disabled={busy}>{busy ? "Saving..." : "Attach login"}</Button>
        </DialogFooter>
      </form>
    </div>
  );
};

const AdminStudents = () => {
  const { data: students, isLoading, error } = useQuery({ queryKey: ["admin", "students"], queryFn: listStudents });
  const { data: users } = useQuery({ queryKey: ["admin", "users"], queryFn: listUsers });
  const { run, busy } = useAction();
  const [dialog, setDialog] = useState<DialogState>(null);
  const [search, setSearch] = useState("");

  const emailOf = (userId: string | null) => users?.find((user) => user.id === userId)?.email ?? null;
  const shown = (students ?? []).filter((student) => student.full_name.toLowerCase().includes(search.trim().toLowerCase()));
  const close = () => setDialog(null);

  return (
    <>
      <PageHeader
        title="Students"
        description="Every child on record. Linking a parent to an existing student is done here, by an admin only."
        action={<Button onClick={() => setDialog({ kind: "edit", student: null })}>Add a student</Button>}
      />
      <Input
        aria-label="Search students"
        placeholder="Search by name"
        className="mb-4 max-w-sm"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <ListState isLoading={isLoading} error={error} isEmpty={shown.length === 0} emptyText="No students yet.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Grade</TableHead>
              <TableHead>School</TableHead>
              <TableHead>Parents</TableHead>
              <TableHead>Own login</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((student) => (
              <TableRow key={student.id}>
                <TableCell className="font-medium">{student.full_name}</TableCell>
                <TableCell>{student.grade ?? "—"}</TableCell>
                <TableCell>{student.school ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1.5">
                    {student.parent_students.length === 0 && <span className="text-sm text-muted-foreground">No parent linked</span>}
                    {student.parent_students.map(({ profiles: parent, relationship }) =>
                      parent ? (
                        <Badge key={parent.id} variant="secondary" className="gap-1">
                          {parent.full_name}
                          {relationship ? ` (${relationship})` : ""}
                          <button
                            type="button"
                            aria-label={`Unlink ${parent.full_name} from ${student.full_name}`}
                            disabled={busy}
                            onClick={() => {
                              if (window.confirm(`Unlink ${parent.full_name} from ${student.full_name}? They will no longer see this child.`)) {
                                run(() => unlinkParent(student.id, parent.id), "Parent unlinked");
                              }
                            }}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ) : null,
                    )}
                  </div>
                </TableCell>
                <TableCell>{emailOf(student.user_id) ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => setDialog({ kind: "link", student })}>Link parent</Button>
                    <Button variant="outline" size="sm" onClick={() => setDialog({ kind: "login", student })}>Login</Button>
                    <Button variant="outline" size="sm" onClick={() => setDialog({ kind: "edit", student })}>Edit</Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      disabled={busy}
                      onClick={() => {
                        if (window.confirm(`Delete ${student.full_name} and all their enrollments and attendance? This cannot be undone.`)) {
                          run(() => deleteStudent(student.id), "Student deleted");
                        }
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </ListState>

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && close()}>
        <DialogContent>
          {dialog?.kind === "edit" && (
            <>
              <DialogHeader>
                <DialogTitle>{dialog.student ? `Edit ${dialog.student.full_name}` : "Add a student"}</DialogTitle>
                <DialogDescription>Details can be changed later.</DialogDescription>
              </DialogHeader>
              <StudentForm student={dialog.student} onDone={close} />
            </>
          )}
          {dialog?.kind === "link" && (
            <>
              <DialogHeader>
                <DialogTitle>Link a parent to {dialog.student.full_name}</DialogTitle>
                <DialogDescription>The parent will see this child's courses, attendance and workshops.</DialogDescription>
              </DialogHeader>
              <LinkParentForm student={dialog.student} onDone={close} />
            </>
          )}
          {dialog?.kind === "login" && (
            <>
              <DialogHeader>
                <DialogTitle>Login for {dialog.student.full_name}</DialogTitle>
                <DialogDescription>Lets the student sign in and see only their own records.</DialogDescription>
              </DialogHeader>
              <LoginForm student={dialog.student} currentEmail={emailOf(dialog.student.user_id)} onDone={close} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AdminStudents;
