export function uploadMedia(
  projectId: string,
  file: File,
  onProgress: (percent: number) => void,
): Promise<{ fileName: string }> {
  return new Promise((resolve, reject) => {
    const form = new FormData();
    form.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/projects/${encodeURIComponent(projectId)}/media`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress((e.loaded / e.total) * 100);
    };
    xhr.onload = () =>
      xhr.status < 300
        ? resolve(JSON.parse(xhr.responseText))
        : reject(new Error(`Upload failed: ${xhr.status}`));
    xhr.onerror = () => reject(new Error("Upload failed"));
    xhr.send(form);
  });
}

export function getMediaUrl(projectId: string, fileId: string) {
  return `/api/projects/${encodeURIComponent(projectId)}/media/${fileId}`;
}

export function getActiveGameMediaUrl(fileId: string) {
  return `/api/media/${fileId}`;
}
