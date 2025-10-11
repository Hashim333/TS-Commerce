const express = require("express");
const router = express.Router(); // ✅ This line was missing
const { getAllProducts,getProductById,getAllCategory,getProductsByCategory,getProductsByBrand} = require("../Controller/productController");

router.get("/getallprd", getAllProducts);
router.get("/getProductById/:id", getProductById);
router.get("/getAllCategory", getAllCategory);
router.get("/getRealtedProducts/:categoryId", getProductsByCategory);
router.get("/getProductsByBrand/:brandName", getProductsByBrand);





module.exports = router;
