import { rankProducts } from "../../services/ai.service.ts";
import Cart from "../cart/cart.model.ts";
import Order from "../orders/order.model.ts";
import Product from "../products/product.model.ts";
import Wishlist from "../wishlists/wishlist.model.ts";

const LIMIT = 6;
const cache = new Map<string, { expires: number; data: unknown }>();

const idOf = (value: any) => String(value?._id ?? value);

const summarize = (p: any) => ({
  id: String(p._id),
  name: p.name,
  category: p.category?.name,
  price: p.price,
  rating: p.rating,
});

export const getRecommendations = async (userId: string, language: string) => {
  const key = `${userId}:${language}`;
  const cached = cache.get(key);
  if (cached && cached.expires > Date.now()) return cached.data;

  const [orders, cart, wishlist] = await Promise.all([
    Order.find({ user: userId, status: { $ne: "cancelled" } })
      .sort("-createdAt")
      .limit(10)
      .lean(),
    Cart.findOne({ user: userId }).lean(),
    Wishlist.findOne({ user: userId }).lean(),
  ]);

  const ordered = orders
    .flatMap((o) => o.cartItems.map((i) => i.product))
    .filter(Boolean);
  const inCart = (cart?.cartItems ?? []).map((i) => i.product).filter(Boolean);
  const seen = [
    ...new Set(
      [...ordered, ...inCart, ...(wishlist?.products ?? [])].map(idOf),
    ),
  ];

  const history = await Product.find({ _id: { $in: seen } })
    .limit(20)
    .lean();
  const categories = history.map((p: any) => p.category?._id).filter(Boolean);

  const base = { is_active: true, quantity: { $gt: 0 } };
  const exclude = [...ordered, ...inCart].map(idOf);

  const related = await Product.find({
    ...base,
    _id: { $nin: exclude },
    category: { $in: categories },
  })
    .sort("-rating -views_count")
    .limit(20)
    .lean();
  const popular = await Product.find({
    ...base,
    _id: { $nin: [...exclude, ...related.map(idOf)] },
  })
    .sort("-rating -views_count")
    .limit(30 - related.length)
    .lean();

  const candidates = [...related, ...popular];
  const byId = new Map(candidates.map((p) => [String(p._id), p]));
  const fallback = candidates
    .slice(0, LIMIT)
    .map((product) => ({ product, reason: null }));

  if (!history.length || !candidates.length)
    return { source: "popular", items: fallback };

  try {
    const picks = await rankProducts(
      history.map(summarize),
      candidates.map(summarize),
      language,
    );
    const unique = new Map(picks.map((p) => [p.productId, p.reason]));
    const items = [...unique]
      .filter(([id]) => byId.has(id))
      .slice(0, LIMIT)
      .map(([id, reason]) => ({ product: byId.get(id)!, reason }));

    if (!items.length) return { source: "popular", items: fallback };

    const data = { source: "ai", items };
    cache.set(key, { data, expires: Date.now() + 60 * 60 * 1000 });
    return data;
  } catch (error) {
    console.error("AI recommendation failed:", error);
    return { source: "popular", items: fallback };
  }
};
