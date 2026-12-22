import Category from "../modules/categories/category.model.ts";
import { uploadSeedImage } from "./uploadSeedImage.ts";

const categories = [
  {
    name: "Electronics",
    description: "Electronic devices and accessories",
    order: 1,
    is_featured: true,
  },
  {
    name: "Clothing",
    description: "Men and women clothing",
    order: 2,
    is_featured: true,
  },
  {
    name: "Home & Kitchen",
    description: "Home appliances and kitchen tools",
    order: 3,
  },
];

const seedCategories = async (): Promise<void> => {
  for (const data of categories) {
    const category =
      (await Category.findOne({ name: data.name })) ?? new Category();
    category.set(data);

    const image = await uploadSeedImage("categories", data.name);
    if (image) category.image = image;
    await category.save();
  }
  console.log("Categories seeded successfully");
};

export default seedCategories;
