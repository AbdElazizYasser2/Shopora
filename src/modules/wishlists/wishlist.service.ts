import Wishlist from "./wishlist.model.ts";

const PRODUCTS = {
  path: "products",
  select: "name price image rating",
  match: { is_active: true },
};

const updateWishlist = (userId: string, update: Record<string, unknown>) =>
  Wishlist.findOneAndUpdate({ user: userId }, update, {
    new: true,
    upsert: true,
  }).populate(PRODUCTS);

export const getWishlist = (userId: string) => updateWishlist(userId, {});

export const addProductToWishlist = (userId: string, productId: string) =>
  updateWishlist(userId, { $addToSet: { products: productId } });

export const removeProductFromWishlist = (userId: string, productId: string) =>
  updateWishlist(userId, { $pull: { products: productId } });

export const clearWishlist = (userId: string) =>
  updateWishlist(userId, { $set: { products: [] } });
