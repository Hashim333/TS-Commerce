const User = require("../Model/userModel");
const jwt = require("jsonwebtoken");
const Product=require("../Model/productModel");
const Order = require("../Model/orderModel");
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};
const authMiddleware = (req, res, next) => {
  const token = req.header("Authorization")?.split(" ")[1]; // "Bearer <token>"
  if (!token) return res.status(401).json({ message: "No token, access denied" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // contains userId (and role if you include it)
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    

    if (!username || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const user = await User.create({ username, email, password });
    res.status(201).json({ token: generateToken(user._id), user });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "User registration failed" });
  }
};


const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  if (user.isBanned) return res.status(403).json({ message: "You are banned" });

  res.json({ token: generateToken(user._id), user });
};

const requestSeller = async (req, res) => {
  try {
    const userId = req.user._id;
    const { fullName, address, phone, businessInfo, itemsToSell } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    // ⛔ Prevent duplicate requests
    if (user.isSellerRequestPending || user.role === 'seller') {
      return res.status(400).json({ message: "You already submitted a request or are a seller" });
    }

    user.isSellerRequestPending = true;
    user.sellerRequest = {
      fullName,
      address,
      phone,
      businessInfo,
      itemsToSell,
      status: 'pending',
    };

    await user.save();
    res.status(200).json({ message: "✅ Seller request submitted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

const getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await User.findById(userId)
      .populate({
        path: "wishlist.product", 
        model: "Product",
        populate: {
          path: "category",
          model: "Category"
        }
      });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ wishlist: user.wishlist });
  } catch (err) {
    console.error("Error fetching wishlist:", err);
    res.status(500).json({ message: "Server error" });
  }
};

const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('cart.product');
    if (!user) return res.status(404).json({ message: "User not found" });

    res.json({ cart: user.cart }); 
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};




const toggleWishlist = async (req, res) => {
  const productId = req.params.productId;
  const user = await User.findById(req.user._id);

  const index = user.wishlist.findIndex(
    (item) => item?.product?.toString() === productId.toString()
  );

  if (index > -1) {
    user.wishlist.splice(index, 1); // remove
  } else {
    user.wishlist.push({ product: productId }); // add
  }

  await user.save();
  res.json({ wishlist: user.wishlist });
};


const addToCart = async (req, res) => {
    const { productId, size, quantity } = req.body;
    const user = await User.findById(req.user._id);
    const product=await Product.findById(productId);

    if(!product){
      return res.status(404).json({message:"Product ot found"});
    }
    const requestedQty=quantity||1;
    if(product.countInStock < requestedQty){
      return res.status(400).json({message:"Not enough stock available"});

    }
    const exists = user.cart.find(
      (item) => item.product.toString() === productId && item.size === size
    );
  
    if (exists) {
      return res.status(400).json({ message: "Product already in cart" });
    }
  
    user.cart.push({ product: productId, size, quantity: quantity || 1 });
    await user.save();
    res.json({ cart: user.cart });
  };
 const removeFromCart = async (req, res) => {
  
  const { itemId } = req.params;

  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    
    user.cart = user.cart.filter(
      (item) => item._id.toString() !== itemId
    );

    await user.save();
    res.json({ cart: user.cart, message: "Item removed from cart successfully" });

  } catch (error) {
    console.error("Error removing item from cart:", error);
    res.status(500).json({ message: "Server error while removing item from cart" });
  }
};
  const updateCartItem = async (req, res) => {
    const { productId, size, quantity } = req.body;
    const user = await User.findById(req.user._id);
  
    const item = user.cart.find(
      (item) => item.product.toString() === productId && item.size === size
    );
  
    if (!item) return res.status(404).json({ message: "Item not found" });
  
    item.quantity = quantity;
    await user.save();
  
    res.json({ message: "Cart updated", cart: user.cart });
  };
  
  
// const getUserProfile =async(req,res)=>{
//     const user=await User.findById(req.user._id);
//     if(user){
//         res.json({
//             _id: user._id,
//             name: user.name,
//             email: user.email,
//             role: user.role,
//             wishlist: user.wishlist,
//             cart: user.cart,
//             savedAddresses: user.savedAddresses,
//         });
//     }else{
//         res.status(404).json({message:"User not found"});

