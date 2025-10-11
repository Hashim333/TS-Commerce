const User= require("../Model/userModel");
const Product =require("../Model/productModel");
const Order = require("../Model/orderModel");
const approveSeller = async (req, res) => {
  const seller = await User.findById(req.params.id);

  if (!seller) {
    return res.status(404).json({ message: "User not found" });
  }

  if (!seller.isSellerRequestPending) {
    return res.status(400).json({ message: "No pending seller request" });
  }

 
  seller.role = "seller"; 
  seller.status = "approved";
  seller.isSellerRequestPending = false;

  await seller.save();

  res.json({ message: "Seller request approved" });
};

const rejectSeller=async (req,res)=>{
    const seller=await User.findById(req.params.id);
    if(!seller||seller.role !=="seller"){
        return res.status(404).json({message:"seller not found"});

    }
    seller.status="rejected";
    seller.isSellerRequestPending=false;
    await seller.save();
    res.json({message:"seller rejected"});
};

const getAllUsers=async(req,res)=>{
    const users=await User.find()
    if(!users)return res.status(404).json({message:"User not found"});
    res.json(users);
};
const banUser=async(req,res)=>{
    const user=await User.findById(req.params.id);
    if(!user) return res.status(404).json({message:"User not found"});
    user.isBanned=true;
    await user.save();
    res.json({message:"User banned"});
};
const unBanUser=async(req,res)=>{
    const user=await User.findById(req.params.id);
    if(!user) return res.status(404).json({message:"User not found"});
    user.isBanned=false;
    await user.save();
    res.json({message:"User unBanned"});
};
    const products = async(req,res)=>{
        try{
            const productList=await Product.find({}).populate("user", "name email");
            res.json(productList);
        }catch(error){
res.status(500).json({message:"Server error",error:error.message});
        }
        
    };
  
 const getAdminProducts= async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    // Update fields
    Object.assign(product, req.body);

    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: "Update failed", error });
  }
};
const deleteProduct = async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: 'Product deleted' });
};
const getPendingSellerRequests = async (req, res) => {
  try {
    const pendingRequests = await User.find({
      isSellerRequestPending: true
    }).select('-password'); 

    res.json(pendingRequests);
  } catch (err) {
    console.error('Error fetching seller requests:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find();
    
    if (!orders || orders.length === 0) {
      return res.status(404).json({ message: "No orders found" });
    }

    res.status(200).json(orders);
  } catch (err) {
    console.error("Error fetching orders:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.orderStatus = "Cancelled";
    order.isDelivered = false; 
    await order.save();

    res.json({ message: "Order cancelled successfully", order });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};


module.exports={approveSeller,rejectSeller,banUser,products,getAllUsers,unBanUser,getAdminProducts,deleteProduct,getPendingSellerRequests,getAllOrders,cancelOrder};