"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil, ExternalLink, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/site/ConfirmDialog";
import { inputCls } from "@/lib/styles";
import { toggleCategoryActive, deleteCategoryAction, saveCategoryAction } from "@/app/admin/categories/actions";
import { useRouter } from "next/navigation";
import { optimizeImage } from "@/lib/compress-image";
import { Upload } from "lucide-react";

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function AdminCategoriesClient({ cats }: { cats: any[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<any | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  async function handleRemove() {
    if (!confirmId) return;
    const res = await deleteCategoryAction(confirmId);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Category deleted");
    }
    setConfirmId(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end gap-4 flex-wrap">
        <div>
          <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
            Catalog
          </div>
          <h1 className="text-display text-4xl">Categories</h1>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="inline-flex items-center gap-1.5 rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-4 py-2 text-sm font-medium "
        >
          <Plus className="h-4 w-4" /> New category
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        {cats.map((c) => {
          const productCount = c.products?.length ?? 0;
          return (
            <div key={c.id} className="surface-card p-5 flex flex-col transition hover:shadow-sm">
              <div className="flex justify-between items-start mb-2">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  /{c.slug}
                </div>
                <div className="flex gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                      c.isActive
                        ? "bg-success/15 text-success"
                        : "bg-destructive/15 text-destructive"
                    }`}
                  >
                    {c.isActive ? "Active" : "Hidden"}
                  </span>
                  <Link
                    href={`/admin/products?category=${c.slug}`}
                    className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-secondary text-foreground border border-border hover:bg-copper hover:text-white transition"
                  >
                    {productCount} product{productCount !== 1 ? "s" : ""}
                  </Link>
                </div>
              </div>
              <div className="text-display text-2xl mt-1">{c.name}</div>
              <p className="text-sm text-muted-foreground mt-2 mb-6 line-clamp-2 flex-1">
                {c.description}
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setEditing(c)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => setConfirmId(c.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
                <Link
                  href={`/categories/${c.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-medium text-copper hover:underline"
                >
                  View on site <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {(showNew || editing) && (
        <CategoryEditor
          initial={editing}
          onClose={() => {
            setShowNew(false);
            setEditing(null);
          }}
          onSaved={() => {
            setShowNew(false);
            setEditing(null);
            router.refresh();
          }}
        />
      )}

      <ConfirmDialog
        open={!!confirmId}
        title="Delete category?"
        description="Any products assigned to this category will lose their category. This cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleRemove}
        onCancel={() => setConfirmId(null)}
      />
    </div>
  );
}

function CategoryEditor({
  initial,
  onClose,
  onSaved,
}: {
  initial: any | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = !!initial;
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    description: initial?.description ?? "",
    sort_order: initial?.sortOrder ?? 0,
    is_active: initial?.isActive ?? true,
    image_url: initial?.imageUrl ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const optimizedFile = await optimizeImage(file);
      const data = new FormData();
      data.append("file", optimizedFile);
      const res = await fetch("/api/upload", { method: "POST", body: data });
      if (!res.ok) throw new Error("Upload failed");
      const { url } = await res.json();
      set("image_url", url);
      toast.success("Image uploaded");
    } catch (err: any) {
      toast.error(err.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    if (!form.name) return toast.error("Category name is required");
    setSaving(true);
    const res = await saveCategoryAction({
      id: initial?.id,
      name: form.name,
      slug: form.slug || slugify(form.name),
      description: form.description || null,
      sortOrder: Number(form.sort_order),
      isActive: form.is_active,
      imageUrl: form.image_url || null,
    });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success(isEdit ? "Category updated" : "Category created");
      onSaved();
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm grid place-items-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="surface-card w-full max-w-xl p-6 md:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-6">
          <div>
            <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-1">
              {isEdit ? "Edit" : "New"} category
            </div>
            <h2 className="text-display text-2xl">{isEdit ? form.name : "Add a category"}</h2>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4">
          <Field label="Name *">
            <input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className={inputCls}
              placeholder="e.g. Solar Geysers"
            />
          </Field>
          <Field label="URL Slug">
            <input
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              placeholder={slugify(form.name)}
              className={inputCls}
            />
          </Field>
          <Field label="Description">
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={3}
              className={inputCls}
              placeholder="Short description of this category..."
            />
          </Field>
          <Field label="Category Image">
            {form.image_url ? (
              <div className="relative aspect-video bg-steel/30 rounded-md overflow-hidden flex items-center justify-center border border-border">
                <Image src={form.image_url} alt="Cover" fill className="object-contain" />
                <button
                  onClick={() => set("image_url", "")}
                  className="absolute top-2 right-2 bg-black/60 text-white p-1 rounded hover:bg-black"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-md p-8 cursor-pointer hover:border-copper hover:bg-copper/5 transition-colors">
                <Upload className="h-6 w-6 text-muted-foreground mb-2" />
                <span className="text-sm font-medium">
                  {uploading ? "Uploading..." : "Click to upload image"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={onFile}
                  disabled={uploading}
                />
              </label>
            )}
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Sort Order">
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => set("sort_order", e.target.value as any)}
                className={inputCls}
              />
            </Field>
            <div className="flex items-center gap-2 mt-7">
              <input
                type="checkbox"
                id="cat-active-cb"
                checked={form.is_active}
                onChange={(e) => set("is_active", e.target.checked)}
                className="h-4 w-4"
              />
              <label htmlFor="cat-active-cb" className="text-sm font-medium">
                Active (Visible)
              </label>
            </div>
          </div>
        </div>

        <div className="mt-8 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-md border border-input px-4 py-2 text-sm hover:bg-secondary"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-md bg-secondary hover:bg-copper text-foreground hover:text-copper-foreground transition-colors px-5 py-2 text-sm font-medium disabled:opacity-50"
          >
            {saving ? "Saving…" : isEdit ? "Save changes" : "Create category"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-xs font-medium text-muted-foreground mb-1.5">{label}</div>
      {children}
    </label>
  );
}
