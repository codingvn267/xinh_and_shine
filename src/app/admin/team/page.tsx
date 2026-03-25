"use client";
import { useState } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ImageUploader from "@/components/ImageUploader";

export default function AdminTeamPage() {
  const { isAuthenticated: isConvexAuthenticated, isLoading: isConvexAuthLoading } = useConvexAuth();
  const members = useQuery(api.team.list, { activeOnly: false });
  const currentUser = useQuery(api.users.me, isConvexAuthenticated ? {} : "skip");
  const createMember = useMutation(api.admin.createTeamMember);
  const updateMember = useMutation(api.admin.updateTeamMember);

  const [form, setForm] = useState({
    name: "",
    roleEn: "",
    roleVi: "",
    bioEn: "",
    bioVi: "",
    photoUrl: "",
    yearsExperience: 1,
    specialties: "",
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const isCheckingAccess = isConvexAuthLoading || (isConvexAuthenticated && currentUser === undefined);
  const isAdmin = currentUser?.isAdmin ?? currentUser?.role === "admin";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isCheckingAccess) {
      setSubmitError("Still verifying admin access. Try again in a moment.");
      return;
    }
    if (!isAdmin) {
      setSubmitError("Admin access required. If this account should be allowed, verify its Clerk user ID is in ADMIN_CLERK_USER_IDS and sign in again.");
      return;
    }

    setSaving(true);
    setSubmitError("");
    try {
      await createMember({
        name: form.name,
        roleEn: form.roleEn,
        roleVi: form.roleVi || form.roleEn,
        bioEn: form.bioEn || undefined,
        bioVi: form.bioVi || undefined,
        photoUrl: form.photoUrl || undefined,
        yearsExperience: form.yearsExperience,
        specialties: form.specialties.split(",").map((s) => s.trim()).filter(Boolean),
        sortOrder: members?.length ?? 0,
      });
      setForm({ name: "", roleEn: "", roleVi: "", bioEn: "", bioVi: "", photoUrl: "", yearsExperience: 1, specialties: "" });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to add team member");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>👥 Manage Team</h1>
            <p className="section-sub">Add and manage stylists and staff members.</p>

            {isCheckingAccess && (
              <div className="card" style={{ maxWidth: 700, marginBottom: "1rem", padding: "1rem", border: "1px solid #64748b" }}>
                <p style={{ margin: 0 }}>Checking admin access...</p>
              </div>
            )}

            {!isCheckingAccess && !isAdmin && (
              <div className="card" style={{ maxWidth: 700, marginBottom: "1rem", padding: "1rem", border: "1px solid #f59e0b" }}>
                <p style={{ margin: 0 }}>
                  ⚠️ Your signed-in account is not recognized as an admin yet. Team create/update actions will fail with unauthorized.
                  Verify this Clerk account is allowlisted in Convex via <code>ADMIN_CLERK_USER_IDS</code>, then sign out and sign back in.
                </p>
                <p style={{ margin: "0.75rem 0 0", fontSize: "0.9rem", color: "var(--muted)" }}>
                  Convex sees Clerk ID: <code>{currentUser?.clerkId ?? "unknown"}</code>
                  {" · "}
                  role: <code>{currentUser?.role ?? "none"}</code>
                </p>
              </div>
            )}

            <div className="card" style={{ maxWidth: 600, marginBottom: "2rem", padding: "1.5rem" }}>
              <h2 style={{ marginBottom: "1rem" }}>Add New Team Member</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <label>
                    Full Name *
                    <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Linh Nguyen" />
                  </label>

                  <label>
                    Role (English) *
                    <input className="input" required value={form.roleEn} onChange={(e) => setForm({ ...form, roleEn: e.target.value })} placeholder="e.g. Lead Hair Stylist" />
                  </label>

                  <label>
                    Role (Vietnamese)
                    <input className="input" value={form.roleVi} onChange={(e) => setForm({ ...form, roleVi: e.target.value })} placeholder="e.g. Thợ tạo kiểu tóc chính" />
                  </label>

                  <label>
                    Years of Experience
                    <input className="input" type="number" min={0} max={50} value={form.yearsExperience} onChange={(e) => setForm({ ...form, yearsExperience: parseInt(e.target.value) || 1 })} />
                  </label>

                  <label>
                    Specialties (comma-separated)
                    <input className="input" value={form.specialties} onChange={(e) => setForm({ ...form, specialties: e.target.value })} placeholder="e.g. Balayage, Color, Bridal" />
                  </label>

                  <label>
                    Bio (English)
                    <textarea className="input textarea" value={form.bioEn} onChange={(e) => setForm({ ...form, bioEn: e.target.value })} placeholder="Short bio..." />
                  </label>

                  <label>
                    Bio (Vietnamese)
                    <textarea className="input textarea" value={form.bioVi} onChange={(e) => setForm({ ...form, bioVi: e.target.value })} placeholder="Giới thiệu ngắn..." />
                  </label>
                </div>

                <div style={{ marginTop: "1rem" }}>
                  <p style={{ fontWeight: 600, marginBottom: 6 }}>Profile Photo</p>
                  <ImageUploader
                    folder="team"
                    label="Upload Photo"
                    currentUrl={form.photoUrl}
                    onUploaded={(url) => setForm((f) => ({ ...f, photoUrl: url }))}
                  />
                </div>

                <button className="btn btn-primary" type="submit" disabled={saving || isCheckingAccess || !form.name || !form.roleEn || !isAdmin} style={{ marginTop: "1rem", width: "100%" }}>
                  {saving ? "Saving..." : "Add Team Member"}
                </button>
                {success && <p style={{ color: "green", marginTop: 8 }}>✅ Team member added!</p>}
                {submitError && <p style={{ color: "red", marginTop: 8 }}>{submitError}</p>}
              </form>
            </div>

            <h2>Current Team ({members?.length ?? 0} members)</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "1rem", marginTop: "1rem" }}>
              {members?.map((member) => (
                <div key={member._id} className="card" style={{ padding: "1rem", textAlign: "center" }}>
                  {member.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={member.photoUrl} alt={member.name} style={{ width: 80, height: 80, borderRadius: "50%", objectFit: "cover", margin: "0 auto 8px" }} />
                  ) : (
                    <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px", fontSize: "1.5rem", color: "#fff" }}>
                      {member.name[0]}
                    </div>
                  )}
                  <p style={{ fontWeight: 600 }}>{member.name}</p>
                  <p style={{ fontSize: "0.85rem", color: "var(--muted)" }}>{member.roleEn}</p>
                  <p style={{ fontSize: "0.75rem", color: "var(--muted)" }}>{member.yearsExperience} yrs exp</p>
                  <button
                    className="btn btn-outline"
                    style={{ fontSize: "0.75rem", padding: "4px 8px", marginTop: 8, width: "100%", color: member.isActive ? "red" : "green", borderColor: member.isActive ? "red" : "green" }}
                    onClick={async () => {
                      if (isCheckingAccess) {
                        setSubmitError("Still verifying admin access. Try again in a moment.");
                        return;
                      }
                      if (!isAdmin) {
                        setSubmitError("Admin access required to update team members.");
                        return;
                      }
                      try {
                        await updateMember({ id: member._id, isActive: !member.isActive });
                      } catch (err) {
                        setSubmitError(err instanceof Error ? err.message : "Failed to update team member");
                      }
                    }}
                  >
                    {member.isActive ? "Deactivate" : "Reactivate"}
                  </button>
                </div>
              ))}
            </div>
            {members?.length === 0 && <p style={{ color: "var(--muted)", marginTop: "1rem" }}>No team members yet. Add your first one above!</p>}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
