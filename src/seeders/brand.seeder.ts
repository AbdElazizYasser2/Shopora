import { readdir } from "fs/promises";
import { join, parse } from "path";
import cloudinary from "../config/cloudinary.ts";
import Brand from "../modules/brands/brand.model.ts";

const DIR = join(process.cwd(), "src/uploads/images/brands");

const NAMES: Record<string, string> = {
  "mi-xiaomi": "Xiaomi",
  hp: "HP",
  oppo: "Oppo",
};

const toName = (file: string) =>
  NAMES[file] ?? file.charAt(0).toUpperCase() + file.slice(1);

const seedBrands = async (): Promise<void> => {
  for (const file of await readdir(DIR)) {
    const { name: fileName } = parse(file);
    const name = toName(fileName);

    const result = await cloudinary.uploader.upload(join(DIR, file), {
      folder: "shopora/brands",
      public_id: fileName.toLowerCase(),
      overwrite: true,
    });

    const brand = (await Brand.findOne({ name })) ?? new Brand({ name });
    brand.logo = { url: result.secure_url, publicId: result.public_id };
    await brand.save();
  }

  console.log("Brands seeded successfully");
};

export default seedBrands;
