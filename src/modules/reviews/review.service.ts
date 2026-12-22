import { USER_ROLES } from "../../constants/auth.ts";
import ApiError from "../../utils/ApiError.ts";
import ApiFeatures, { QueryString } from "../../utils/ApiFeatures.ts";
import { IReview } from "./review.interface.ts";
import Review from "./review.model.ts";

const pickFields = (body: Record<string, unknown>) =>
  Object.fromEntries(
    ["title", "comment", "rating"]
      .filter((f) => body[f] !== undefined)
      .map((f) => [f, body[f]]),
  );

const listReviews = async (
  queryString: QueryString,
  base: Record<string, string> = {},
) => {
  const features = new ApiFeatures<IReview>(
    Review.find(base),
    queryString,
  ).filter(base.product ? ["rating"] : ["rating", "product", "user"]);

  const total = await features.query.clone().countDocuments();
  const reviews = await features.sort().limitFields().paginate(total).query;

  return {
    results: reviews.length,
    pagination: features.paginationResult,
    data: reviews,
  };
};

export const getAllReviews = (query: QueryString) => listReviews(query);

export const getProductReviews = (productId: string, query: QueryString) =>
  listReviews(query, { product: productId });

export const getReviewById = async (id: string) => {
  const review = await Review.findById(id);
  if (!review) throw new ApiError("review:not_found", 404, { id });
  return review;
};

export const createReview = async (
  userId: string,
  body: Record<string, unknown>,
) => {
  const product = body.product as string;

  if (await Review.exists({ user: userId, product })) {
    throw new ApiError("review:already_reviewed", 400);
  }
  return Review.create({ ...pickFields(body), product, user: userId });
};

export const updateReview = async (
  id: string,
  userId: string,
  body: Record<string, unknown>,
) => {
  const review = await Review.findOne({ _id: id, user: userId });
  if (!review) throw new ApiError("review:not_found", 404, { id });

  review.set(pickFields(body));
  await review.save();
  return review;
};

export const deleteReview = async (
  id: string,
  userId: string,
  role: string,
) => {
  const query =
    role === USER_ROLES.ADMIN ? { _id: id } : { _id: id, user: userId };
  const review = await Review.findOneAndDelete(query);
  if (!review) throw new ApiError("review:not_found", 404, { id });
};
