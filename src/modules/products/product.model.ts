import mongoose, { Schema } from "mongoose";
import slugify from "slugify";
import { STOCK_STATUS } from "../../constants/product.ts";
import { IProduct, IProductModel } from "./product.interface.ts";

const imageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
  },
  { _id: false },
);

const productSchema = new Schema<IProduct, IProductModel>(
  {
    name: {
      type: String,
      trim: true,
      minlength: [3, "Product name is too short"],
      required: [true, "Product name is required"],
    },

    slug: { type: String, unique: true, lowercase: true },

    sku: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      uppercase: true,
    },

    description: {
      type: String,
      minlength: [20, "Description must be at least 20 characters"],
      required: [true, "Product description is required"],
    },

    price: {
      type: Number,
      min: [0, "Price cannot be negative"],
      max: [1000000, "Price is too high"],
      required: [true, "Product price is required"],
    },

    compare_price: { type: Number, default: null },

    cost: { type: Number, default: null, select: false },

    quantity: {
      type: Number,
      default: 0,
      min: [0, "Quantity cannot be negative"],
    },

    low_stock_threshold: { type: Number, default: 5 },

    track_inventory: { type: Boolean, default: true },

    stock_status: {
      type: String,
      enum: Object.values(STOCK_STATUS),
      default: STOCK_STATUS.IN_STOCK,
    },

    image: {
      type: imageSchema,
      required: [true, "Main product image is required"],
    },

    images: { type: [imageSchema], default: [] },

    is_active: { type: Boolean, default: true },

    is_featured: { type: Boolean, default: false },

    views_count: { type: Number, default: 0 },

    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
      set: (val: number) => Math.round(val * 10) / 10,
    },

    reviews_count: { type: Number, default: 0 },

    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Product must belong to a category"],
    },

    brand: { type: Schema.Types.ObjectId, ref: "Brand" },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

productSchema.pre("save", function () {
  if (this.isModified("name") || !this.slug) {
    this.slug = slugify(this.name, {
      lower: true,
      trim: true,
      remove: /[*+~.()'"!:@\/?#]/g,
    });
  }
});

productSchema.pre(/^find/, function (this: mongoose.Query<unknown, IProduct>) {
  this.populate({ path: "category", select: "name" });
});

productSchema.virtual("reviews", {
  ref: "Review",
  foreignField: "product",
  localField: "_id",
});

productSchema.virtual("discount_percentage").get(function () {
  if (this.compare_price && this.compare_price > this.price) {
    return Math.round(
      ((this.compare_price - this.price) / this.compare_price) * 100,
    );
  }
  return 0;
});

productSchema.index({ category: 1, is_active: 1 });
productSchema.index({ price: 1, rating: -1 });

export default mongoose.model<IProduct, IProductModel>(
  "Product",
  productSchema,
);
