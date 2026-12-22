import { readdir } from "fs/promises";
import { join, parse } from "path";
import cloudinary from "../config/cloudinary.ts";

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

export const uploadSeedImage = async (
  folder: "categories" | "products",
  name: string,
) => {
  const dir = join(process.cwd(), "src/uploads/images", folder);
  const key = normalize(name);
  const file = (await readdir(dir)).find(
    (f) => normalize(parse(f).name) === key,
  );

  if (!file) {
    console.warn(`Missing image: ${folder}/${key}.jpg`);
    return undefined;
  }

  const result = await cloudinary.uploader.upload(join(dir, file), {
    folder: `shopora/${folder}`,
    public_id: key,
    overwrite: true,
  });
  return { url: result.secure_url, publicId: result.public_id };
};
