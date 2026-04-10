import Bull from "bull";
import dotenv from "dotenv";

dotenv.config();

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

const { REDIS_HOST, REDIS_PORT, REDIS_PASS } = process.env;

// ✅ Queue config
const BurgerQueue = new Bull("Burger", {
  redis: {
    host: REDIS_HOST,
    port: Number(REDIS_PORT),
    password: REDIS_PASS,
  },
});

// ✅ Processor
BurgerQueue.process(async (job) => {
  console.log(`🔥 Job ${job.id} | Attempt ${job.attemptsMade + 1}`);

  console.log("Grilling patty...");
  await job.progress(20);
  await sleep(1000);

  // ✅ Force failure for first 2 attempts
  if (job.attemptsMade < 2) {
    console.log("❌ Patty burned!");
    throw new Error("Patty burned!");
  }

  console.log("Cooking...");
  await job.progress(60);
  await sleep(1000);

  console.log("Finalizing...");
  await job.progress(100);

  return { success: true };
});

// ✅ Events
BurgerQueue.on("completed", (job) => {
  console.log(`✅ Job ${job.id} completed`);
});

BurgerQueue.on("failed", (job, err) => {
  console.log(`❌ Job ${job.id} failed (Attempt ${job.attemptsMade})`);
});

// ✅ Add jobs
for (let i = 0; i < 5; i++) {
  BurgerQueue.add(
    {
      bun: "sesame",
      cheese: "cheddar",
    },
    {
      attempts: 3,
      backoff: 2000,
      removeOnComplete: false, // 🔥 IMPORTANT
      removeOnFail: false,     // 🔥 IMPORTANT
    }
  );
}