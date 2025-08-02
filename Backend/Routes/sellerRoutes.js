const express=require("express");
const {protect,isApprovedSeller}=require('../middlewares/authMiddleware');
const {createProduct,updateProduct,deleteProduct,createCategory}=require('../Controller/productController');
const{getSellerProducts,getSellerProfile, updateSellerProfile}=require("../Controller/sellerController");
const{getSellerOrder,updateOrderStatus}=require("../Controller/orderController");
const router=express.Router();

router.post('/createProduct',protect,isApprovedSeller,createProduct);
router.put('/updateProduct/:id',protect,isApprovedSeller,updateProduct);
router.delete('/deleteProduct/:id',protect,isApprovedSeller,deleteProduct);
router.post("/createCategory", protect, isApprovedSeller, createCategory);
router.get("/getSellerProducts", protect, isApprovedSeller, getSellerProducts);

router.get('/seller-orders', protect, isApprovedSeller, getSellerOrder);
router.get('/viewProfile/:id', protect, isApprovedSeller, getSellerProfile);
router.put('/updateProfile/:id', protect, isApprovedSeller, updateSellerProfile);
router.put('/order/:orderId/status', protect, isApprovedSeller, updateOrderStatus);
router.get('/products/:id', protect, isApprovedSeller, getSellerProducts);
router.put('/order/:orderId/status', protect, isApprovedSeller, updateOrderStatus);
module.exports=router;