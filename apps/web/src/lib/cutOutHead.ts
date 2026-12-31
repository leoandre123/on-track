import { FilesetResolver, ImageSegmenter } from "@mediapipe/tasks-vision";

let segmenter: Promise<ImageSegmenter> | undefined;

function getSegmenter() {
    return (segmenter ??= FilesetResolver.forVisionTasks("/face-model").then((files) =>
        ImageSegmenter.createFromOptions(files, {
            baseOptions: { modelAssetPath: "/face-model/selfie.tflite" },
            runningMode: "IMAGE",
            outputConfidenceMasks: true,
            outputCategoryMask: false,
        }),
    ));
}

export async function cutOutHead(file: File): Promise<Blob> {
    const img = await createImageBitmap(file);
    const scale = Math.min(1, 768 / Math.max(img.width, img.height));
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, w, h);

    const result = (await getSegmenter()).segment(canvas);
    // 1 = hair, 3 = face, 5 = accessories (such as glasses)
    const [hair, face, extras] = [1, 3, 5].map((i) =>
        result.confidenceMasks![i].getAsFloat32Array(),
    );

    const alpha = new Float32Array(w * h);
    let start = 0; // the pixel most likely to be a face
    for (let i = 0; i < w * h; i++) {
        const sum = hair[i] + face[i] + extras[i];
        alpha[i] = Math.min(1, Math.max(0, (sum - 0.3) / 0.4));
        if (face[i] > face[start]) start = i;
    }

    // Keep only what is connected to the face, so a watch isn't included
    const keep = new Uint8Array(w * h);
    let left = w, top = h, right = -1, bottom = -1;
    const stack = face[start] > 0.5 ? [start] : [];
    while (stack.length) {
        const i = stack.pop()!;
        if (keep[i] || alpha[i] === 0) continue;
        keep[i] = 1;
        const x = i % w;
        const y = Math.floor(i / w);
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
        if (x > 0) stack.push(i - 1);
        if (x < w - 1) stack.push(i + 1);
        if (y > 0) stack.push(i - w);
        if (y < h - 1) stack.push(i + w);
    }
    result.close();
    if (right < 0) throw new Error("No face found");

    const pixels = ctx.getImageData(0, 0, w, h);
    for (let i = 0; i < w * h; i++)
        pixels.data[i * 4 + 3] = keep[i] ? alpha[i] * 255 : 0;
    ctx.putImageData(pixels, 0, 0);

    const out = document.createElement("canvas");
    out.width = right - left + 1;
    out.height = bottom - top + 1;
    out.getContext("2d")!.drawImage(canvas, -left, -top);
    return new Promise((resolve, reject) =>
        out.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not save image"))), "image/png"),
    );
}