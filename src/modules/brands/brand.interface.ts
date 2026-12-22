import { Document, Model } from "mongoose";

export interface IBrand extends Document {
  name: string;
  slug: string;
  logo?: { url?: string; publicId?: string };
  website: string | null;
  description?: string;
  is_active: boolean;
  is_deleted: boolean;
}

export interface IBrandModel extends Model<IBrand> {}
