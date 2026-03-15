"use client";
import { useState, type FormEvent } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/../convex/_generated/api";
import type { Id } from "@/../convex/_generated/dataModel";
import ImageUploader from "@/components/ImageUploader";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AdminBlogPage() {
  const posts = useQuery(api.blogPosts.list, { publishedOnly: false });
  const createPost = useMutation(api.blogPosts.create);
  const updatePost = useMutation(api.blogPosts.update);
  const removePost = useMutation(api.blogPosts.remove);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<Id<"blogPosts"> | null>(null);
  const [coverUrl, setCoverUrl] = useState("");

  const editing = editId ? posts?.find((p) => p._id === editId) : null;

  function openEdit(post: NonNullable<typeof editing>) {
    setEditId(post._id);
    setCoverUrl(post.coverImageUrl ?? "");
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = {
      slug: fd.get("slug") as string,
      titleEn: fd.get("titleEn") as string,
      titleVi: fd.get("titleVi") as string,
      excerptEn: fd.get("excerptEn") as string,
      excerptVi: fd.get("excerptVi") as string,
      contentEn: fd.get("contentEn") as string,
      contentVi: fd.get("contentVi") as string,
      coverImageUrl: coverUrl || undefined,
      category: fd.get("category") as string,
      isPublished: fd.get("isPublished") === "on",
    };

    if (editId) {
      await updatePost({ id: editId, ...data });
    } else {
      await createPost(data);
    }
    setShowForm(false);
    setEditId(null);
    setCoverUrl("");
  }

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>📝 Manage Blog</h1>
            <p className="section-sub">Write, edit, and publish blog posts in English and Vietnamese.</p>

            <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditId(null); setCoverUrl(""); }}>
              {showForm ? "Cancel" : "+ New Post"}
            </button>

            {showForm && (
              <form onSubmit={handleSubmit} className="form-grid" style={{ marginTop: "1rem", maxWidth: 700 }}>
                <label>Slug <input name="slug" className="input" required defaultValue={editing?.slug ?? ""} placeholder="my-post-url" /></label>
                <label>Category <input name="category" className="input" required defaultValue={editing?.category ?? ""} placeholder="hair, makeup, tips" /></label>
                <label>Title (EN) <input name="titleEn" className="input" required defaultValue={editing?.titleEn ?? ""} /></label>
                <label>Title (VI) <input name="titleVi" className="input" required defaultValue={editing?.titleVi ?? ""} /></label>
                <label>Excerpt (EN) <textarea name="excerptEn" className="input textarea" rows={2} required defaultValue={editing?.excerptEn ?? ""} /></label>
                <label>Excerpt (VI) <textarea name="excerptVi" className="input textarea" rows={2} required defaultValue={editing?.excerptVi ?? ""} /></label>
                <label>Content (EN) <textarea name="contentEn" className="input textarea" rows={8} required defaultValue={editing?.contentEn ?? ""} /></label>
                <label>Content (VI) <textarea name="contentVi" className="input textarea" rows={8} required defaultValue={editing?.contentVi ?? ""} /></label>
                <div>
                  <p style={{ fontWeight: 600, marginBottom: "0.5rem" }}>Cover Image</p>
                  <ImageUploader folder="blog" onUploaded={setCoverUrl} />
                  {coverUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={coverUrl} alt="cover" style={{ maxWidth: 200, marginTop: "0.5rem", borderRadius: 8 }} />
                  )}
                </div>
                <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <input type="checkbox" name="isPublished" defaultChecked={editing?.isPublished ?? false} /> Published
                </label>
                <button type="submit" className="btn btn-primary">{editId ? "Update Post" : "Create Post"}</button>
              </form>
            )}

            <table className="admin-table" style={{ marginTop: "1.5rem" }}>
              <thead>
                <tr>
                  <th>Title (EN)</th>
                  <th>Category</th>
                  <th>Published</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {posts?.map((post) => (
                  <tr key={post._id}>
                    <td>{post.titleEn}</td>
                    <td>{post.category}</td>
                    <td>{post.isPublished ? "✓" : "Draft"}</td>
                    <td>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : "—"}</td>
                    <td style={{ display: "flex", gap: "0.5rem" }}>
                      <button className="btn btn-outline btn-sm" onClick={() => openEdit(post)}>Edit</button>
                      <button className="btn btn-outline btn-sm" onClick={() => { if (confirm("Delete this post?")) removePost({ id: post._id }); }}>Delete</button>
                    </td>
                  </tr>
                ))}
                {posts?.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: "center" }}>No blog posts yet.</td></tr>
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
