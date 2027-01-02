import { Router } from "express";
import admin from "./admin.js";
import parts from "./parts.js";
import bookings from "./bookings.js";
import queue from "./queue.js";
import orders from "./orders.js";
import chinaRequests from "./chinaRequests.js";
import seller from "./seller.js";
import sellersAdmin from "./sellersAdmin.js";
import orderConfirm from "./orderConfirm.js";
import me from "./me.js";
import staff from "./staff.js";

const r = Router();
r.use(admin, parts, bookings, queue, orders, chinaRequests, seller, sellersAdmin, orderConfirm, me, staff);

export default r;
