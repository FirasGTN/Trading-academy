const cloudName = process.env.REACT_APP_CLOUDINARY_CLOUD_NAME;
const uploadPreset = process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET;

const ensureCloudinaryConfig = () => {
  if (!cloudName || !uploadPreset) {
    throw new Error(
      "Cloudinary configuration is missing. Add REACT_APP_CLOUDINARY_CLOUD_NAME and REACT_APP_CLOUDINARY_UPLOAD_PRESET."
    );
  }
};

const uploadToCloudinary = async (file, resourceType) => {
  ensureCloudinaryConfig();

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", uploadPreset);

  const response = await fetch(endpoint, {
    method: "POST",
    body,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error?.error?.message || "Upload failed.");
  }

  const payload = await response.json();
  return {
    publicId: payload.public_id,
    url: payload.secure_url,
    format: payload.format,
    bytes: payload.bytes,
    resourceType: payload.resource_type,
  };
};

export const uploadImage = async (file) => uploadToCloudinary(file, "image");
export const uploadVideo = async (file) => uploadToCloudinary(file, "video");
export const uploadFile = async (file) => uploadToCloudinary(file, "raw");
