import { deleteImage, uploadImage } from "../../services/cloudinary.service.ts";
import ApiError from "../../utils/ApiError.ts";
import ApiFeatures, { QueryString } from "../../utils/ApiFeatures.ts";
import { IBrand } from "./brand.interface.ts";
import Brand from "./brand.model.ts";

const FIELDS = ["name", "website", "description", "is_active"];

const pickFields = (body: Record<string, unknown>) =>
  Object.fromEntries(
    FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]),
  );

const findOrFail = async (id: string) => {
  const brand = await Brand.findById(id);
  if (!brand) throw new ApiError("brand:not_found", 404, { id });
  return brand;
};

export const getAllBrands = async (queryString: QueryString) => {
  const features = new ApiFeatures<IBrand>(Brand.find(), queryString)
    .filter(["is_active"])
    .search(["name"]);

  const total = await features.query.clone().countDocuments();
  const brands = await features.sort().limitFields().paginate(total).query;

  return {
    results: brands.length,
    pagination: features.paginationResult,
    data: brands,
  };
};

export const getBrandById = findOrFail;

export const createBrand = async (
  body: Record<string, unknown>,
  file?: Express.Multer.File,
) => {
  const logo = file ? await uploadImage(file, "brands") : undefined;
  try {
    return await Brand.create({ ...pickFields(body), logo });
  } catch (error) {
    await deleteImage(logo?.publicId);
    throw error;
  }
};

export const updateBrand = async (
  id: string,
  body: Record<string, unknown>,
  file?: Express.Multer.File,
) => {
  const brand = await findOrFail(id);
  const oldPublicId = brand.logo?.publicId;
  const logo = file ? await uploadImage(file, "brands") : undefined;

  try {
    brand.set(pickFields(body));
    if (logo) brand.logo = logo;
    await brand.save();
  } catch (error) {
    await deleteImage(logo?.publicId);
    throw error;
  }

  if (logo) await deleteImage(oldPublicId).catch(console.error);
  return brand;
};

export const deleteBrand = async (id: string) => {
  const brand = await findOrFail(id);
  brand.is_deleted = true;
  await brand.save();
};
