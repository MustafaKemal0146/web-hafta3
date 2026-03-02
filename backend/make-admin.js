const dotenv = require("dotenv");
const mongoose = require("mongoose");
const User = require("./models/User");

dotenv.config();

async function run() {
  const email = process.argv[2];
  if (!email) {
    console.error("Kullanim: node make-admin.js <email>");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/blogdb");
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    console.error("Kullanici bulunamadi");
    process.exit(1);
  }

  user.role = "admin";
  await user.save();
  console.log(`${user.email} artik admin`);
  process.exit(0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
