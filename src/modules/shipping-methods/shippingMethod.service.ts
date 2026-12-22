import ApiError from "../../utils/ApiError.ts";
import { IShippingMethod } from "./shippingMethod.interface.ts";
import ShippingMethod from "./shippingMethod.model.ts";

const FIELDS = [
  "name",
  "description",
  "cost",
  "free_shipping_threshold",
  "estimated_days_min",
  "estimated_days_max",
  "is_active",
];

const pickFields = (body: Record<string, unknown>) =>
  Object.fromEntries(
    FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]),
  );

const findOrFail = async (id: string, onlyActive = false) => {
  const method = await ShippingMethod.findOne({
    _id: id,
    ...(onlyActive && { is_active: true }),
  });
  if (!method) throw new ApiError("shippingMethod:not_found", 404, { id });
  return method;
};

const save = async (method: IShippingMethod) => {
  await method.validate();
  const { estimated_days_min: min, estimated_days_max: max } = method;
  if (min != null && max != null && max < min) {
    throw new ApiError("shippingMethod:max_days_greater", 400);
  }
  return method.save();
};

export const getAllShippingMethods = async () => {
  const methods = await ShippingMethod.find({ is_active: true }).sort("cost");
  return { results: methods.length, data: methods };
};

export const getShippingMethodById = (id: string) => findOrFail(id, true);

export const createShippingMethod = (body: Record<string, unknown>) =>
  save(new ShippingMethod(pickFields(body)));

export const updateShippingMethod = async (
  id: string,
  body: Record<string, unknown>,
) => {
  const method = await findOrFail(id);
  method.set(pickFields(body));
  return save(method);
};

export const deleteShippingMethod = async (id: string) => {
  const method = await ShippingMethod.findByIdAndDelete(id);
  if (!method) throw new ApiError("shippingMethod:not_found", 404, { id });
};

export const calculateShippingCost = async (id: string, subtotal: number) => {
  const { cost, free_shipping_threshold: threshold } = await findOrFail(
    id,
    true,
  );
  return threshold != null && subtotal >= threshold ? 0 : cost;
};
