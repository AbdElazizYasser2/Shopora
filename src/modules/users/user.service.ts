import { deleteImage, uploadImage } from "../../services/cloudinary.service.ts";
import ApiError from "../../utils/ApiError.ts";
import ApiFeatures, { QueryString } from "../../utils/ApiFeatures.ts";
import { IUser } from "./user.interface.ts";
import User from "./user.model.ts";

const FIELDS = [
  "first_name",
  "last_name",
  "email",
  "phone",
  "gender",
  "birth_date",
  "role",
  "status",
];

const pickFields = (body: Record<string, unknown>) =>
  Object.fromEntries(
    FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]),
  );

const findOrFail = async (id: string) => {
  const user = await User.findById(id);
  if (!user) throw new ApiError("user:not_found", 404, { id });
  return user;
};

export const getAllUsers = async (queryString: QueryString) => {
  const features = new ApiFeatures<IUser>(User.find(), queryString)
    .filter(["role", "status", "gender"])
    .search(["first_name", "last_name", "email"]);

  const total = await features.query.clone().countDocuments();
  const users = await features.sort().limitFields().paginate(total).query;

  return {
    results: users.length,
    pagination: features.paginationResult,
    data: users,
  };
};

export const getUserById = findOrFail;

export const createUser = async (
  body: Record<string, unknown>,
  file?: Express.Multer.File,
) => {
  const avatar = file ? await uploadImage(file, "users") : undefined;
  try {
    return await User.create({
      ...pickFields(body),
      password: body.password as string,
      avatar,
    });
  } catch (error) {
    await deleteImage(avatar?.publicId);
    throw error;
  }
};

export const updateUser = async (
  id: string,
  body: Record<string, unknown>,
  currentUserId: string,
  file?: Express.Multer.File,
) => {
  if (
    id === currentUserId &&
    (body.role !== undefined || body.status !== undefined)
  ) {
    throw new ApiError("user:cannot_modify_self", 400);
  }

  const user = await findOrFail(id);
  const oldPublicId = user.avatar?.publicId;
  const avatar = file ? await uploadImage(file, "users") : undefined;

  try {
    user.set(pickFields(body));
    if (avatar) user.avatar = avatar;
    await user.save();
  } catch (error) {
    await deleteImage(avatar?.publicId);
    throw error;
  }

  if (avatar) await deleteImage(oldPublicId).catch(console.error);
  return user;
};

export const changeUserPassword = async (id: string, newPassword: string) => {
  const user = await findOrFail(id);
  user.password = newPassword;
  user.passwordChangedAt = new Date();
  await user.save();
  return user;
};

export const deleteUser = async (id: string, currentUserId: string) => {
  if (id === currentUserId) throw new ApiError("user:cannot_modify_self", 400);

  const user = await findOrFail(id);
  user.is_deleted = true;
  await user.save();
};
