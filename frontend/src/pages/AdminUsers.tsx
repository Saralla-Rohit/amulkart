import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Check, Plus, Search, UserRound } from "lucide-react";
import { api, messageOf } from "../api/client";
import type { AppUser } from "../types";
import { Modal, PageTitle } from "../components/ui";

const STATUS_TABS = ["ALL", "APPROVED", "PENDING", "REJECTED"] as const;

const EMPTY_FORM = {
  username: "",
  password: "",
  fullName: "",
  mobileNumber: "",
};

export function AdminUsers() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [pending, setPending] = useState<AppUser[]>([]);
  const [tab, setTab] = useState("ALL");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadUsers = async () => {
    setError("");
    try {
      const [allRes, pendingRes] = await Promise.all([
        api.get<AppUser[]>("/admin/users"),
        api.get<AppUser[]>("/admin/users/pending"),
      ]);
      setUsers(allRes.data);
      setPending(pendingRes.data);
    } catch (e) {
      setError(messageOf(e));
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleApproval = async (id: number, action: "approve" | "reject") => {
    try {
      await api.put(`/admin/users/${id}/${action}`);
      await loadUsers();
    } catch (e) {
      setError(messageOf(e));
    }
  };

  const toggleActive = async (user: AppUser) => {
    try {
      await api.put(`/admin/users/${user.id}/active`, { active: !user.active });
      await loadUsers();
    } catch (e) {
      setError(messageOf(e));
    }
  };

  const createCustomer = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.post("/admin/users", form);
      setModalOpen(false);
      setForm(EMPTY_FORM);
      await loadUsers();
    } catch (e) {
      setError(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  const visibleUsers = users.filter(
    (u) =>
      (tab === "ALL" || u.accountStatus === tab) &&
      `${u.fullName} ${u.username}`.toLowerCase().includes(query.toLowerCase()),
  );

  const activeCount = users.filter(
    (u) => u.accountStatus === "APPROVED" && u.active,
  ).length;

  return (
    <>
      <PageTitle
        eyebrow="CUSTOMER DIRECTORY"
        title="People & access"
        subtitle="Approve new registrations and keep customer accounts up to date."
        action={
          <button
            className="btn btn-primary"
            onClick={() => setModalOpen(true)}
          >
            <Plus size={16} /> Create customer
          </button>
        }
      />

      {error && <div className="alert error">{error}</div>}

      <div className="user-stat-strip">
        <div>
          <b>{users.length}</b>
          <span>Total customers</span>
        </div>
        <div>
          <b>{pending.length}</b>
          <span>Awaiting approval</span>
        </div>
        <div>
          <b>{activeCount}</b>
          <span>Active customers</span>
        </div>
      </div>

      {pending.length > 0 && (
        <section className="data-panel pending-panel">
          <div className="panel-head">
            <div>
              <div className="eyebrow">NEEDS YOUR ATTENTION</div>
              <h2>
                Pending registrations{" "}
                <span className="count-badge">{pending.length}</span>
              </h2>
              <p>These customers can sign in after approval.</p>
            </div>
            <span className="pending-icon">
              <UserRound size={19} />
            </span>
          </div>

          {pending.map((user) => (
            <div className="pending-user" key={user.id}>
              <div className="avatar">{user.fullName[0]}</div>
              <div className="pending-user-info">
                <b>{user.fullName}</b>
                <small>
                  @{user.username} · {user.mobileNumber}
                </small>
              </div>
              <span className="pending-tag">PENDING</span>
              <button
                className="btn btn-approve"
                onClick={() => handleApproval(user.id, "approve")}
              >
                <Check size={15} /> Approve
              </button>
              <button
                className="btn btn-reject"
                onClick={() => handleApproval(user.id, "reject")}
              >
                Reject
              </button>
            </div>
          ))}
        </section>
      )}

      <section className="data-panel">
        <div className="panel-head">
          <div>
            <div className="eyebrow">CUSTOMER ACCOUNTS</div>
            <h2>All customers</h2>
          </div>
          <div className="catalog-search">
            <Search size={15} />
            <input
              placeholder="Search by name or username"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="catalog-tabs user-tabs">
          {STATUS_TABS.map((status) => (
            <button
              key={status}
              className={tab === status ? "selected" : ""}
              onClick={() => setTab(status)}
            >
              {status === "ALL"
                ? "All accounts"
                : status[0] + status.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        <div className="data-table">
          <div className="data-table-head">
            <span>CUSTOMER</span>
            <span>MOBILE NUMBER</span>
            <span>APPROVAL</span>
            <span>ACCOUNT</span>
            <span>ACTIONS</span>
          </div>

          {visibleUsers.map((user) => (
            <div className="data-table-row" key={user.id}>
              <div className="admin-product-name">
                <div className="avatar">{user.fullName[0]}</div>
                <div>
                  <b>{user.fullName}</b>
                  <small>@{user.username}</small>
                </div>
              </div>
              <span>{user.mobileNumber}</span>
              <span className={`status-${user.accountStatus.toLowerCase()}`}>
                {user.accountStatus}
              </span>
              <span className={user.active ? "status-active" : "status-muted"}>
                {user.active ? "ACTIVE" : "INACTIVE"}
              </span>
              <div className="row-actions">
                {user.accountStatus === "PENDING" && (
                  <>
                    <button
                      className="btn btn-approve small-btn"
                      onClick={() => handleApproval(user.id, "approve")}
                    >
                      <Check size={13} /> Approve
                    </button>
                    <button
                      className="btn btn-reject small-btn"
                      onClick={() => handleApproval(user.id, "reject")}
                    >
                      Reject
                    </button>
                  </>
                )}
                <button
                  className="btn btn-outline small-btn"
                  onClick={() => toggleActive(user)}
                >
                  {user.active ? "Deactivate" : "Activate"}
                </button>
              </div>
            </div>
          ))}

          {visibleUsers.length === 0 && (
            <div className="empty-state">No customers in this view.</div>
          )}
        </div>
      </section>

      {modalOpen && (
        <Modal
          title="Create customer account"
          onClose={() => setModalOpen(false)}
        >
          <form className="product-form" onSubmit={createCustomer}>
            <label>
              Full name
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </label>
            <label>
              Username
              <input
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
              />
            </label>
            <label>
              Mobile number
              <input
                required
                pattern="[0-9]{10,15}"
                value={form.mobileNumber}
                onChange={(e) =>
                  setForm({ ...form, mobileNumber: e.target.value })
                }
              />
            </label>
            <label>
              Temporary password
              <input
                required
                minLength={8}
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </label>
            <div className="form-note">
              This customer account will be created as approved and active.
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button className="btn btn-primary" disabled={busy}>
                {busy ? "Creating…" : "Create account"}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}