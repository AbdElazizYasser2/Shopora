import mongoose, { Schema } from "mongoose";
import slugify from "slugify";
import { IBrand, IBrandModel } from "./brand.interface.ts";

const brandSchema = new Schema<IBrand, IBrandModel>(
  {
    name: {
      type: String,
      unique: true,
      trim: true,
      required: [true, "Brand name is required"],
    },

    slug: { type: String, unique: true, lowercase: true },

    logo: { url: String, publicId: String },

    website: { type: String, default: null },

    description: { type: String },

    is_active: { type: Boolean, default: true },

    is_deleted: { type: Boolean, default: false, select: false },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

brandSchema.pre("save", function () {
  if (this.isModified("name") || !this.slug) {
    this.slug = slugify(this.name, {
      lower: true,
      trim: true,
      remove: /[*+~.()'"!:@\/?#]/g,
    });
  }
});

brandSchema.pre(
  /^(find|count)/,
  function (this: mongoose.Query<unknown, IBrand>) {
    this.where({ is_deleted: { $ne: true } });
  },
);

export default mongoose.model<IBrand, IBrandModel>("Brand", brandSchema);
