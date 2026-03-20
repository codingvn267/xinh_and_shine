"use client";
import { useState, useMemo, useCallback } from "react";
import { useQuery, useMutation, useConvexAuth } from "convex/react";
import { api } from "@/../convex/_generated/api";
import type { Id } from "@/../convex/_generated/dataModel";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const STATUS_OPTIONS = ["pending_payment", "pending", "confirmed", "completed", "cancelled", "no-show"] as const;
type BookingStatus = typeof STATUS_OPTIONS[number];

const CANCEL_REASONS = [
  { value: "cancelled_by_client", label: "Client requested" },
  { value: "cancelled_by_salon", label: "Salon initiated" },
  { value: "no_show", label: "No-show" },
] as const;

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function AdminBookingsPage() {
  const { isAuthenticated } = useConvexAuth();
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [stylistFilter, setStylistFilter] = useState<string>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Cancel modal state
  const [cancelTarget, setCancelTarget] = useState<{ id: Id<"bookings">; name: string; action: "cancelled" | "no-show" } | null>(null);
  const [cancelReason, setCancelReason] = useState<string>("cancelled_by_salon");

  const queryArgs = useMemo(() => {
    if (!isAuthenticated) return "skip" as const;
    if (startDate && endDate) {
      return {
        startDate,
        endDate,
        status: statusFilter !== "all" ? statusFilter : undefined,
        stylistName: stylistFilter !== "all" ? stylistFilter : undefined,
      };
    }
    return {} as Record<string, never>;
  }, [isAuthenticated, startDate, endDate, statusFilter, stylistFilter]);

  // Use date range query when both dates are set, otherwise use list
  const rangeBookings = useQuery(
    api.bookings.listByDateRange,
    startDate && endDate && isAuthenticated ? { startDate, endDate, status: statusFilter !== "all" ? statusFilter : undefined, stylistName: stylistFilter !== "all" ? stylistFilter : undefined } : "skip"
  );
  const allBookings = useQuery(
    api.bookings.list,
    !startDate || !endDate ? (isAuthenticated ? {} : "skip") : "skip"
  );

  const bookings = startDate && endDate ? rangeBookings : allBookings;

  const updateStatus = useMutation(api.bookings.updateStatus);

  // Derive unique stylists for filter
  const stylists = useMemo(() => {
    if (!bookings) return [];
    const set = new Set(bookings.map((b) => b.stylistName).filter(Boolean) as string[]);
    return Array.from(set).sort();
  }, [bookings]);

  // Client-side filters (when not using date range query)
  const filtered = useMemo(() => {
    if (!bookings) return [];
    let result = [...bookings];
    if (!startDate || !endDate) {
      if (statusFilter !== "all") result = result.filter((b) => b.status === statusFilter);
      if (stylistFilter !== "all") result = result.filter((b) => b.stylistName === stylistFilter);
    }
    return result;
  }, [bookings, statusFilter, stylistFilter, startDate, endDate]);

  // Quick actions
  const handleQuickAction = useCallback(async (id: Id<"bookings">, status: BookingStatus) => {
    if (status === "cancelled" || status === "no-show") {
      const name = bookings?.find((b) => b._id === id)?.customerName || "Client";
      setCancelTarget({ id, name, action: status });
      setCancelReason(status === "no-show" ? "no_show" : "cancelled_by_salon");
      return;
    }
    await updateStatus({ id, status });
  }, [updateStatus, bookings]);

  const confirmCancel = useCallback(async () => {
    if (!cancelTarget) return;
    await updateStatus({
      id: cancelTarget.id,
      status: cancelTarget.action,
      cancellationReason: cancelReason as "cancelled_by_client" | "cancelled_by_salon" | "no_show",
    });
    setCancelTarget(null);
  }, [cancelTarget, cancelReason, updateStatus]);

  // CSV export
  const exportCSV = useCallback(() => {
    if (!filtered.length) return;
    const headers = ["Date", "Time", "Client", "Phone", "Email", "Service", "Stylist", "Status", "Paid"];
    const rows = filtered.map((b) => [
      b.date,
      b.time,
      b.customerName,
      b.customerPhone,
      b.customerEmail || "",
      b.serviceName || "",
      b.stylistName || "",
      b.status,
      b.pricePaid ? `$${(b.pricePaid / 100).toFixed(2)}` : "",
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bookings-${startDate || "all"}-${endDate || todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [filtered, startDate, endDate]);

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
              <div>
                <h1>📅 Manage Bookings</h1>
                <p className="section-sub">View, confirm, and manage all appointments.</p>
              </div>
              <button className="btn btn-outline btn-sm" onClick={exportCSV} disabled={!filtered.length}>
                📥 Export CSV
              </button>
            </div>

            {/* Filters */}
            <div style={{ marginBottom: "1rem", display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "end" }}>
              {/* Date range */}
              <div>
                <label style={{ fontSize: "0.75rem", display: "block", marginBottom: "0.25rem" }}>From</label>
                <input type="date" className="input" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ padding: "0.3rem 0.5rem" }} />
              </div>
              <div>
                <label style={{ fontSize: "0.75rem", display: "block", marginBottom: "0.25rem" }}>To</label>
                <input type="date" className="input" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ padding: "0.3rem 0.5rem" }} />
              </div>

              {/* Stylist filter */}
              <div>
                <label style={{ fontSize: "0.75rem", display: "block", marginBottom: "0.25rem" }}>Stylist</label>
                <select className="input" value={stylistFilter} onChange={(e) => setStylistFilter(e.target.value)} style={{ padding: "0.3rem 0.5rem" }}>
                  <option value="all">All Stylists</option>
                  {stylists.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              {/* Quick date shortcuts */}
              <div style={{ display: "flex", gap: "0.25rem" }}>
                <button className="btn btn-outline btn-sm" onClick={() => { const t = todayISO(); setStartDate(t); setEndDate(t); }}>Today</button>
                <button className="btn btn-outline btn-sm" onClick={() => {
                  const d = new Date(); d.setDate(d.getDate() + 1);
                  const t = d.toISOString().slice(0, 10); setStartDate(t); setEndDate(t);
                }}>Tomorrow</button>
                <button className="btn btn-outline btn-sm" onClick={() => {
                  const d = new Date();
                  const sun = new Date(d); sun.setDate(d.getDate() - d.getDay());
                  const sat = new Date(sun); sat.setDate(sun.getDate() + 6);
                  setStartDate(sun.toISOString().slice(0, 10)); setEndDate(sat.toISOString().slice(0, 10));
                }}>This Week</button>
                <button className="btn btn-outline btn-sm" onClick={() => { setStartDate(""); setEndDate(""); }}>Clear</button>
              </div>
            </div>

            {/* Status tabs */}
            <div style={{ marginBottom: "1rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {["all", ...STATUS_OPTIONS].map((s) => (
                <button
                  key={s}
                  className={`btn ${statusFilter === s ? "btn-primary" : "btn-outline"} btn-sm`}
                  onClick={() => setStatusFilter(s)}
                >
                  {s} {s !== "all" && bookings ? `(${bookings.filter((b) => b.status === s).length})` : ""}
                </button>
              ))}
            </div>

            {/* Table */}
            <div className="admin-table-placeholder" style={{ overflowX: "auto" }}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Service</th>
                    <th>Stylist</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Paid</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((b) => (
                    <tr key={b._id}>
                      <td>
                        <div>{b.customerName}</div>
                        {b.customerPhone && <div style={{ fontSize: "0.75rem", color: "#666" }}>{b.customerPhone}</div>}
                      </td>
                      <td>{b.serviceName ?? "—"}</td>
                      <td>{b.stylistName ?? "—"}</td>
                      <td>{b.date}</td>
                      <td>{b.time}</td>
                      <td>{b.pricePaid ? `$${(b.pricePaid / 100).toFixed(2)}` : "—"}</td>
                      <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                      <td>
                        <div style={{ display: "flex", gap: "0.25rem", flexWrap: "wrap" }}>
                          {b.status === "pending" && (
                            <button className="btn btn-primary btn-sm" onClick={() => handleQuickAction(b._id as Id<"bookings">, "confirmed")} style={{ fontSize: "0.7rem", padding: "0.15rem 0.4rem" }}>
                              ✓ Confirm
                            </button>
                          )}
                          {(b.status === "confirmed" || b.status === "pending") && (
                            <>
                              <button className="btn btn-sm" onClick={() => handleQuickAction(b._id as Id<"bookings">, "completed")} style={{ fontSize: "0.7rem", padding: "0.15rem 0.4rem", background: "#22c55e", color: "#fff" }}>
                                ✓ Complete
                              </button>
                              <button className="btn btn-sm" onClick={() => handleQuickAction(b._id as Id<"bookings">, "cancelled")} style={{ fontSize: "0.7rem", padding: "0.15rem 0.4rem", background: "#ef4444", color: "#fff" }}>
                                ✗ Cancel
                              </button>
                              <button className="btn btn-sm" onClick={() => handleQuickAction(b._id as Id<"bookings">, "no-show")} style={{ fontSize: "0.7rem", padding: "0.15rem 0.4rem", background: "#f59e0b", color: "#fff" }}>
                                ⊘ No-show
                              </button>
                            </>
                          )}
                          {b.cancellationReason && (
                            <span style={{ fontSize: "0.7rem", color: "#888", fontStyle: "italic" }}>
                              {b.cancellationReason.replace(/_/g, " ")}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={8} style={{ textAlign: "center" }}>No bookings found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: "0.5rem", fontSize: "0.8rem", color: "#666" }}>
              Showing {filtered.length} booking{filtered.length !== 1 ? "s" : ""}
            </div>
          </div>
        </section>

        {/* Cancel/No-show Reason Modal */}
        {cancelTarget && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }} onClick={() => setCancelTarget(null)}>
            <div style={{ background: "#fff", borderRadius: "12px", padding: "24px", maxWidth: "400px", width: "90%" }} onClick={(e) => e.stopPropagation()}>
              <h3 style={{ margin: "0 0 12px" }}>
                {cancelTarget.action === "no-show" ? "⊘ Mark No-show" : "✗ Cancel Booking"}
              </h3>
              <p style={{ margin: "0 0 16px", color: "#666" }}>
                {cancelTarget.name}'s booking
              </p>
              <label style={{ display: "block", marginBottom: "4px", fontSize: "0.85rem" }}>Reason</label>
              <select className="input" value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} style={{ width: "100%", marginBottom: "16px" }}>
                {CANCEL_REASONS.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
              <div style={{ display: "flex", gap: "0.5rem", justifyContent: "flex-end" }}>
                <button className="btn btn-outline btn-sm" onClick={() => setCancelTarget(null)}>Back</button>
                <button className="btn btn-primary btn-sm" style={{ background: "#ef4444" }} onClick={confirmCancel}>
                  Confirm {cancelTarget.action === "no-show" ? "No-show" : "Cancellation"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
