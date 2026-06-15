import { useEffect, useState, useContext } from "react";
import { SettingsContext } from "../context/SettingsContext";
import { useToast } from "../context/ToastContext";
import ConfirmModal from "./ConfirmModal";
import { SkeletonTable, EmptyState } from "./Loading";

export default function AdminUsers() {
  const { user, logout } = useContext(SettingsContext);
  const { addToast } = useToast();
  
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);

  const load = async (search = "") => {
    try {
      const headers = { "Content-Type": "application/json" };
      if (user?.token) headers["Authorization"] = `Bearer ${user.token}`;
      
      const url = search 
        ? `/api/admin/users?q=${encodeURIComponent(search)}` 
        : "/api/admin/users";
        
      const res = await fetch(url, { headers });
      // Privileges may have been revoked mid-session (e.g. demoted by another admin).
      // Backend authorizes against the live DB role, so surface a clear message and
      // force reauthentication to avoid a stale ROLE_ADMIN UI.
      if (res.status === 401 || res.status === 403) {
        addToast("Administrator privileges are required.", "error");
        logout();
        return;
      }
      if (!res.ok) throw new Error("Unable to load users. Please try again.");

      const data = await res.json();
      setUsers(data);
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.token) {
      setLoading(true);
      load(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.token]);

  const handleSearch = (e) => {
    const val = e.target.value;
    setQ(val);
    // Debounce search slightly
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
      load(val);
    }, 300);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      const headers = { "Content-Type": "application/json" };
      if (user?.token) headers["Authorization"] = `Bearer ${user.token}`;
      
      const res = await fetch(`/api/admin/users/${deleteId}`, { 
        method: "DELETE", 
        headers 
      });
      
      if (!res.ok) throw new Error("Failed to delete user");
      
      addToast("User deleted successfully", "success");
      load(q);
    } catch (e) {
      addToast(e.message, "error");
    } finally {
      setDeleteId(null);
    }
  };

  const toggleRole = async (id, currentRole) => {
    const newRole = currentRole === "ROLE_ADMIN" ? "ROLE_USER" : "ROLE_ADMIN";
    try {
      const headers = { "Content-Type": "application/json" };
      if (user?.token) headers["Authorization"] = `Bearer ${user.token}`;
      
      const res = await fetch(`/api/admin/users/${id}/role`, {
        method: "PUT",
        headers,
        body: JSON.stringify({ role: newRole })
      });

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          addToast("Administrator privileges are required.", "error");
          logout();
          return;
        }
        // Surface the backend's specific guard message
        // (self-demotion / last-admin) instead of a generic failure.
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.message || "Failed to update role");
      }

      addToast("Role updated successfully", "success");
      load(q);
    } catch (e) {
      addToast(e.message, "error");
    }
  };

  return (
    <div className="card">
      <div className="section-header">
        <h3>Users Directory</h3>
        <div className="search-wrap" style={{ width: "min(100%, 300px)" }}>
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input 
            type="text" 
            placeholder="Search email or name..." 
            value={q} 
            onChange={handleSearch}
            aria-label="Search users"
          />
        </div>
      </div>

      <div className="table-wrapper">
        {loading ? (
          <SkeletonTable rows={6} />
        ) : users.length === 0 ? (
          <EmptyState 
            icon="👥" 
            title="No users found" 
            description={q ? `No users matching "${q}"` : "The directory is empty"} 
          />
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--text)" }}>{u.username}</div>
                    <div style={{ fontSize: "0.85rem", color: "var(--muted)" }}>{u.email}</div>
                  </td>
                  <td>
                    <span className={`badge badge-${u.role === "ROLE_ADMIN" ? "admin" : "user"}`}>
                      {u.role === "ROLE_ADMIN" ? "Admin" : "User"}
                    </span>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                      <button 
                        className="btn-ghost btn-sm" 
                        onClick={() => toggleRole(u.id, u.role)}
                        title={u.role === "ROLE_ADMIN" ? "Demote to User" : "Promote to Admin"}
                        aria-label={`Change role for ${u.username}`}
                      >
                        {u.role === "ROLE_ADMIN" ? "Demote" : "Promote"}
                      </button>
                      <button 
                        className="btn-ghost btn-sm"
                        style={{ color: "#ef4444", borderColor: "rgba(239, 68, 68, 0.2)" }}
                        onClick={() => setDeleteId(u.id)}
                        disabled={u.email === user?.email}
                        title={u.email === user?.email ? "Cannot delete yourself" : "Delete user"}
                        aria-label={`Delete ${u.username}`}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {deleteId && (
        <ConfirmModal
          title="Delete User"
          message="Are you sure you want to delete this user? This action cannot be undone."
          confirmLabel="Delete User"
          danger={true}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
