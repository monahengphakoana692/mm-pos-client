import { useEffect, useMemo, useState } from "react";
import { Plus, Eye, Pencil, UserCheck, UserX } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { staffRoles, type StaffMember } from "./mockData";
import { getStaff, createStaff, updateStaff } from "../../services/managerApi";
import "./css/ManagerShared.css";
import "./css/ManagerStaff.css";

type StaffForm = {
  name: string;
  username: string;
  email: string;
  phone: string;
  role: StaffMember["role"];
  password: string;
};

const emptyForm: StaffForm = { name: "", username: "", email: "", phone: "", role: "Cashier", password: "" };

const roleIdFor = (role: StaffMember["role"]): number => {
  switch (role) {
    case "Administrator":
      return 1;
    case "Manager":
      return 2;
    default:
      return 3;
  }
};

const splitName = (name: string): { firstName: string; lastName: string } => {
  const parts = name.trim().split(/\s+/);
  return { firstName: parts[0] ?? "", lastName: parts.slice(1).join(" ") };
};

export default function ManagerStaffPage() {
  const toast = useToast();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewing, setViewing] = useState<StaffMember | null>(null);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<StaffForm>(emptyForm);
  const [pendingToggle, setPendingToggle] = useState<StaffMember | null>(null);

  useEffect(() => {
    getStaff()
      .then(setStaff)
      .catch(() => setLoadError("Unable to load staff. Please try again."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return staff.filter((member) => {
      if (query && !`${member.name} ${member.username} ${member.email}`.toLowerCase().includes(query)) return false;
      if (roleFilter !== "all" && member.role !== roleFilter) return false;
      if (statusFilter !== "all" && member.status !== statusFilter) return false;
      return true;
    });
  }, [staff, search, roleFilter, statusFilter]);

  const resetFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
  };

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (member: StaffMember) => {
    setEditing(member);
    setForm({ name: member.name, username: member.username, email: member.email, phone: member.phone, role: member.role, password: "" });
    setFormOpen(true);
  };

  const saveStaff = async () => {
    if (!form.name.trim() || !form.username.trim()) {
      toast.show("Name and username are required.", "error");
      return;
    }
    const username = form.username.trim();
    const email = form.email.trim();
    const duplicateUsername = staff.some(
      (member) => member.username.toLowerCase() === username.toLowerCase() && member.id !== editing?.id
    );
    if (duplicateUsername) {
      toast.show(`Username "${username}" is already in use.`, "error");
      return;
    }
    if (email) {
      const duplicateEmail = staff.some(
        (member) => member.email && member.email.toLowerCase() === email.toLowerCase() && member.id !== editing?.id
      );
      if (duplicateEmail) {
        toast.show(`Email "${email}" is already in use.`, "error");
        return;
      }
    }
    setSaving(true);
    try {
      const { firstName, lastName } = splitName(form.name);
      if (editing) {
        await updateStaff(editing.id, {
          firstName,
          lastName,
          email: email || undefined,
          phone: form.phone.trim() || undefined,
          roleId: roleIdFor(form.role),
          status: "ACTIVE"
        });
        toast.show(`Staff member ${form.name} updated.`);
      } else {
        if (!form.password) {
          toast.show("A password is required for new staff.", "error");
          setSaving(false);
          return;
        }
        await createStaff({
          firstName,
          lastName,
          username,
          password: form.password,
          email: email || undefined,
          phone: form.phone.trim() || undefined,
          roleId: roleIdFor(form.role),
          status: "ACTIVE"
        });
        toast.show(`Staff member ${form.name} added.`);
      }
      setFormOpen(false);
      const data = await getStaff();
      setStaff(data);
    } catch {
      toast.show("Failed to save staff member. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (member: StaffMember) => {
    const nextStatus = member.status === "Active" ? "INACTIVE" : "ACTIVE";
    setSaving(true);
    try {
      const { firstName, lastName } = splitName(member.name);
      await updateStaff(member.id, {
        firstName,
        lastName,
        email: member.email || undefined,
        phone: member.phone || undefined,
        roleId: roleIdFor(member.role),
        status: nextStatus
      });
      toast.show(`${member.name} is now ${nextStatus === "ACTIVE" ? "Active" : "Inactive"}.`);
      setPendingToggle(null);
      const data = await getStaff();
      setStaff(data);
    } catch {
      toast.show("Failed to update staff status. Please try again.", "error");
      setPendingToggle(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <ManagerPageHeader
        title="Staff / Users"
        subtitle="Manage staff accounts, roles and access status."
        actions={
          <button type="button" className="m-btn m-btn--primary" onClick={openAdd}>
            <Plus size={16} />
            Add Staff
          </button>
        }
      />

      <ManagerFilterBar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by name, username or email..."
        onReset={resetFilters}
      >
        <select className="m-select" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
          <option value="all">All roles</option>
          {staffRoles.map((role) => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
        <select className="m-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="all">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </ManagerFilterBar>

      {loading && <div className="m-state">Loading staff...</div>}
      {loadError && <div className="m-empty">{loadError}</div>}

      <div className="m-table-wrap">
        <div className="m-table-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Username</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
                <th>Actions</th>
              </tr>
            </thead>
            {!loading && (
              <tbody>
                {filtered.map((member) => (
                  <tr key={member.id}>
                    <td>
                      <div className="m-user-cell">
                        <span className="m-avatar">{member.name.split(" ").map((part) => part.charAt(0)).slice(0, 2).join("")}</span>
                        <span className="m-user-cell-name">{member.name}</span>
                      </div>
                    </td>
                    <td>{member.username}</td>
                    <td className="m-cell-muted">{member.email}</td>
                    <td>{member.phone}</td>
                    <td>{member.role}</td>
                    <td><ManagerStatusBadge status={member.status} /></td>
                    <td className="m-cell-muted">{member.lastLogin}</td>
                    <td className="m-table-actions">
                      <div className="staff-actions">
                        <button type="button" className="m-icon-btn" title="View" onClick={() => setViewing(member)}>
                          <Eye size={16} />
                        </button>
                        <button type="button" className="m-icon-btn" title="Edit" onClick={() => openEdit(member)}>
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className={`m-btn m-btn--sm ${member.status === "Active" ? "m-btn--danger-outline" : "m-btn--outline"}`}
                          title={member.status === "Active" ? "Deactivate" : "Activate"}
                          onClick={() => (member.status === "Active" ? setPendingToggle(member) : toggleStatus(member))}
                          disabled={saving}
                        >
                          {member.status === "Active" ? <UserX size={14} /> : <UserCheck size={14} />}
                          {member.status === "Active" ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
        {!loading && filtered.length === 0 && (
          <div className="m-empty-state">
            <p>No staff members found matching your filters.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{loading ? "Loading..." : `${filtered.length} staff member(s) shown`}</span>
        </div>
      </div>

      {viewing && (
        <ManagerModal
          title={`Staff Profile — ${viewing.username}`}
          onClose={() => setViewing(null)}
          footer={<button type="button" className="m-btn m-btn--primary" onClick={() => setViewing(null)}>Close</button>}
        >
          <div className="m-info-grid">
            <div className="m-info-item"><span>Name</span><strong>{viewing.name}</strong></div>
            <div className="m-info-item"><span>Username</span><strong>{viewing.username}</strong></div>
            <div className="m-info-item"><span>Email</span><strong>{viewing.email}</strong></div>
            <div className="m-info-item"><span>Phone</span><strong>{viewing.phone}</strong></div>
            <div className="m-info-item"><span>Role</span><strong>{viewing.role}</strong></div>
            <div className="m-info-item"><span>Status</span><strong><ManagerStatusBadge status={viewing.status} /></strong></div>
            <div className="m-info-item m-info-item--full"><span>Last Login</span><strong>{viewing.lastLogin}</strong></div>
          </div>
        </ManagerModal>
      )}

      {pendingToggle && (
        <ManagerModal
          title="Deactivate Staff Member"
          onClose={() => setPendingToggle(null)}
          size="sm"
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setPendingToggle(null)}>Cancel</button>
              <button type="button" className="m-btn m-btn--danger" onClick={() => toggleStatus(pendingToggle)} disabled={saving}>
                Deactivate
              </button>
            </>
          }
        >
          <p style={{ color: "#475569", lineHeight: 1.6 }}>
            Are you sure you want to deactivate <strong>{pendingToggle.name}</strong> ({pendingToggle.username})? They will no longer be able to sign in.
          </p>
        </ManagerModal>
      )}

      {formOpen && (
        <ManagerModal
          title={editing ? `Edit Staff — ${editing.username}` : "Add Staff"}
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={saveStaff} disabled={saving}>
                {editing ? "Save Changes" : "Add Staff"}
              </button>
            </>
          }
        >
          <div className="m-form-grid">
            <div className="m-field">
              <label htmlFor="staff-name">Full name</label>
              <input id="staff-name" className="m-input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Full name" />
            </div>
            <div className="m-field">
              <label htmlFor="staff-username">Username</label>
              <input id="staff-username" className="m-input" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} placeholder="Username" />
            </div>
            {!editing && (
              <div className="m-field">
                <label htmlFor="staff-password">Password</label>
                <input id="staff-password" className="m-input" type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Temporary password" />
              </div>
            )}
            <div className="m-field">
              <label htmlFor="staff-email">Email</label>
              <input id="staff-email" className="m-input" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="Email address" />
            </div>
            <div className="m-field">
              <label htmlFor="staff-phone">Phone</label>
              <input id="staff-phone" className="m-input" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="Phone number" />
            </div>
            <div className="m-field m-field--full">
              <label htmlFor="staff-role">Role</label>
              <select id="staff-role" className="m-select-input" value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as StaffMember["role"] })}>
                {staffRoles.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>
          </div>
        </ManagerModal>
      )}
    </>
  );
}
