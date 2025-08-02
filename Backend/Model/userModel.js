const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const addressSchema = new mongoose.Schema({
  addressLine1: { type: String, required: true },
  addressLine2: { type: String },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String, required: true },
  country: { type: String, required: true },
  phone: { type: Number, required: true },
});
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/\S+@\S+\.\S+/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["user", "seller", "admin"],
      default: "user",
    },
    status: {
       type: String,
       enum: ["approved", "pending", "rejected"],
       default: "approved" },
    isBanned: {
      type: Boolean,
       default: false },
       
    isSellerRequestPending: {
      type: Boolean,
      default: false,
    },
    // savedAddresses: [
    //   {
    //     addressLine1: { type: String, required: true },
    //     addressLine2: { type: String },
    //     city: { type: String, required: true },
    //     state: { type: String, required: true },
    //     postalCode: { type: String, required: true },
    //     country: { type: String, required: true },
    //     phone:{type:Number,required:true},
    //   },
    // ],
    savedAddresses: [addressSchema],
    sellerRequest: {
  fullName: { type: String },
  address: { type: String },
  phone: { type: Number },
  businessInfo: { type: String },
  itemsToSell: { type: String },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
},

    wishlist: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product"
        },
        addedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    
    cart: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product"
        },
        quantity: {
          type: Number,
          required: true,
          default: 1
        },
        size: {
          type: String,
          required: false,
        },
        addedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    
    resetPasswordToken: {
  type: String,
},
resetPasswordExpires: {
  type: Date,
},

  },
  {
    timestamps: true,
  }
);


userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  try {
    this.password = await bcrypt.hash(this.password, 10);
    next();
  } catch (err) {
    next(err);
  }
});


userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

const User = mongoose.model("User", userSchema);

module.exports = User;
