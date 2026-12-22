import mongoose, { Schema } from "mongoose";
import slugify from "slugify";
import { ICategory, ICategoryModel } from "./category.interface.ts";

const categorySchema = new Schema<ICategory, ICategoryModel>(
  {
    parent: { type: Schema.Types.ObjectId, ref: "Category", default: null },

    name: {
      type: String,
      unique: true,
      trim: true,
      minlength: [3, "Category name is too short"],
      maxlength: [100, "Category name is too long"],
      required: [true, "Category name is required"],
    },

    slug: { type: String, unique: true, lowercase: true },

    description: { type: String },

    image: { url: String, publicId: String },

    order: { type: Number, default: 0 },

    is_active: { type: Boolean, default: true },

    is_featured: { type: Boolean, default: false },

    is_deleted: { type: Boolean, default: false, select: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

categorySchema.index({ order: 1, is_active: 1 });
categorySchema.index({ parent: 1 });

categorySchema.virtual("subCategories", {
  ref: "Category",
  foreignField: "parent",
  localField: "_id",
});

categorySchema.pre("save", function () {
  if (this.isModified("name") || !this.slug) {
    this.slug = slugify(this.name, {
      lower: true,
      trim: true,
      remove: /[*+~.()'"!:@\/?#]/g,
    });
  }
});

categorySchema.pre(
  /^(find|count)/,
  function (this: mongoose.Query<unknown, ICategory>) {
    this.where({ is_deleted: { $ne: true } });
  },
);

export default mongoose.model<ICategory, ICategoryModel>(
  "Category",
  categorySchema,
);
