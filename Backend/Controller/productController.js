const Product=require("../Model/productModel");
const mongoose=require("mongoose");
const Category = require("../Model/Category"); 

const createProduct = async (req, res) => {
  const { name, image, brand, quantity, category, description, price, colors, sizes } = req.body;

  try {
    
    let existingCategory = await Category.findOne({ name: new RegExp(`^${category}$`, 'i') });

    if (!existingCategory) {
      existingCategory = await Category.create({ name: category });
    }

    
    let countInStock = quantity;
    if (colors && Array.isArray(colors) && colors.length > 0) {
      countInStock = colors.reduce((sum, color) => sum + Number(color.quantity || 0), 0);
    }

   
    const product = new Product({
      user: req.user._id,
      seller: req.user._id,
      name,
      image,
      brand,
      quantity,
      category: existingCategory._id,
      description,
      price,
      countInStock,
      colors,   
      sizes     
    });

    const saved = await product.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json({ message: "Failed to add product", error: err.message });
  }
};

const createCategory= async (req, res) => {
  const { name } = req.body;
  try {
    const existing = await Category.findOne({ name: name.trim() });
    if (existing) return res.json(existing);

    const category = new Category({ name: name.trim() });
    await category.save();
    res.status(201).json(category);
  } catch (error) {
    res.status(500).json({ message: "Error creating category" });
  }
};

const getAllCategory= async (req, res) => {
  try {
    const categories = await Category.find();
    // .populate("category", "_id name");
    res.json(categories);
    console.log("hh",categories);
    
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};
// const Product = require('../models/productModel');

const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name")  
      .populate("seller", "name email _id"); 

    res.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Server Error" });
  }
};



const getProductById=async(req,res)=>{
  try{
    const {id}=req.params;

    const product=await Product.findById(id)
    .populate('seller','username email')
    .populate('category','name');

    if(!product){
      return res.status(404).json({message:'Product not found'});
    }

    res.json(product);
  }catch(err){
    console.error('Error fetching product by id:',err.message);
    res.status(500).json({message:'Failed to fetch product',error:err.message})
    
  }
} ;

const updateProduct = async (req, res) => {
  const { name, image, brand, quantity, category, description, price, sizes, colors } = req.body;
console.log("REQ BODY:", req.body);

  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    let updatedCategory = product.category;
if (category && typeof category === "string") {
  const isValidObjectId = mongoose.Types.ObjectId.isValid(category);
  if (isValidObjectId) {
    updatedCategory = category;
  } else {
    let existingCategory = await Category.findOne({ name: new RegExp(`^${category}$`, 'i') });
    if (!existingCategory) {
      existingCategory = await Category.create({ name: category });
    }
    updatedCategory = existingCategory._id;
  }
}


    // ✅ Safely update all fields
    product.name = name ?? product.name;
    product.image = image ?? product.image;
    product.brand = brand ?? product.brand;
    product.quantity = typeof quantity === 'number' ? quantity : product.quantity;
    product.countInStock = typeof quantity === 'number' ? quantity : product.countInStock;
    product.category = updatedCategory;
    product.description = description ?? product.description;
    product.price = typeof price === 'number' ? price : product.price;

    
    if (typeof sizes === 'string') {
      product.sizes = sizes.split(',').map(s => s.trim()).filter(s => s);
    } else if (Array.isArray(sizes)) {
      product.sizes = sizes;
    }

 
    if (Array.isArray(colors)) {
      product.colors = colors.filter(c => c.name && typeof c.quantity === 'number');
    }

    const updated = await product.save();
    res.json(updated);
  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ message: "Failed to update product", error: err.message });
  }
};



const deleteProduct = async (req, res) => {
    try {
      const product = await Product.findById(req.params.id);
  
      if (!product) return res.status(404).json({ message: "Product not found" });
  
      await product.deleteOne();
      res.json({ message: "Product deleted successfully" });
    } catch (err) {
      res.status(500).json({ message: "Failed to delete product", error: err.message });
    }
  };
  
// ✅ Get products by Category
const getProductsByCategory = async (req, res) => {
  try {
    const { categoryId } = req.params;

    // Find products that belong to this category
    const products = await Product.find({ category: categoryId }).populate("category", "name _id");

    res.json(products);
  } catch (err) {
    console.error("Error fetching products by category:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// Get products by brand
const getProductsByBrand = async (req, res) => {
  try {
    const { brandName } = req.params;

    if (!brandName) {
      return res.status(400).json({ error: "Brand name is required" });
    }

    // Find all products that match the brand
    const products = await Product.find({ brand: brandName });

    res.json(products);
  } catch (err) {
    console.error("Error fetching products by brand:", err);
    res.status(500).json({ error: "Server error" });
  }
};
module.exports={createProduct,updateProduct,deleteProduct,getAllProducts,getProductById,getAllCategory,createCategory,getProductsByCategory,getProductsByBrand};