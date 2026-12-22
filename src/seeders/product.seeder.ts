import Brand from "../modules/brands/brand.model.ts";
import Category from "../modules/categories/category.model.ts";
import Product from "../modules/products/product.model.ts";
import { uploadSeedImage } from "./uploadSeedImage.ts";

const products = [
  {
    name: "iPhone 15 Pro",
    description: "Latest Apple iPhone with A17 Pro chip and titanium design",
    price: 45000,
    compare_price: 50000,
    quantity: 100,
    sku: "APL-IPH15P",
    brand: "Apple",
  },
  {
    name: "Samsung Galaxy S24",
    description: "Samsung flagship phone with AI features and stunning display",
    price: 38000,
    compare_price: 42000,
    quantity: 80,
    sku: "SAM-GS24",
    brand: "Samsung",
  },
];

const seedProducts = async (): Promise<void> => {
  const electronics = await Category.findOne({ name: "Electronics" }).orFail();

  for (const { brand: brandName, ...data } of products) {
    const brand = await Brand.findOne({ name: brandName }).orFail();
    const product = (await Product.findOne({ sku: data.sku })) ?? new Product();
    product.set({
      ...data,
      category: electronics._id,
      brand: brand._id,
      is_featured: true,
    });

    const image = await uploadSeedImage("products", data.name);
    if (image) product.image = image;
    else if (!product.image?.url) {
      product.image = {
        url: "https://placehold.co/600x600",
        publicId: `seed/${data.sku}`,
      };
    }
    await product.save();
  }
  console.log("Products seeded successfully");
};

export default seedProducts;
