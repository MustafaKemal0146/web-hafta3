const mongoose = require("mongoose");
const slugify = require("slugify");

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 180,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    excerpt: {
      type: String,
      trim: true,
      maxlength: 240,
      default: "",
    },
    content: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
      default: "",
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    status: {
      type: String,
      enum: ["pending", "approved", "suspended"],
      default: "pending",
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    seoTitle: {
      type: String,
      trim: true,
      maxlength: 180,
      default: "",
    },
    seoDescription: {
      type: String,
      trim: true,
      maxlength: 320,
      default: "",
    },
    seoKeywords: {
      type: [String],
      default: [],
    },
    canonicalUrl: {
      type: String,
      trim: true,
      default: "",
    },
    ogImage: {
      type: String,
      trim: true,
      default: "",
    },
    noIndex: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

postSchema.pre("validate", function makeSlug() {
  if (this.title && (!this.slug || this.isModified("title"))) {
    this.slug = slugify(this.title, { lower: true, strict: true, locale: "tr" });
  }
  if (!this.excerpt && this.content) {
    const text = this.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    this.excerpt = text.slice(0, 220);
  }
});

postSchema.index({ title: "text", excerpt: "text", content: "text" });
postSchema.index({ status: 1, category: 1, createdAt: -1 });

module.exports = mongoose.model("Post", postSchema);
