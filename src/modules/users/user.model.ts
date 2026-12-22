import bcrypt from "bcryptjs";
import mongoose, { Schema } from "mongoose";
import { USER_ROLES, USER_STATUS } from "../../constants/auth.ts";
import { GENDER_TYPES } from "../../constants/user.ts";
import { IUser, IUserModel } from "./user.interface.ts";

const userSchema = new Schema<IUser, IUserModel>(
  {
    first_name: {
      type: String,
      trim: true,
      required: [true, "First Name is required"],
    },

    last_name: {
      type: String,
      trim: true,
      required: [true, "Last Name is required"],
    },

    email: {
      type: String,
      trim: true,
      unique: true,
      lowercase: true,
      required: [true, "Email is required"],
    },

    email_verified_at: { type: Date, default: null },

    password: {
      type: String,
      minlength: [8, "Too short password"],
      required: [true, "Password is required"],
      select: false,
    },

    passwordChangedAt: Date,
    passwordResetCode: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    passwordResetAttempts: { type: Number, default: 0, select: false },

    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.CUSTOMER,
    },

    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.ACTIVE,
    },

    gender: { type: String, enum: Object.values(GENDER_TYPES), default: null },

    phone: { type: String, sparse: true, index: true },

    avatar: { url: String, publicId: String },

    birth_date: Date,
    last_login_at: Date,

    is_deleted: { type: Boolean, default: false, select: false },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Record<string, any>) => {
        delete ret.password;
        delete ret.passwordResetCode;
        delete ret.passwordResetExpires;
        delete ret.passwordResetAttempts;
        return ret;
      },
    },
    toObject: { virtuals: true },
  },
);

userSchema.index({ role: 1 });

userSchema.virtual("myAddress", {
  ref: "Address",
  foreignField: "user",
  localField: "_id",
});

userSchema.virtual("wishlist", {
  ref: "Wishlist",
  foreignField: "user",
  localField: "_id",
  justOne: true,
});

userSchema.virtual("payments", {
  ref: "Transaction",
  foreignField: "user",
  localField: "_id",
});

userSchema.methods.comparePassword = function (candidatePassword: string) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.pre(
  /^(find|count)/,
  function (this: mongoose.Query<unknown, IUser>) {
    this.where({ is_deleted: { $ne: true } });
  },
);

export default mongoose.model<IUser, IUserModel>("User", userSchema);
