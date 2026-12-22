import { Document, Query } from "mongoose";

export type QueryString = Record<string, unknown>;

export interface PaginationResult {
  totalDocs: number;
  totalPages: number;
  currentPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

class ApiFeatures<T extends Document> {
  public query: Query<T[], T>;
  public queryString: QueryString;
  public paginationResult!: PaginationResult;

  constructor(query: Query<T[], T>, queryString: QueryString) {
    this.query = query;
    this.queryString = queryString;
  }

  private getString(key: string): string | undefined {
    const value = this.queryString[key];
    return typeof value === "string" ? value : undefined;
  }

  filter(allowed: string[]): this {
    const filter: Record<string, unknown> = {};

    for (const field of allowed) {
      const value = this.queryString[field];

      if (typeof value === "string") {
        filter[field] = value;
      } else if (value && typeof value === "object") {
        const range: Record<string, string> = {};
        for (const op of ["gt", "gte", "lt", "lte"]) {
          const v = (value as Record<string, unknown>)[op];
          if (typeof v === "string") range[`$${op}`] = v;
        }
        if (Object.keys(range).length) filter[field] = range;
      }
    }

    this.query = this.query.find(filter);
    return this;
  }

  search(fields: string[]): this {
    const keyword = this.getString("keyword");
    if (keyword) {
      const safe = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      this.query = this.query.find({
        $or: fields.map((f) => ({ [f]: { $regex: safe, $options: "i" } })),
      });
    }
    return this;
  }

  sort(): this {
    const sortBy = this.getString("sort")?.split(",").join(" ");
    this.query = this.query.sort(sortBy || "-createdAt");
    return this;
  }

  limitFields(): this {
    const fields = this.getString("fields")
      ?.split(",")
      .filter((f) => {
        if (!f || f.startsWith("+") || f.startsWith("-")) return false;
        return this.query.model.schema.path(f)?.options.select !== false;
      });

    if (fields?.length) this.query = this.query.select(fields.join(" "));
    return this;
  }

  paginate(totalDocs: number): this {
    const page = Math.max(Math.floor(Number(this.queryString.page)) || 1, 1);
    const limit = Math.min(
      Math.max(Math.floor(Number(this.queryString.limit)) || 10, 1),
      100,
    );
    const totalPages = Math.ceil(totalDocs / limit);

    this.query = this.query.skip((page - 1) * limit).limit(limit);

    this.paginationResult = {
      totalDocs,
      totalPages,
      currentPage: page,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };

    return this;
  }
}

export default ApiFeatures;
