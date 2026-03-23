import { Router, type IRouter } from "express";
import healthRouter from "./health";
import botsRouter from "./bots";
import authRouter from "./auth";
import userRouter from "./user";
import notificationsRouter from "./notifications";
import withdrawalsRouter from "./withdrawals";
import botRequestsRouter from "./bot-requests";
import botInstancesRouter from "./bot-instances";
import paymentRequestsRouter from "./payment-requests";
import deletionRequestsRouter from "./deletion-requests";
import transactionsRouter from "./transactions";
import adminRouter from "./admin";
import marketRouter from "./market";
import marketAdminRouter from "./market-admin";
import depositsRouter from "./deposits";

const router: IRouter = Router();

router.use(healthRouter);
router.use(botsRouter);
router.use("/auth", authRouter);
router.use("/user", userRouter);
router.use("/notifications", notificationsRouter);
router.use("/withdrawals", withdrawalsRouter);
router.use("/bot-requests", botRequestsRouter);
router.use("/bot-instances", botInstancesRouter);
router.use("/payment-requests", paymentRequestsRouter);
router.use("/deletion-requests", deletionRequestsRouter);
router.use("/transactions", transactionsRouter);
router.use("/admin", adminRouter);
router.use("/deposits", depositsRouter);
router.use(marketRouter);
router.use("/admin", marketAdminRouter);

export default router;
