import ApiError from "../../utils/ApiError.ts";
import ApiFeatures, { QueryString } from "../../utils/ApiFeatures.ts";
import { IAddress } from "./address.interface.ts";
import Address from "./address.model.ts";

const FIELDS = [
  "type",
  "first_name",
  "last_name",
  "email",
  "phone",
  "address_line1",
  "address_line2",
  "city",
  "state",
  "postal_code",
  "country",
  "is_default",
];

const pickFields = (body: Record<string, unknown>) =>
  Object.fromEntries(
    FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]),
  );

const unsetOtherDefaults = async (address: IAddress) => {
  if (!address.is_default) return;
  await Address.updateMany(
    { user: address.user, _id: { $ne: address._id } },
    { is_default: false },
  );
};

export const getAllAddresses = async (queryString: QueryString) => {
  const features = new ApiFeatures<IAddress>(
    Address.find(),
    queryString,
  ).filter(["user", "type", "city", "country"]);

  const total = await features.query.clone().countDocuments();
  const addresses = await features.sort().limitFields().paginate(total).query;

  return {
    results: addresses.length,
    pagination: features.paginationResult,
    data: addresses,
  };
};

export const getMyAddresses = async (userId: string) => {
  const addresses = await Address.find({ user: userId }).sort(
    "-is_default -createdAt",
  );
  return { results: addresses.length, data: addresses };
};

export const getAddressById = async (id: string, userId: string) => {
  const address = await Address.findOne({ _id: id, user: userId });
  if (!address) throw new ApiError("address:not_found", 404, { id });
  return address;
};

export const createAddress = async (
  userId: string,
  body: Record<string, unknown>,
) => {
  const address = await Address.create({ ...pickFields(body), user: userId });
  await unsetOtherDefaults(address);
  return address;
};

export const updateAddress = async (
  id: string,
  userId: string,
  body: Record<string, unknown>,
) => {
  const address = await getAddressById(id, userId);
  address.set(pickFields(body));
  await address.save();
  await unsetOtherDefaults(address);
  return address;
};

export const deleteAddress = async (id: string, userId: string) => {
  const address = await getAddressById(id, userId);
  address.is_deleted = true;
  address.is_default = false;
  await address.save();
};
