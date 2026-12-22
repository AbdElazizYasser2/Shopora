import Product from "../modules/products/product.model.ts";
import Review from "../modules/reviews/review.model.ts";
import User from "../modules/users/user.model.ts";

const seedReviews = async (): Promise<void> => {
  try {
    await Review.deleteMany();

    const first = await User.findOne({ email: "abdelaziz@test.com" }).orFail();
    const second = await User.findOne({ email: "ahmed@test.com" }).orFail();
    const product = await Product.findOne({ sku: "APL-IPH15P" }).orFail();

    await Review.create({
      title: "Great product!",
      comment: "Excellent performance and camera",
      rating: 5,
      user: first._id,
      product: product._id,
    });
    await Review.create({
      title: "Good value",
      comment: "Very good phone, but a bit expensive",
      rating: 4,
      user: second._id,
      product: product._id,
    });

    console.log("Reviews seeded successfully");
  } catch (err) {
    console.error(`Error seeding reviews: ${err}`);
    throw err;
  }
};

export default seedReviews;
