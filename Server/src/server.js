require("dotenv").config();
const connectDb = require("./config/db");
const app = require("./app");

const port = process.env.PORT || 5000;

connectDb().then(() => {
  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
});
