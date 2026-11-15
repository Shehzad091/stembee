import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ROLES, grantRole, inviteUser, listUsers, revokeRole, type AppRole } from "@/lib/admin";
import { Field, ListState, PageHeader, selectClassName, useAction } from "./shared";

const InviteDialog = () => {
  const { run, busy } = useAction();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<AppRole>("instructor");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const ok = await run(() => inviteUser({ email, fullName, role }), `Invitation sent to ${email}`);
    if (ok) {
      setOpen(false);
      setEmail("");
      setFullName("");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Invite a user</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite a user</DialogTitle>
          <DialogDescription>They get an email with a link to set their password.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <Field label="Full name" htmlFor="invite-name">
            <Input id="invite-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
          </Field>
          <Field label="Email" htmlFor="invite-email">
            <Input id="invite-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label="Role" htmlFor="invite-role">
            <select id="invite-role" className={selectClassName} value={role} onChange={(e) => setRole(e.target.value as AppRole)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </Field>
          <DialogFooter>
            <Button type="submit" disabled={busy}>{busy ? "Sending..." : "Send invitation"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const AdminUsers = () => {
  const { data: users, isLoading, error } = useQuery({ queryKey: ["admin", "users"], queryFn: listUsers });
  const { run, busy } = useAction();
  const [search, setSearch] = useState("");

  const shown = (users ?? []).filter((user) =>
    `${user.full_name} ${user.email}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <>
      <PageHeader
        title="Users & roles"
        description="Every account, and what it is allowed to do. Only an admin can change roles."
        action={<InviteDialog />}
      />
      <Input
        aria-label="Search users"
        placeholder="Search by name or email"
        className="mb-4 max-w-sm"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <ListState isLoading={isLoading} error={error} isEmpty={shown.length === 0} emptyText="No users match.">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Roles</TableHead>
              <TableHead>Add a role</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((user) => {
              const missing = ROLES.filter((role) => !user.roles.includes(role));
              return (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.full_name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      {user.roles.length === 0 && <span className="text-sm text-muted-foreground">No roles</span>}
                      {user.roles.map((role) => (
                        <Badge key={role} variant={role === "admin" ? "default" : "secondary"} className="gap-1">
                          {role}
                          <button
                            type="button"
                            aria-label={`Remove ${role} role from ${user.full_name}`}
                            disabled={busy}
                            onClick={() => {
                              if (window.confirm(`Remove the ${role} role from ${user.full_name}?`)) {
                                run(() => revokeRole(user.id, role), `Removed ${role} from ${user.full_name}`);
                              }
                            }}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    {missing.length > 0 && (
                      <select
                        aria-label={`Add a role to ${user.full_name}`}
                        className={`${selectClassName} w-36`}
                        value=""
                        disabled={busy}
                        onChange={(e) => {
                          const role = e.target.value as AppRole;
                          if (role) run(() => grantRole(user.id, role), `${user.full_name} is now ${role}`);
                        }}
                      >
                        <option value="">Choose...</option>
                        {missing.map((role) => (
                          <option key={role} value={role}>{role}</option>
                        ))}
                      </select>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </ListState>
    </>
  );
};

export default AdminUsers;
