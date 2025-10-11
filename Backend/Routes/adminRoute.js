const express=require("express");
const {protect,isAdmin,isProductOwnerOrAdmin}=require('../middlewares/authMiddleware');
const{approveSeller,rejectSeller,banUser,unBanUser,getPendingSellerRequests,getAllOrders,cancelOrder,getAllUsers,getAdminProducts,products}=require('../Controller/adminController');
const{deleteProduct,updateProduct,getAllProducts}=require("../Controller/productController");

const router=express.Router();

router.put('/approve/:id',protect,isAdmin,approveSeller);
router.put("/reject/:id", protect, isAdmin, rejectSeller);
router.put('/ban/:id',protect,isAdmin,banUser);
router.put('/unban/:id',protect,isAdmin,unBanUser);
router.put('/getAllProduct/:id',protect,isAdmin,getAllProducts);
router.get('/getAllOrders',protect,isAdmin,getAllOrders);
router.put('/cancelOrder/:orderId',protect,isAdmin,cancelOrder);


router.delete('/deleteProduct/:id',protect,isAdmin,deleteProduct);

deleteProduct

router.put("/update/:id", protect, isProductOwnerOrAdmin,updateProduct);
router.delete("/delete/:id", protect, isProductOwnerOrAdmin,deleteProduct);
// router.get("/get", protect, isAdmin,products) ;
router.put('/updateProduct/:id',protect,isAdmin,updateProduct);
router.get('/sellerRequest',protect,isAdmin,getPendingSellerRequests);
router.get('/getAllUsers',protect,isAdmin,getAllUsers);


  
module.exports=router;