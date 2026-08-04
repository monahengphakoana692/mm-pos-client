import { useMemo, useState } from "react";
import { Plus, Eye, Pencil, UserCheck, UserX } from "lucide-react";
import ManagerPageHeader from "./components/ManagerPageHeader";
import ManagerFilterBar from "./components/ManagerFilterBar";
import ManagerStatusBadge from "./components/ManagerStatusBadge";
import ManagerModal from "./components/ManagerModal";
import { useToast } from "./components/ToastContext";
import { staff as initialStaff, staffRoles, type StaffMember } from "./mockData";
import "./css/ManagerShared.css";
import "./css/ManagerStaff.css";

type StaffForm = {
  name: string;
  username: string;
  email: string;
  phone: string;
  role: StaffMember["role"];
};

const emptyForm: StaffForm = { name: "", username: "", email: "", phone: "", role: "Cashier" };

export default function ManagerStaffPage() {
  const toast = useToast();
  const [staff, setStaff] = useState<StaffMember[]>(initialStaff);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [viewing, setViewing] = useState<StaffMember | null>(null);
  const [editing, setEditing] = useState<StaffMember | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<StaffForm>(emptyForm);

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
    setForm({ name: member.name, username: member.username, email: member.email, phone: member.phone, role: member.role });
    setFormOpen(true);
  };

  const saveStaff = () => {
    if (!form.name.trim() || !form.username.trim()) {
      toast.show("Name and username are required.", "error");
      return;
    }
    if (editing) {
      setStaff((current) =>
        current.map((member) => (member.id === editing.id ? { ...member, ...form } : member))
      );
      toast.show(`Staff member ${form.name} updated.`);
    } else {
      const newMember: StaffMember = {
        id: `USR-${String(staff.length + 1).padStart(4, "0")}`,
        name: form.name,
        username: form.username,
        email: form.email,
        phone: form.phone,
        role: form.role,
        status: "Active",
        lastLogin: "Never"
      };
      setStaff((current) => [...current, newMember]);
      toast.show(`Staff member ${form.name} added.`);
    }
    setFormOpen(false);
  };

  const toggleStatus = (member: StaffMember) => {
    const nextStatus = member.status === "Active" ? "Inactive" : "Active";
    setStaff((current) =>
      current.map((item) => (item.id === member.id ? { ...item, status: nextStatus as StaffMember["status"] } : item))
    );
    toast.show(`${member.name} is now ${nextStatus}.`);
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
                        onClick={() => toggleStatus(member)}
                      >
                        {member.status === "Active" ? <UserX size={14} /> : <UserCheck size={14} />}
                        {member.status === "Active" ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="m-empty-state">
            <p>No staff members found matching your filters.</p>
          </div>
        )}
        <div className="m-table-footer">
          <span>{filtered.length} staff member(s) shown</span>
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
          <p className="m-note">User authentication and access management will be connected to the backend later.</p>
        </ManagerModal>
      )}

      {formOpen && (
        <ManagerModal
          title={editing ? `Edit Staff — ${editing.username}` : "Add Staff"}
          onClose={() => setFormOpen(false)}
          footer={
            <>
              <button type="button" className="m-btn m-btn--outline" onClick={() => setFormOpen(false)}>Cancel</button>
              <button type="button" className="m-btn m-btn--primary" onClick={saveStaff}>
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
          <p className="m-note">Staff creation will be connected to the backend later. No real user accounts are created yet.</p>
        </ManagerModal>
      )}
    </>
  );
}
