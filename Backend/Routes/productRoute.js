const express = require("express");
const router = express.Router(); // ✅ This line was missing
const { getAllProducts,getProductById,getAllCategory } = require("../Controller/productController");

router.get("/getallprd", getAllProducts);
router.get("/getProductById/:id", getProductById);
router.get("/getAllCategory", getAllCategory);



module.exports = router;
