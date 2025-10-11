const express = require("express");
const {
  registerUser,
  loginUser,
  toggleWishlist,
  getUserProfile,
  updateUserProfile,
  addToCart,
  removeFromCart,
  requestSeller,
  getWishlist,
  removeFromWishlist,
  getCart,
 updateCartItemQuantity,
 saveAddrress,
 authMiddleware,
  
} = require("../Controller/userController");

const { placeOrder, getMyOrders } = require("../Controller/orderController");

const { protect, resetPassword, } = require("../middlewares/authMiddleware");

const router = express.Router();


router.post('/register',registerUser);
router.post('/login',loginUser);
router.get("/getWishlist", protect, getWishlist);
router.get("/getCart", protect, getCart);
router.put("/wishlist/:productId", protect, toggleWishlist);
router.delete("/removeFromWishlist/:productId", protect, removeFromWishlist);
router.put("/cart/add/:productId", protect, addToCart);
router.delete("/cart/remove/:itemId", protect, removeFromCart);
router.get("/profile", protect, getUserProfile);
router.put("/profile/update", protect, updateUserProfile);
router.put("/saveAddress/profile/:id", protect, saveAddrress);


router.post("/orders/placeorder", protect, placeOrder);
router.post("/sellerRequest", protect, requestSeller);
router.get("/orders/myorders", protect, getMyOrders);
router.post('/reset-password/:token', resetPassword);
router.put("/updateCartItem/:itemId", protect, updateCartItemQuantity);

// router.get("/secure-data", protect, (req, res) => {
//   res.json({
//     success: true,
//     message: "You have access to secure data!",
//     user: req.user, // this comes from protect middleware
//   });
// });
router.get("/secure-data", protect, (req, res) => {
  res.json({ success: true, message: "You have access!", user: req.user });
});


module.exports = router;
