import Bull from "bull";
import dotenv from "dotenv";

dotenv.config();

// ✅ sleep helper
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

// ✅ env variables
const { REDIS_HOST, REDIS_PORT, REDIS_PASSWORD } = process.env;

// ✅ redis config
const redisOptions = {
  host: REDIS_HOST,
  port: Number(REDIS_PORT),
  password: REDIS_PASSWORD,
};

// ✅ create queue
const BurgerQueue = new Bull("Burger", { redis: redisOptions });

// ✅ process jobs
BurgerQueue.process(async (job) => {
  try {
    console.log("Grilling the patty");
    await job.progress(20);
    await sleep(2000);

    console.log("Toasting the bun");
    await job.progress(40);
    await sleep(2000);

    console.log("Adding toppings");
    await job.progress(60);
    await sleep(2000);

    console.log("Assembling burger");
    await job.progress(80);
    await sleep(2000);

    console.log("Burger ready 🍔");
    await job.progress(100);

    return {
      message: "Burger prepared successfully",
      data: job.data,
    };
  } catch (err) {
    throw err;
  }
});



// ✅ add job
BurgerQueue.add({
  bun: "sesame",
  cheese: "cheddar",
  toppings: ["lettuce", "tomato", "onion"],
});