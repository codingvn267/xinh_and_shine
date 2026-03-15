"use client";
import { useState, type FormEvent } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/../convex/_generated/api";
import type { Id } from "@/../convex/_generated/dataModel";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AdminServicesPage() {
  const services = useQuery(api.services.list, {});
  const createService = useMutation(api.admin.createService);
  const updateService = useMutation(api.admin.updateService);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<Id<"services"> | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      category: fd.get("category") as "hair" | "makeup",
      nameEn: fd.get("nameEn") as string,
      nameVi: fd.get("nameVi") as string,
      descriptionEn: (fd.get("descriptionEn") as string) || undefined,
      descriptionVi: (fd.get("descriptionVi") as string) || undefined,
      price: Math.round(parseFloat(fd.get("price") as string) * 100),
      durationMinutes: parseInt(fd.get("durationMinutes") as string),
      sortOrder: parseInt(fd.get("sortOrder") as string) || 0,
    };

    if (editId) {
      await updateService({ id: editId, ...data });
    } else {
      await createService(data);
    }
    setShowForm(false);
    setEditId(null);
    e.currentTarget.reset();
  }

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>💇 Manage Services</h1>
            <p className="section-sub">Add, edit, and update your service menu and pricing.</p>

            <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditId(null); }}>
              {showForm ? "Cancel" : "+ Add Service"}
            </button>

            {showForm && (
              <form onSubmit={handleSubmit} className="form-grid" style={{ marginTop: "1rem", maxWidth: 500 }}>
                <label>
                  Category
                  <select name="category" className="input" required defaultValue={editId ? services?.find(s => s._id === editId)?.category : ""}>
                    <option value="hair">Hair</option>
                    <option value="makeup">Makeup</option>
                  </select>
                </label>
                <label>Name (EN) <input name="nameEn" className="input" required defaultValue={editId ? services?.find(s => s._id === editId)?.nameEn : ""} /></label>
                <label>Name (VI) <input name="nameVi" className="input" required defaultValue={editId ? services?.find(s => s._id === editId)?.nameVi : ""} /></label>
                <label>Description (EN) <input name="descriptionEn" className="input" defaultValue={editId ? services?.find(s => s._id === editId)?.descriptionEn ?? "" : ""} /></label>
                <label>Description (VI) <input name="descriptionVi" className="input" defaultValue={editId ? services?.find(s => s._id === editId)?.descriptionVi ?? "" : ""} /></label>
                <label>Price (USD) <input name="price" type="number" step="0.01" min="0" className="input" required defaultValue={editId ? ((services?.find(s => s._id === editId)?.price ?? 0) / 100).toFixed(2) : ""} /></label>
                <label>Duration (min) <input name="durationMinutes" type="number" min="5" className="input" required defaultValue={editId ? services?.find(s => s._id === editId)?.durationMinutes : ""} /></label>
                <label>Sort order <input name="sortOrder" type="number" className="input" defaultValue={editId ? services?.find(s => s._id === editId)?.sortOrder : "0"} /></label>
                <button type="submit" className="btn btn-primary">{editId ? "Update" : "Create"}</button>
              </form>
            )}

            <table className="admin-table" style={{ marginTop: "1.5rem" }}>
              <thead>
                <tr>
                  <th>Name (EN)</th>
                  <th>Name (VI)</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Duration</th>
                  <th>Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {services?.map((svc) => (
                  <tr key={svc._id}>
                    <td>{svc.nameEn}</td>
                    <td>{svc.nameVi}</td>
                    <td>{svc.category}</td>
                    <td>${(svc.price / 100).toFixed(2)}</td>
                    <td>{svc.durationMinutes} min</td>
                    <td>{svc.isActive ? "✓" : "✗"}</td>
                    <td style={{ display: "flex", gap: "0.5rem" }}>
                      <button className="btn btn-outline btn-sm" onClick={() => { setEditId(svc._id); setShowForm(true); }}>Edit</button>
                      <button className="btn btn-outline btn-sm" onClick={() => updateService({ id: svc._id, isActive: !svc.isActive })}>
                        {svc.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
                {services?.length === 0 && (
                  <tr><td colSpan={7} style={{ textAlign: "center" }}>No services yet. Add your first one above.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
