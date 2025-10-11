const jwt = require("jsonwebtoken");
const User = require("../Model/userModel");
const PRoduct=require("../Model/productModel");


const protect = async (req, res, next) => {
  let token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user || user.isBanned) {
      return res.status(403).json({ message: "Access denied" });
    }

    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Admins only" });
  }
  next();
};
const isSeller = (req, res, next) => {
  if (req.user.role !== "seller") {
    return res.status(403).json({ message: "Only sellers allowed" });
  }
  next();
};


const isApprovedSeller = (req, res, next) => {
  if (
    req.user.role !== "seller" ||
    req.user.status !== "approved"
  ) {
    return res.status(403).json({ message: "Seller not approved" });
  }
  next();
};
// Middleware to check if current user is owner or admin
const isProductOwnerOrAdmin = async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) return res.status(404).json({ message: "Product not found" });

  if (
    product.user.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({ message: "Not authorized" });
  }

  req.product = product;
  next();
};

const nodemailer = require('nodemailer'); 
const Product = require("../Model/productModel");
require('dotenv').config(); 

const sendEmail = async (to, subject, text) => {
  const transporter = nodemailer.createTransport({
    service: "Gmail",
    auth: {
      user: process.env.EMAIL,
      pass: process.env.EMAIL_PASSWORD, 
    },
  });

  await transporter.sendMail({
    from: `"Flipkart App" <${process.env.EMAIL}>`, 
    to,
    subject,
    text,
  });
};

const resetPassword=async(req,res)=>{
  const token=req.params.token;
  const user=await  User.findOne({
    resetPasswordToken:token,
    resetPasswordExpires:{$gt:Date.now()},
  });
  if(!user){
    return res.status(400).json({message:"Invalid or expired token"});
  }
  user.password=req.body.password;
  user.resetPasswordToken=undefined;
  user.resetPasswordExpires=undefined;
  await user.save();
  res.json({message:"password reset successfull"});
}
module.exports = { protect,isSeller, isAdmin, isApprovedSeller,isProductOwnerOrAdmin ,resetPassword ,sendEmail};
