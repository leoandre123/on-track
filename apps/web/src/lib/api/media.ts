import type { Media } from "@on-track/shared";

export function uploadMedia(
  projectId: string,
  file: File,
  onProgress?: (percent: number) => void,
  endpoint: string = "media"
): Promise<Media> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/projects/${encodeURIComponent(projectId)}/${endpoint}`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.((e.loaded / e.total) * 100);
    };
    xhr.onload = () =>
      xhr.status < 300
        ? resolve(JSON.parse(xhr.responseText))
        : reject(new Error(`Upload failed: ${xhr.status}`));
    xhr.onerror = () => reject(new Error("Upload failed"));
    xhr.send(form);
  });
}

export function uploadTripVideo(
  projectId: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<Media> { return uploadMedia(projectId, file, onProgress, "trip-video") }

export async function uploadAvatar(playerId: string, photo: Blob) {
  const form = new FormData();
  form.append("file", photo, "avatar.png");
  const res = await fetch(`/api/players/${playerId}/avatar`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
}

export function getMediaUrl(projectId: string, fileId: string) {
  return `/api/projects/${encodeURIComponent(projectId)}/media/${fileId}`;
}

export function getActiveGameMediaUrl(fileId: string) {
  return `/api/media/${fileId}`;
}
