const dotenv = require("dotenv");
const mongoose = require("mongoose");
const Post = require("./models/Post");

dotenv.config();

async function run() {
  await mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/blogdb");
  const posts = await Post.find();

  let updated = 0;
  for (const post of posts) {
    if (!post.slug || post.slug.trim() === "") {
      post.slug = undefined;
      await post.save();
      updated += 1;
    }
  }

  console.log(`Slug migrasyonu tamamlandi. Guncellenen kayit: ${updated}`);
  process.exit(0);
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
