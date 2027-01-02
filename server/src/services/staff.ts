import { firebaseAuth } from "../firebase.js";
import { nextStaffNumber, Staff } from "../models/index.js";
import { formatStaffId, staffEmail, type StaffAccountRole } from "../../../shared/staff.js";

export interface NewStaff { fullName: string; phone: string; role?: StaffAccountRole; roles?: StaffAccountRole[]; password: string }

/** Creates the Firebase account, its role and the database record. The person must change the password at first sign-in. */
export async function createStaff({ fullName, phone, role: one, roles: many, password }: NewStaff) {
  const roles = [...new Set(many?.length ? many : [one!])];
  const role = roles[0]!;
  const auth = firebaseAuth();
  for (let attempt = 0; attempt < 20; attempt++) {
    const staffId = formatStaffId(await nextStaffNumber());
    let uid: string;
    try {
      uid = (await auth.createUser({ email: staffEmail(staffId), password, displayName: fullName })).uid;
    } catch (e) {
      if ((e as { code?: string }).code === "auth/email-already-exists") continue; // number already taken: use the next one
      throw e;
    }
    try {
      await auth.setCustomUserClaims(uid, { role, roles, staffId, mustChange: true });
      return await Staff.create({ uid, staffId, fullName, phone, role, roles });
    } catch (e) {
      await auth.deleteUser(uid); // do not leave a half-made account behind
      throw e;
    }
  }
  throw new Error("Could not find a free Staff ID");
}
