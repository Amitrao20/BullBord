import Bull from "bull";
import dotenv from "dotenv";

dotenv.config();

// ✅ sleep helper
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

// ✅ env variables
const { REDIS_HOST, REDIS_PORT, REDIS_PASS } = process.env;

// ✅ Redis config (correct format for Bull v3)
const redisConfig = {
  host: REDIS_HOST,
  port: Number(REDIS_PORT),
  password: REDIS_PASS,
};

// ✅ create queue
const BurgerQueue = new Bull("Burger", {
  redis: redisConfig,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: "fixed",
      delay: 2000,
    },
  },
});

// =====================
// ✅ PROCESSOR
// =====================
BurgerQueue.process(async (job) => {
  console.log(`🔥 Job ${job.id} | Attempt ${job.attemptsMade + 1}`);

  console.log("Grilling the patty...");
  await job.progress(20);
  await sleep(1000);

  // simulate failure sometimes
  if (Math.random() < 0.3) {
    console.log("❌ Patty burned!");
    throw new Error("Patty burned!");
  }

  console.log("Toasting the bun...");
  await job.progress(40);
  await sleep(1000);

  console.log("Adding toppings...");
  await job.progress(60);
  await sleep(1000);

  console.log("Assembling burger...");
  await job.progress(80);
  await sleep(1000);

  console.log("Burger ready 🍔");
  await job.progress(100);

  return {
    success: true,
    message: "Burger prepared successfully",
    data: job.data,
  };
});

// =====================
// ✅ EVENTS
// =====================
BurgerQueue.on("completed", (job) => {
  console.log(`✅ Job ${job.id} completed`);
});

BurgerQueue.on("failed", (job, err) => {
  console.log(`❌ Job ${job.id} failed: ${err.message}`);
});

// =====================
// ✅ ADD JOBS
// =====================
const jobs = [];

for (let i = 0; i < 10; i++) {
  const job = await BurgerQueue.add(
    {
      bun: "sesame",
      cheese: "cheddar",
      toppings: ["lettuce", "tomato", "onion"],
    },
    {
      attempts: 3,
      jobId: `Burger-${i + 1}`,
    }
  );

  jobs.push(job);
}