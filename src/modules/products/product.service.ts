import { deleteImage, uploadImage } from "../../services/cloudinary.service.ts";
import ApiError from "../../utils/ApiError.ts";
import ApiFeatures, { QueryString } from "../../utils/ApiFeatures.ts";
import { IImage, IProduct } from "./product.interface.ts";
import Product from "./product.model.ts";

export type ProductFiles = {
  image?: Express.Multer.File[];
  images?: Express.Multer.File[];
};

const FIELDS = [
  "name",
  "sku",
  "description",
  "price",
  "compare_price",
  "cost",
  "quantity",
  "low_stock_threshold",
  "track_inventory",
  "stock_status",
  "is_active",
  "is_featured",
  "category",
  "brand",
];
const FILTERS = [
  "category",
  "brand",
  "price",
  "rating",
  "is_featured",
  "stock_status",
];

const pickFields = (body: Record<string, unknown>) =>
  Object.fromEntries(
    FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]),
  );

const removeImages = async (images: (IImage | undefined)[]) => {
  await Promise.allSettled(images.map((img) => deleteImage(img?.publicId)));
};

const uploadMany = async (files: Express.Multer.File[]) => {
  const results = await Promise.allSettled(
    files.map((f) => uploadImage(f, "products")),
  );
  const uploaded = results.flatMap((r) =>
    r.status === "fulfilled" ? [r.value] : [],
  );
  const failed = results.find((r) => r.status === "rejected");

  if (failed) {
    await removeImages(uploaded);
    throw failed.reason;
  }
  return uploaded;
};

const uploadFiles = async (files: ProductFiles) => {
  const main = files.image ?? [];
  const uploaded = await uploadMany([...main, ...(files.images ?? [])]);
  return {
    image: main.length ? uploaded[0] : undefined,
    images: files.images?.length ? uploaded.slice(main.length) : undefined,
    all: uploaded,
  };
};

const checkPrices = (product: IProduct) => {
  if (product.compare_price && product.compare_price <= product.price) {
    throw new ApiError("product:compare_price_greater", 400);
  }
};

const listProducts = async (
  queryString: QueryString,
  base: Record<string, string> = {},
) => {
  const features = new ApiFeatures<IProduct>(
    Product.find({ ...base, is_active: true }),
    queryString,
  )
    .filter(FILTERS.filter((f) => !(f in base)))
    .search(["name", "description"]);

  const total = await features.query.clone().countDocuments();
  const products = await features.sort().limitFields().paginate(total).query;

  return {
    results: products.length,
    pagination: features.paginationResult,
    data: products,
  };
};

export const getAllProducts = (query: QueryString) => listProducts(query);

export const getProductsByCategory = (categoryId: string, query: QueryString) =>
  listProducts(query, { category: categoryId });

export const getProductsByBrand = (brandId: string, query: QueryString) =>
  listProducts(query, { brand: brandId });

export const getProductById = async (id: string) => {
  const product = await Product.findOne({ _id: id, is_active: true }).populate(
    "brand",
    "name",
  );
  if (!product) throw new ApiError("product:not_found", 404, { id });

  await Product.updateOne({ _id: id }, { $inc: { views_count: 1 } });
  return product;
};

export const createProduct = async (
  body: Record<string, unknown>,
  files: ProductFiles,
) => {
  if (!files.image?.length) throw new ApiError("product:image_required", 400);

  const { image, images, all } = await uploadFiles(files);
  try {
    const product = new Product({ ...pickFields(body), image, images });
    checkPrices(product);
    return await product.save();
  } catch (error) {
    await removeImages(all);
    throw error;
  }
};

export const updateProduct = async (
  id: string,
  body: Record<string, unknown>,
  files: ProductFiles,
) => {
  const product = await Product.findById(id);
  if (!product) throw new ApiError("product:not_found", 404, { id });

  const oldImage = product.image;
  const oldImages = [...product.images];
  const { image, images, all } = await uploadFiles(files);

  try {
    product.set(pickFields(body));
    if (image) product.image = image;
    if (images) product.images = images;
    checkPrices(product);
    await product.save();
  } catch (error) {
    await removeImages(all);
    throw error;
  }

  await removeImages([
    ...(image ? [oldImage] : []),
    ...(images ? oldImages : []),
  ]);
  return product;
};

export const deleteProduct = async (id: string) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new ApiError("product:not_found", 404, { id });
  await removeImages([product.image, ...product.images]);
};
