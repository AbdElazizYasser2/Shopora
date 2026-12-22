import { COUPON_TYPES } from "../../constants/coupon.ts";
import ApiError from "../../utils/ApiError.ts";
import ApiFeatures, { QueryString } from "../../utils/ApiFeatures.ts";
import Cart from "../cart/cart.model.ts";
import { ICoupon } from "./coupon.interface.ts";
import Coupon from "./coupon.model.ts";

const FIELDS = [
  "name",
  "type",
  "discount",
  "start_at",
  "expire_at",
  "is_active",
];
const round = (n: number) => Math.round(n * 100) / 100;

const pickFields = (body: Record<string, unknown>) =>
  Object.fromEntries(
    FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]),
  );

const checkRules = (coupon: ICoupon) => {
  if (coupon.type === COUPON_TYPES.PERCENTAGE && coupon.discount > 100) {
    throw new ApiError("coupon:discount_percentage", 400);
  }
  if (coupon.expire_at <= coupon.start_at) {
    throw new ApiError("coupon:expire_at_after", 400);
  }
};

export const getAllCoupons = async (queryString: QueryString) => {
  const features = new ApiFeatures<ICoupon>(Coupon.find(), queryString)
    .filter(["type", "is_active"])
    .search(["name"]);

  const total = await features.query.clone().countDocuments();
  const coupons = await features.sort().limitFields().paginate(total).query;

  return {
    results: coupons.length,
    pagination: features.paginationResult,
    data: coupons,
  };
};

export const getCouponById = async (id: string) => {
  const coupon = await Coupon.findById(id);
  if (!coupon) throw new ApiError("coupon:not_found", 404, { id });
  return coupon;
};

export const createCoupon = async (body: Record<string, unknown>) => {
  const coupon = new Coupon(pickFields(body));
  await coupon.validate();
  checkRules(coupon);
  return coupon.save();
};

export const updateCoupon = async (
  id: string,
  body: Record<string, unknown>,
) => {
  const coupon = await getCouponById(id);
  coupon.set(pickFields(body));
  await coupon.validate();
  checkRules(coupon);
  return coupon.save();
};

export const deleteCoupon = async (id: string) => {
  const coupon = await getCouponById(id);
  coupon.is_deleted = true;
  await coupon.save();
};

export const calculateDiscount = async (code: string, subtotal: number) => {
  const now = new Date();
  const coupon = await Coupon.findOne({
    name: code.trim().toUpperCase(),
    is_active: true,
    start_at: { $lte: now },
    expire_at: { $gte: now },
  });
  if (!coupon) throw new ApiError("coupon:invalid", 400);

  const discount =
    coupon.type === COUPON_TYPES.PERCENTAGE
      ? round((subtotal * coupon.discount) / 100)
      : coupon.discount;
  if (discount >= subtotal) throw new ApiError("coupon:discount_exceeds", 400);

  return { coupon, discount };
};

export const applyCoupon = async (userId: string, code: string) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart || !cart.cartItems.length)
    throw new ApiError("cart:cart_empty", 400);

  const { discount } = await calculateDiscount(code, cart.totalCartPrice);
  cart.totalPriceAfterDiscount = round(cart.totalCartPrice - discount);
  await cart.save();

  return { discount, totalAfterDiscount: cart.totalPriceAfterDiscount };
};
