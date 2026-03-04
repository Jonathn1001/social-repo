const app = require("./src/app");
const pool = require("./src/pool");

pool
  .connect({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
  })
  .then(() => {
    console.log("Connected to the database!");
  })
  .catch((err) => {
    console.error("Error connecting to the database:", err);
  });

const server = app().listen(process.env.APP_PORT || 3000, () => {
  console.log(`Server is running on port ${server.address().port}`);
});
