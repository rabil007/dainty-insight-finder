import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { ChevronLeft, ImagePlus, Trash2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { AdminField, FormErrorBanner } from "@/components/admin/AdminField";
import { AdminPagePending } from "@/components/admin/AdminSkeleton";
import { AdminSaveStatus } from "@/components/admin/AdminSaveStatus";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useUnsavedChangesGuard } from "@/hooks/useUnsavedChangesGuard";
import { parseAdminBlogPostId } from "@/lib/admin-blog";
import { adminBlogPostSchema } from "@/lib/admin-schemas";
import { fileToUploadPayload } from "@/lib/admin-upload-payload";
import { getAdminBlogPost, saveAdminBlogPost } from "@/lib/api/admin/blog";
import { errorMessage } from "@/lib/utils";

export const Route = createFileRoute("/admin/blog/$postId")({
  loader: async ({ params }) => {
    const parsed = parseAdminBlogPostId(params.postId);
    if (parsed === "new" || parsed === null) return { post: null };
    return { post: await getAdminBlogPost({ data: { id: parsed } }) };
  },
  pendingComponent: () => <AdminPagePending label="Loading blog post…" />,
  errorComponent: ({ error, reset }) => (
    <div className="max-w-3xl space-y-4">
      <h1 className="font-display text-3xl italic">Blog post</h1>
      <p className="text-sm text-destructive">
        {errorMessage(error, "The blog post could not be loaded.")}
      </p>
      <button type="button" className="text-sm underline" onClick={reset}>
        Try again
      </button>
    </div>
  ),
  component: AdminBlogEditor,
});

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function AdminBlogEditor() {
  const { post } = Route.useLoaderData();
  const { postId } = Route.useParams();
  const router = useRouter();
  const isNew = !post;
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [content, setContent] = useState(post?.content ?? "");
  const [featuredImage, setFeaturedImage] = useState(post?.featuredImage ?? "");
  const [metaTitle, setMetaTitle] = useState(post?.metaTitle ?? "");
  const [metaDescription, setMetaDescription] = useState(post?.metaDescription ?? "");
  const [isPublished, setIsPublished] = useState(post?.isPublished ?? false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  const coverSrc = previewUrl ?? (featuredImage.trim() || null);

  const isDirty = useMemo(() => {
    if (isNew) {
      return Boolean(
        title ||
        slug ||
        imageFile ||
        excerpt ||
        content ||
        featuredImage ||
        metaTitle ||
        metaDescription ||
        isPublished,
      );
    }
    return (
      title !== (post?.title ?? "") ||
      slug !== (post?.slug ?? "") ||
      excerpt !== (post?.excerpt ?? "") ||
      content !== (post?.content ?? "") ||
      Boolean(imageFile) ||
      featuredImage !== (post?.featuredImage ?? "") ||
      metaTitle !== (post?.metaTitle ?? "") ||
      metaDescription !== (post?.metaDescription ?? "") ||
      isPublished !== (post?.isPublished ?? false)
    );
  }, [
    content,
    excerpt,
    featuredImage,
    imageFile,
    isNew,
    isPublished,
    metaDescription,
    metaTitle,
    post,
    slug,
    title,
  ]);
  useUnsavedChangesGuard(isDirty && !saving);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = adminBlogPostSchema.safeParse({
      id: postId === "new" ? "new" : Number(postId),
      title,
      slug,
      excerpt,
      content,
      featuredImage: featuredImage || undefined,
      metaTitle: metaTitle || undefined,
      metaDescription: metaDescription || undefined,
      isPublished,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check the form fields");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const image = imageFile ? await fileToUploadPayload(imageFile) : undefined;
      await saveAdminBlogPost({ data: { ...parsed.data, image } });
      setSavedMessage("Saved");
      await router.navigate({ to: "/admin/blog" });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Failed to save post");
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <Link
        to="/admin/blog"
        className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-foreground mb-2"
      >
        <ChevronLeft className="w-4 h-4" /> Blog
      </Link>
      <h1 className="font-display text-3xl md:text-5xl italic mb-7">
        {post ? "Edit post" : "New post"}
      </h1>
      <form onSubmit={submit} className="space-y-5">
        <AdminField label="Title" htmlFor="title" required>
          <Input
            id="title"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setSavedMessage(null);
              if (isNew) setSlug(slugify(event.target.value));
            }}
          />
        </AdminField>

        <details
          className="rounded-lg border border-border p-3"
          open={advancedOpen}
          onToggle={(event) => setAdvancedOpen((event.target as HTMLDetailsElement).open)}
        >
          <summary className="cursor-pointer text-sm font-medium min-h-11 flex items-center">
            Advanced details
          </summary>
          <div className="mt-3 space-y-3">
            {isNew ? (
              <>
                <p className="text-xs text-muted">Page address (auto-generated from the title)</p>
                <p className="font-mono text-sm break-all">/blog/{slug || "your-post"}</p>
                <p className="text-xs text-muted">
                  Renaming the title on a new post also updates this page address.
                </p>
              </>
            ) : (
              <AdminField
                label="Page address"
                htmlFor="slug"
                required
                hint={`/blog/${slug || "your-post"}`}
              >
                <Input
                  id="slug"
                  value={slug}
                  onChange={(event) => {
                    setSlug(slugify(event.target.value));
                    setSavedMessage(null);
                  }}
                />
              </AdminField>
            )}
          </div>
        </details>

        <AdminField label="Excerpt" htmlFor="excerpt" required>
          <Textarea
            id="excerpt"
            value={excerpt}
            onChange={(event) => {
              setExcerpt(event.target.value);
              setSavedMessage(null);
            }}
            rows={3}
          />
        </AdminField>
        <AdminField
          label="Content"
          htmlFor="content"
          required
          hint="Separate paragraphs with a blank line."
        >
          <Textarea
            id="content"
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
              setSavedMessage(null);
            }}
            rows={14}
          />
        </AdminField>
        <div className="space-y-3">
          <p className="text-sm font-medium">Cover photo</p>
          {coverSrc ? (
            <div className="overflow-hidden rounded-xl border border-border bg-surface/40">
              <img
                src={coverSrc}
                alt="Cover preview"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          ) : null}
          <input
            ref={fileInputRef}
            type="file"
            className="sr-only"
            aria-label="Cover photo"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              if (file) {
                setImageFile(file);
                setSavedMessage(null);
              }
              event.target.value = "";
            }}
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              className="min-h-11 flex-1 sm:flex-none"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus className="w-4 h-4 mr-2" />
              {coverSrc ? "Replace photo" : "Choose photo"}
            </Button>
            {coverSrc ? (
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => {
                  setImageFile(null);
                  setFeaturedImage("");
                  setSavedMessage(null);
                }}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Remove photo
              </Button>
            ) : null}
          </div>
          <p className="text-xs text-muted">
            {imageFile
              ? `${imageFile.name} will be uploaded when you save.`
              : "Optional. Shown as the preview when the post is shared on WhatsApp, Facebook or Google. JPEG, PNG or WebP up to 5 MB."}
          </p>
          {!imageFile ? (
            linkOpen || (featuredImage && !featuredImage.startsWith("/uploads/blog/")) ? (
              <AdminField
                label="Image link"
                htmlFor="featuredImage"
                hint="An existing /uploads path or a full https:// link."
              >
                <Input
                  id="featuredImage"
                  inputMode="url"
                  autoCapitalize="none"
                  autoCorrect="off"
                  value={featuredImage}
                  onChange={(event) => {
                    setFeaturedImage(event.target.value);
                    setSavedMessage(null);
                  }}
                />
              </AdminField>
            ) : (
              <button
                type="button"
                className="inline-flex min-h-11 items-center text-xs text-muted underline underline-offset-2"
                onClick={() => setLinkOpen(true)}
              >
                Use an image link instead
              </button>
            )
          ) : null}
        </div>
        <AdminField label="SEO title" htmlFor="metaTitle">
          <Input
            id="metaTitle"
            value={metaTitle}
            onChange={(event) => {
              setMetaTitle(event.target.value);
              setSavedMessage(null);
            }}
          />
        </AdminField>
        <AdminField label="SEO description" htmlFor="metaDescription">
          <Textarea
            id="metaDescription"
            value={metaDescription}
            onChange={(event) => {
              setMetaDescription(event.target.value);
              setSavedMessage(null);
            }}
            rows={3}
          />
        </AdminField>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm">
          <input
            type="checkbox"
            className="h-5 w-5 shrink-0 accent-foreground"
            checked={isPublished}
            onChange={(event) => {
              setIsPublished(event.target.checked);
              setSavedMessage(null);
            }}
          />
          Published
        </label>
        {error ? <FormErrorBanner message={error} /> : null}
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving…" : "Save post"}
          </Button>
          <AdminSaveStatus message={!isDirty ? savedMessage : null} />
        </div>
      </form>
    </div>
  );
}