//     }
// };
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password'); 

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.json(user);

    } catch (error) {
        console.error("Error fetching user profile:", error);
        res.status(500).json({ message: "Server error" });
    }
};

// const updateUserProfile=async(req,res)=>{
//     const user=await User.findById(req.user._id);
//     if(user){
//         user.username=req.body.username||user.username;
//         user.email=req.body.email||user.email;
//         if(req.body.password){
//             user.password=req.body.password;

//         }
//         const updatedUser=await user.save();
//         res.json({message:"Profile updated",user:updatedUser})
//     }else{
//         res.status(404).json({message:"Message not found"});
//     }
// }
const updateUserProfile= async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Update name + email if provided
    if (name) user.username = name; 
    if (email) user.email = email;

    // If phone is provided, update/add in savedAddresses
    if (phone) {
      if (user.savedAddresses.length > 0) {
        // Update first saved address phone
        user.savedAddresses[0].phone = phone;
      } else {
        // Create a new saved address with only phone
        user.savedAddresses.push({
          addressLine1: "Update address", // placeholder
          city: "Update city",
          state: "Update state",
          postalCode: "000000",
          country: "Update country",
          phone,
        });
      }
    }

    await user.save();
    res.json(user);
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const productIdToRemove = req.params.productId;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

   
    const originalLength = user.wishlist.length;
    user.wishlist = user.wishlist.filter(
      (item) => item.product.toString() !== productIdToRemove
    );

  
    if (user.wishlist.length === originalLength) {
      return res.status(404).json({ message: 'Product not in wishlist' });
    }

    await user.save();

    return res.status(200).json({ message: 'Removed from wishlist', wishlist: user.wishlist });
  } catch (err) {
    console.error('Error removing from wishlist:', err);
    res.status(500).json({ message: 'Server error' });
  }
};


const updateCartItemQuantity = async (req, res) => {
  const { itemId } = req.params;
  const { quantity } = req.body; 

  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const itemIndex = user.cart.findIndex(
      (item) => item._id.toString() === itemId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ message: "Cart item not found" });
    }
    const productId = user.cart[itemIndex].product;
    const product = await Product.findById(productId);

    if (!product) {
        return res.status(404).json({ message: "Associated product not found." });
    }

    if (quantity > product.quantity) { 
        return res.status(400).json({ message: `Cannot add more than ${product.quantity} items to cart. Limited stock.` });
    }
    if (quantity < 1) {
  return res.status(400).json({ message: "Quantity must be at least 1." });
}

    user.cart[itemIndex].quantity = quantity;

    await user.save();
    res.json({ cart: user.cart, message: "Cart item quantity updated successfully" });

  } catch (error) {
    console.error("Error updating cart item quantity:", error);
    res.status(500).json({ message: "Server error while updating cart item quantity" });
  }
};

// const saveAddrress = async (req, res) => {
//   try {
//     const { addresses } = req.body;
//     const user = await User.findByIdAndUpdate(
//       req.params.id,
//       { savedAddresses: addresses },
//       { new: true }
//     );
//     if (!user) return res.status(404).json({ message: "User not found" });

//     res.json({ message: "Addresses updated", addresses: user.savedAddresses });
//   } catch (err) {
//     res.status(500).json({ message: "Server error" });
//   }
// };

const saveAddrress = async (req, res) => { 
  try {
    const { newAddress } = req.body; 
    const userId = req.params.id; 

    if (!newAddress) {
      return res.status(400).json({ message: "New address data is required." });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const isDuplicate = user.savedAddresses.some(
      (addr) =>
        addr.addressLine1 === newAddress.addressLine1 &&
        addr.city === newAddress.city &&
        addr.state === newAddress.state &&
        addr.postalCode === newAddress.postalCode &&
        addr.country === newAddress.country &&
        addr.phone === newAddress.phone
    );

    if (isDuplicate) {
      return res.status(409).json({ message: "This address already exists in your saved addresses." });
    }

    user.savedAddresses.push(newAddress); 
    await user.save(); 

    res.json({ message: "Address added successfully", addresses: user.savedAddresses });
  } catch (err) {
    console.error("Error saving address:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = { registerUser, loginUser,toggleWishlist,addToCart,requestSeller,removeFromCart,updateCartItem,updateUserProfile,getUserProfile,getWishlist,removeFromWishlist,getCart,updateCartItemQuantity,saveAddrress,authMiddleware };
