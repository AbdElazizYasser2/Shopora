import cloudinary from "../config/cloudinary.ts";

export const uploadImage = (file: Express.Multer.File, folder: string) =>
  new Promise<{ url: string; publicId: string }>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: `shopora/${folder}`, resource_type: "image" },
        (error, result) => {
          if (error || !result)
            return reject(error ?? new Error("Upload failed"));
          resolve({ url: result.secure_url, publicId: result.public_id });
        },
      )
      .end(file.buffer);
  });

export const deleteImage = async (publicId?: string): Promise<void> => {
  if (publicId) await cloudinary.uploader.destroy(publicId);
};
