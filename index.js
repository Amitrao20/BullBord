import Bull from "bull";
import dotenv from "dotenv";

dotenv.config();

const { REDIS_HOST, REDIS_PORT, REDIS_PASSWORD } = process.env;

 const redisOptions = {
  host: REDIS_HOST,
  port: REDIS_PORT,
  password: REDIS_PASSWORD,
};

//Define a queue

const BurgerQueue = new Bull("Burger", { redis: redisOptions });

//register a processor for the queue

BurgerQueue.process((payload, done) => {
  console.log("Preparing the burger");
  setTimeout(() => {
    console.log("Burger is ready!");
    done();
  }, 2000);
});

//Add a job to the queue

BurgerQueue.add({ 
    bun: "sesame",
    cheese: "cheddar",
    topings: ["lettuce", "tomato", "onion"],
});  