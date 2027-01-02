import { Part } from "../models/index.js";
import { toFits } from "../../../shared/fit.js";
import type { Part as PartDto } from "../../../shared/types.js";
import { dropImage } from "./partImages.js";

import { findCategory } from "../../../shared/categories.js";

type Body = Record<string, unknown>;

/** The fields a part form may set. */
export const partFields = (b: Body) => {
  const { name, category, partNo, fits, universal, price, stock, source, leadTimeWeeks, imageUrl } = b;
  return { name, category, partNo, fits, universal, price, stock, source, leadTimeWeeks, imageUrl };
};

/** What the API sends to browsers. Parts saved before `fits` existed (one make/model/years) become a one-car list. */
export function toPart(doc: { toObject(): Record<string, unknown> }): PartDto {
  const { make, model, years, hidden: _h, __v: _v, createdAt: _c, updatedAt: _u, ...rest } = doc.toObject() as Record<string, unknown> & {
    make?: string; model?: string; years?: number[]; hidden?: boolean; __v?: number; createdAt?: Date; updatedAt?: Date; fits?: PartDto["fits"];
  };
  return { ...rest, _id: String(rest._id), universal: !!rest.universal, category: findCategory(String(rest.category ?? "")) ?? "Other", fits: toFits({ fits: rest.fits as PartDto["fits"], make, model, years }) } as unknown as PartDto;
}

/** Builds the Mongo update for an edit: normal fields, a photo removal, and `addStock` as an increment. */
export function partUpdate(body: Body): Body {
  const { addStock, ...rest } = body;
  const update: Body = Object.fromEntries(Object.entries(partFields(rest)).filter(([, v]) => v !== undefined));
  if (update.imageUrl === "") { delete update.imageUrl; update.$unset = { imageUrl: 1 }; } // remove the photo
  // $inc adds to whatever is in the database right now, so an order placed a moment ago is not overwritten.
  if (typeof addStock === "number") update.$inc = { stock: addStock };
  return update;
}

/** Edits the part matching `filter` (so a seller can only ever reach their own parts). Returns null when none matches. */
export async function updatePart(filter: Body, body: Body) {
  const update = partUpdate(body);
  const old = "imageUrl" in update || update.$unset ? await Part.findOne(filter) : null;
  const p = await Part.findOneAndUpdate(filter, update, { new: true });
  if (p && old?.imageUrl && old.imageUrl !== p.imageUrl) void dropImage(old.imageUrl, String(p._id)); // photo replaced or removed
  return p;
}

export async function removePart(filter: Body) {
  const gone = await Part.findOneAndDelete(filter);
  if (gone?.imageUrl) void dropImage(gone.imageUrl, String(gone._id));
  return gone;
}
