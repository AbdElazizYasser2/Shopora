import { deleteImage, uploadImage } from "../../services/cloudinary.service.ts";
import ApiError from "../../utils/ApiError.ts";
import ApiFeatures, { QueryString } from "../../utils/ApiFeatures.ts";
import { ICategory } from "./category.interface.ts";
import Category from "./category.model.ts";

const FIELDS = [
  "parent",
  "name",
  "description",
  "order",
  "is_active",
  "is_featured",
] as const;

const pickFields = (body: Record<string, unknown>) =>
  Object.fromEntries(
    FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]),
  );

const findOrFail = async (id: string) => {
  const category = await Category.findById(id);
  if (!category) throw new ApiError("category:not_found", 404, { id });
  return category;
};

export const getAllCategories = async (queryString: QueryString) => {
  const features = new ApiFeatures<ICategory>(Category.find(), queryString)
    .filter(["parent", "is_active", "is_featured"])
    .search(["name"]);

  const total = await features.query.clone().countDocuments();
  const categories = await features.sort().limitFields().paginate(total).query;

  return {
    results: categories.length,
    pagination: features.paginationResult,
    data: categories,
  };
};

export const getCategoryById = findOrFail;

export const getSubcategories = async (parentId: string) => {
  const categories = await Category.find({ parent: parentId });
  return { results: categories.length, data: categories };
};

export const createCategory = async (
  body: Record<string, unknown>,
  file?: Express.Multer.File,
) => {
  const image = file ? await uploadImage(file, "categories") : undefined;
  try {
    return await Category.create({ ...pickFields(body), image });
  } catch (error) {
    await deleteImage(image?.publicId);
    throw error;
  }
};

export const updateCategory = async (
  id: string,
  body: Record<string, unknown>,
  file?: Express.Multer.File,
) => {
  const category = await findOrFail(id);
  const oldPublicId = category.image?.publicId;
  const image = file ? await uploadImage(file, "categories") : undefined;

  try {
    category.set(pickFields(body));
    if (image) category.image = image;
    await category.save();
  } catch (error) {
    await deleteImage(image?.publicId);
    throw error;
  }

  if (image) await deleteImage(oldPublicId).catch(console.error);
  return category;
};

export const deleteCategory = async (id: string) => {
  const category = await findOrFail(id);
  if (await Category.exists({ parent: id, is_deleted: { $ne: true } })) {
    throw new ApiError("category:has_subcategories", 400);
  }
  category.is_deleted = true;
  await category.save();
};
