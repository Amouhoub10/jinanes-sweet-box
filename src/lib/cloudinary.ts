const DEFAULT_CLOUD_NAME = "zggav9pz";
const DEFAULT_UPLOAD_PRESET = "jinaneSweets";

function getCloudinaryConfig() {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || DEFAULT_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || DEFAULT_UPLOAD_PRESET;

  if (!cloudName) {
    throw new Error("Missing Cloudinary cloud name.");
  }

  if (!uploadPreset) {
    throw new Error("Missing Cloudinary upload preset.");
  }

  return { cloudName, uploadPreset };
}

export type CloudinaryUploadResult = {
  secureUrl: string;
  publicId: string;
  width: number;
  height: number;
  originalFilename: string | null;
};

export async function uploadImageToCloudinary(file: File): Promise<CloudinaryUploadResult> {
  const { cloudName, uploadPreset } = getCloudinaryConfig();
  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
  const payload = new FormData();

  payload.append("file", file);
  payload.append("upload_preset", uploadPreset);

  const response = await fetch(endpoint, {
    method: "POST",
    body: payload,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Cloudinary upload failed.");
  }

  const data = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
    width?: number;
    height?: number;
    original_filename?: string | null;
  };

  if (!data.secure_url || !data.public_id) {
    throw new Error("Cloudinary did not return an image URL.");
  }

  return {
    secureUrl: data.secure_url,
    publicId: data.public_id,
    width: data.width ?? 0,
    height: data.height ?? 0,
    originalFilename: data.original_filename ?? null,
  };
}
