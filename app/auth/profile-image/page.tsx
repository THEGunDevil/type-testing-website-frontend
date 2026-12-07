"use client";

import {
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2, UserRound } from "lucide-react";
import { API_URL } from "@/lib/config";
import { AuthError, AuthShell, AuthSubmit } from "@/components/AuthShell";
import { useAuthStore } from "@/store/authStore";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB original
const AVATAR_SIZE = 512; // saved as a 512 x 512 square

/* ---------------- Image processing (in the browser) ---------------- */

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
) {
  return new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, quality),
  );
}

function blobToDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

// Crops the photo to a centered square, shrinks it to 512px and re-encodes it.
// A 6 MB phone photo becomes roughly 30-60 KB, and phone-camera rotation
// (EXIF) is applied, so it never ends up sideways.
async function toSquareAvatar(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });

  const side = Math.min(bitmap.width, bitmap.height);
  const sx = (bitmap.width - side) / 2;
  const sy = (bitmap.height - side) / 2;

  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");

  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
  bitmap.close();

  let blob = await canvasToBlob(canvas, "image/webp", 0.9);
  // Some browsers can't encode WebP and quietly return PNG instead
  if (!blob || blob.type !== "image/webp") {
    blob = await canvasToBlob(canvas, "image/jpeg", 0.9);
  }
  if (!blob) throw new Error("Could not encode the image");
  return blob;
}

/* ---------------- Upload ---------------- */

function postAvatar(blob: Blob) {
  const form = new FormData();
  form.append(
    "avatar",
    blob,
    blob.type === "image/webp"
      ? "avatar.webp"
      : blob.type === "image/png"
        ? "avatar.png"
        : "avatar.jpg",
  );
  // No Content-Type header: the browser adds it, with the multipart boundary
  return fetch(`${API_URL}/user/avatar`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
}
const deleteAvatar = async() => {
  try {
      await fetch(`${API_URL}/user/avatar`, {
      method: "DELETE",
      credentials: "include",
    });
  } catch(error) {
    throw new Error("Can't reach the server.Check your connection and try again.");
    console.error(error)
  }
};
async function uploadAvatar(blob: Blob): Promise<{ avatar_url: string }> {
  let response: Response;
  try {
    response = await postAvatar(blob);

    // The access token lasts 15 minutes: renew once and retry
    if (response.status === 401) {
      const refresh = await fetch(`${API_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include",
      });
      if (refresh.ok) response = await postAvatar(blob);
    }
  } catch {
    throw new Error(
      "Can't reach the server. Check your connection and try again.",
    );
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      data.error || "Couldn't upload your photo. Please try again.",
    );
  }
  return data as { avatar_url: string };
}

/* ---------------- Page ---------------- */

export default function ProfilePicturePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [processing, setProcessing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const uploadMutation = useMutation({
    mutationFn: uploadAvatar,
    onSuccess: (data) => {
      if (user) {
        const updated = { ...user, avatar_url: data.avatar_url };
        queryClient.setQueryData(["user"], updated);
        setUser(updated);
      }
      router.refresh();
      router.replace("/");
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deleteAvatar,
    onSuccess: (data) => {
      if (user) {
        const updated = { ...user, avatar_url: null };
        queryClient.setQueryData(["user"], updated);
        setUser(updated);
      }
      router.refresh();
      router.replace("/");    },
  });

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError("");
    uploadMutation.reset();

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Use a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("That image is over 5 MB. Choose a smaller one.");
      return;
    }

    setProcessing(true);
    try {
      const newBlob = await toSquareAvatar(file);
      setBlob(newBlob);
      setPreviewUrl(await blobToDataUrl(newBlob));
    } catch {
      setError("That file couldn't be read as an image. Try a different one.");
    } finally {
      setProcessing(false);
    }
  }

  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    void handleFile(e.target.files?.[0]);
    e.target.value = ""; // lets the same file be picked again
  }

  function handleDrop(e: DragEvent<HTMLButtonElement>) {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files?.[0]);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!blob) {
      setError("Choose a photo first, or skip for now.");
      return;
    }
    setError("");
    uploadMutation.mutate(blob);
  }

  const uploading = uploadMutation.isPending;

  // নতুন বাছাই করা ছবি থাকলে সেটা, না থাকলে আগের সেভ করা ছবি
  const savedPhoto = user?.avatar_url
    ? user.avatar_url.startsWith("http")
      ? user.avatar_url
      : `${API_URL}${user.avatar_url}`
    : "";
  const currentPhoto = previewUrl || savedPhoto;

  return (
    <AuthShell
      title="Add a profile photo"
      subtitle={`Welcome, ${user?.user_name}. Put a face to your username. You can change it any time.`}
      footer={
        <>
          Not now?{" "}
          <Link
            href={"/"}
            className="font-semibold text-amber-500 hover:text-amber-400"
          >
            Skip for now
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-gray-400">
            Profile photo
          </span>

          {/* The picture circle is also the drop zone and the file button */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            disabled={uploading}
            aria-label={
              currentPhoto ? "Choose a different photo" : "Choose a photo"
            }
            className={`group relative mx-auto flex size-40 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 transition duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 disabled:cursor-not-allowed disabled:opacity-60 ${
              dragging
                ? "border-dashed border-amber-500 bg-amber-950/20"
                : currentPhoto
                  ? "border-solid border-amber-600/60"
                  : "border-dashed border-gray-500/40 bg-gray-900 hover:border-amber-600"
            }`}
          >
            {currentPhoto ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentPhoto}
                  alt="Your profile photo"
                  className="absolute inset-0 size-full object-cover"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/55 opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Camera
                    size={26}
                    className="text-amber-400"
                    aria-hidden="true"
                  />
                </span>
              </>
            ) : processing ? (
              <Loader2
                size={30}
                className="text-amber-500 motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : (
              <span className="flex flex-col items-center gap-2 text-gray-500 transition-colors duration-300 group-hover:text-amber-500">
                <UserRound size={44} aria-hidden="true" />
                <span className="text-xs font-medium">
                  {dragging ? "Drop it here" : "Add photo"}
                </span>
              </span>
            )}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            onChange={handleInputChange}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />

          <p className="mt-3 text-center text-xs text-gray-400">
            {previewUrl
              ? "Looks good? Save it, or tap the photo to pick another."
              : savedPhoto
                ? "This is your current photo. Tap it to change."
                : "JPG, PNG or WebP, up to 5 MB. Drag a photo onto the circle or tap it."}
          </p>
        </div>

        <AuthError message={error || uploadMutation.error?.message} />
        <div className="grid grid-cols-[1.5fr_1fr] gap-2">
          <AuthSubmit
            type="submit"
            pending={uploading}
            label="Save photo"
            pendingLabel="Uploading…"
            AddedClassName="bg-amber-600"
          />
          <AuthSubmit
            type="button"
            pending={deleteMutation.isPending}
            label="Delete photo"
            pendingLabel="Deleting..."
            AddedClassName="bg-red-600 hover:bg-red-500"
            onClick={() => deleteMutation.mutate()}          />
        </div>
      </form>
    </AuthShell>
  );
}
