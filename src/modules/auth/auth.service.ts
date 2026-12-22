import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt, { SignOptions } from "jsonwebtoken";
import { USER_STATUS } from "../../constants/auth.ts";
import { queueEmail } from "../../queues/email.queue.ts";
import ApiError from "../../utils/ApiError.ts";
import { IUser } from "../users/user.interface.ts";
import User from "../users/user.model.ts";

type Translate = (key: string, params?: Record<string, unknown>) => string;

const MAX_ATTEMPTS = 5;
const hash = (value: string) =>
  crypto.createHash("sha256").update(value).digest("hex");

const authResponse = (user: IUser) => ({
  token: jwt.sign(
    { id: user._id.toString() },
    process.env.JWT_SECRET as string,
    {
      expiresIn: (process.env.JWT_EXPIRES_IN ||
        "7d") as SignOptions["expiresIn"],
    },
  ),
  user: {
    _id: user._id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    role: user.role as string,
    status: user.status as string,
  },
});

const assertActive = (user: IUser) => {
  if (user.status !== USER_STATUS.ACTIVE)
    throw new ApiError("auth:account_not_active", 403);
};

export const register = async (data: Record<string, string>) => {
  const { first_name, last_name, email, password, phone } = data;
  if (await User.findOne({ email }))
    throw new ApiError("auth:email_in_use", 400);

  const user = await User.create({
    first_name,
    last_name,
    email,
    password,
    phone,
  });
  return authResponse(user);
};

export const login = async (email: string, password: string) => {
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError("auth:invalid_credentials", 401);
  }
  assertActive(user);
  return authResponse(user);
};

export const forgotPassword = async (email: string, t: Translate) => {
  const user = await User.findOne({ email });
  if (!user) return;

  const code = crypto.randomInt(100000, 1000000).toString();
  user.passwordResetCode = hash(code);
  user.passwordResetExpires = new Date(Date.now() + 10 * 60 * 1000);
  user.passwordResetAttempts = 0;
  await user.save();

  try {
    await queueEmail({
      email: user.email,
      subject: t("auth:reset_email_subject"),
      message: t("auth:reset_email_message", { code }),
    });
  } catch (error) {
    console.error("Failed to queue reset email:", error);
  }
};

const findByResetCode = async (email: string, code: string) => {
  const user = await User.findOneAndUpdate(
    {
      email,
      passwordResetExpires: { $gt: new Date() },
      passwordResetAttempts: { $lt: MAX_ATTEMPTS },
    },
    { $inc: { passwordResetAttempts: 1 } },
    { new: true },
  ).select("+password +passwordResetCode");

  if (!user || user.passwordResetCode !== hash(code)) {
    throw new ApiError("auth:reset_code_invalid", 400);
  }
  return user;
};

export const verifyResetCode = async (email: string, code: string) => {
  await findByResetCode(email, code);
};

export const resetPassword = async (
  email: string,
  code: string,
  newPassword: string,
) => {
  const user = await findByResetCode(email, code);
  assertActive(user);

  if (await bcrypt.compare(newPassword, user.password)) {
    throw new ApiError("auth:password_same", 400);
  }

  user.password = newPassword;
  user.passwordResetCode = undefined;
  user.passwordResetExpires = undefined;
  user.passwordChangedAt = new Date();
  await user.save();

  return authResponse(user);
};

export const changePassword = async (
  userId: string,
  currentPassword: string,
  newPassword: string,
) => {
  const user = await User.findById(userId).select("+password");
  if (!user) throw new ApiError("errors:not_found", 404);

  if (!(await bcrypt.compare(currentPassword, user.password))) {
    throw new ApiError("auth:current_password_incorrect", 400);
  }
  if (currentPassword === newPassword)
    throw new ApiError("auth:password_same", 400);

  user.password = newPassword;
  user.passwordChangedAt = new Date();
  await user.save();

  return authResponse(user);
};
