const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      minlength: 6,
      select: false,
    },
    provider: {
      type: String,
      enum: ['email', 'google'],
      default: 'email',
    },
    googleId: {
      type: String,
      default: null,
    },
    avatar: {
      type: String,
      default: null,
    },
    websitesGenerated: {
      type: Number,
      default: 0,
    },
    icpProfiles: [
      {
        industry:     String,
        companySize:  String,
        geography:    String,
        fundingStage: String,
        hiringIntent: String,
        aiRelevance:  String,
        techStack:    String,
        painPoints:   String,
        createdAt:    { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Password hash kara save honyaआधी
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Password compare kara login madhe
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Safe user object return kara (password shodhun)
userSchema.methods.toSafeObject = function () {
  return {
    id:                 this._id,
    name:               this.name,
    email:              this.email,
    provider:           this.provider,
    avatar:             this.avatar,
    websitesGenerated:  this.websitesGenerated,
    createdAt:          this.createdAt,
  };
};

module.exports = mongoose.model('User', userSchema);