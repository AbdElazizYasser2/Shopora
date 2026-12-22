import { Types } from "mongoose";
import ApiError from "../../utils/ApiError.ts";
import Product from "../products/product.model.ts";
import { ICart, ICartItem } from "./cart.interface.ts";
import Cart from "./cart.model.ts";

const productIdOf = (item: ICartItem) =>
  String((item.product as any)?._id ?? item.product);

const findCartOrFail = async (userId: string) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) throw new ApiError("cart:not_found", 404);
  return cart;
};

const saveCart = async (cart: ICart) => {
  const oldTotal = cart.totalCartPrice;

  for (let i = cart.cartItems.length - 1; i >= 0; i--) {
    if (!cart.cartItems[i].product) cart.cartItems.splice(i, 1);
  }

  await cart.populate("cartItems.product", "name image price quantity");

  for (const item of cart.cartItems) {
    item.price = (item.product as any)?.price ?? item.price;
  }
  cart.totalCartPrice =
    Math.round(
      cart.cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100,
    ) / 100;

  if (cart.totalCartPrice !== oldTotal)
    cart.set("totalPriceAfterDiscount", undefined);

  return cart.save();
};

const checkStock = async (productId: string, quantity: number) => {
  const product = await Product.findOne({ _id: productId, is_active: true });
  if (!product)
    throw new ApiError("cart:product_not_found", 404, { id: productId });

  if (product.track_inventory && product.quantity < quantity) {
    throw new ApiError("cart:out_of_stock", 400, {
      name: product.name,
      quantity: product.quantity,
    });
  }
  return product;
};

const quantityInCart = (
  cart: ICart,
  productId: string,
  excludeItemId?: string,
) =>
  cart.cartItems
    .filter(
      (i) =>
        i.product &&
        productIdOf(i) === productId &&
        String(i._id) !== excludeItemId,
    )
    .reduce((sum, i) => sum + i.quantity, 0);

export const getCart = async (userId: string) => {
  const cart =
    (await Cart.findOne({ user: userId })) ??
    (await Cart.create({ user: userId, cartItems: [] }));
  return saveCart(cart);
};

export const addItemToCart = async (
  userId: string,
  data: { productId: string; quantity?: number; color?: string },
) => {
  const { productId, color } = data;
  const quantity = Number(data.quantity ?? 1);

  const cart =
    (await Cart.findOne({ user: userId })) ??
    new Cart({ user: userId, cartItems: [] });
  const product = await checkStock(
    productId,
    quantityInCart(cart, productId) + quantity,
  );

  const existing = cart.cartItems.find(
    (i) => i.product && productIdOf(i) === productId && i.color === color,
  );

  if (existing) existing.quantity += quantity;
  else {
    cart.cartItems.push({
      product: new Types.ObjectId(productId),
      quantity,
      color,
      price: product.price,
    });
  }

  return saveCart(cart);
};

export const updateCartItemQuantity = async (
  userId: string,
  itemId: string,
  quantity: number,
) => {
  const cart = await findCartOrFail(userId);
  const item = cart.cartItems.find((i) => String(i._id) === itemId);
  if (!item?.product) throw new ApiError("cart:item_not_found", 404);

  const productId = productIdOf(item);
  await checkStock(
    productId,
    quantityInCart(cart, productId, itemId) + quantity,
  );

  item.quantity = quantity;
  return saveCart(cart);
};

export const removeItemFromCart = async (userId: string, itemId: string) => {
  const cart = await findCartOrFail(userId);
  const index = cart.cartItems.findIndex((i) => String(i._id) === itemId);
  if (index === -1) throw new ApiError("cart:item_not_found", 404);

  cart.cartItems.splice(index, 1);
  return saveCart(cart);
};

export const clearCart = async (userId: string) => {
  const cart = await findCartOrFail(userId);
  cart.cartItems.splice(0, cart.cartItems.length);
  return saveCart(cart);
};
