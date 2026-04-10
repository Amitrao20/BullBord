import express from "express";
import { createBullBoard } from "@bull-board/api";
import { BullAdapter } from "@bull-board/api/bullAdapter";
import { ExpressAdapter } from "@bull-board/express";
import Bull from "bull";

const app = express();

// 🔥 SAME Redis config as your main app
const BurgerQueue = new Bull("Burger", {
  redis: {
    host: "127.0.0.1",
    port: 6379,
  },
});

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath("/");

createBullBoard({
  queues: [new BullAdapter(BurgerQueue)],
  serverAdapter,
});

app.use("/", serverAdapter.getRouter());

app.listen(3001, () => {
  console.log("📊 Bull Board running on http://localhost:3001");
});