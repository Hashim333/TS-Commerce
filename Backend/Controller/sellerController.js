const User = require("../Model/userModel");
const jwt = require("jsonwebtoken");
const Product=require("../Model/productModel");
//get Seller profile
const getSellerProfile=async(req,res)=>{
    try{
        const seller=await User.findById(req.user._id).select('-password');
        res.json(seller);

    }catch(err){
        res.status(500).json({message:'failed to load seller profile'});

    }
};

//update seller profile
const updateSellerProfile=async(req,res)=>{
    try{
        const seller =await User.findById(req.user._id);
        if(seller){
            seller.username=req.body.username||seller.username;
            seller.email=req.body.email||seller.email;

           
      if (req.body.password) {
        seller.password = req.body.password; 
      }
      const updatedSeller = await seller.save();
      res.json({
        _id: updatedSeller._id,
        username: updatedSeller.username,
        email: updatedSeller.email,
        role: updatedSeller.role,
        status: updatedSeller.status,
      });
        }else {
            res.status(404).json({ message: 'Seller not found' });
          }
    }catch (err) {
        res.status(500).json({ message: 'Update failed' });
      }
};

const getSellerProducts = async (req, res) => {
    try {
      const sellerId = req.user._id;
  
      const products = await Product.find({ seller: sellerId })
        .populate("seller", "name email")
        .populate("category", "name");
  
      res.json(products);
    } catch (err) {
      res.status(500).json({ message: "Failed to fetch seller products" });
    }
  };
  

  module.exports={getSellerProducts,getSellerProfile, updateSellerProfile };