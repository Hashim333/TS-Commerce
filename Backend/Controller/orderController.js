const Order = require("../Model/orderModel");
const Product = require("../Model/productModel");
const User = require("../Model/userModel");

// const placeOrder = async (req, res) => {
//   try {
//     const { orderItems, shippingAddress, paymentMethod } = req.body;

//     if (!orderItems || orderItems.length === 0) {
//       return res.status(400).json({ message: "No order items provided" });
//     }

//     const buyerId = req.user._id;

//     // Step 1: Validate order items and attach product info
//     for (const item of orderItems) {
//       const product = await Product.findById(item.product);
//       if (!product) {
//         return res.status(404).json({ message: `Product not found: ${item.product}` });
//       }
//       if (product.countInStock < item.qty) {
//         return res.status(400).json({ message: `Not enough stock for ${product.name}` });
//       }

//       item.seller = product.seller;
//       item.name = product.name;
//       item.image = product.image;
//       item.price = product.price;
//     }

//     // Step 2: Group items by seller
//     const groupedOrders = {};
//     for (const item of orderItems) {
//       const sellerId = item.seller.toString();
//       if (!groupedOrders[sellerId]) groupedOrders[sellerId] = [];
//       groupedOrders[sellerId].push(item);
//     }

//     const createdOrders = [];

//     for (const sellerId in groupedOrders) {
//       const sellerItems = groupedOrders[sellerId];

//       const itemsPrice = sellerItems.reduce((sum, item) => sum + item.price * item.qty, 0);
//       const shippingPrice = itemsPrice >= 1000 ? 0 : 50;
//       const taxPrice = parseFloat((itemsPrice * 0.18).toFixed(2)); 
//       const totalPrice = itemsPrice + shippingPrice + taxPrice;

//       const newOrder = new Order({
//         buyer: buyerId,
//         seller: sellerId,
//         orderItems: sellerItems,
//         shippingAddress,
//         paymentMethod,
//         itemsPrice,
//         taxPrice,
//         shippingPrice,
//         totalPrice,
//       });

//       const savedOrder = await newOrder.save();
//       createdOrders.push(savedOrder);

//       for (const item of sellerItems) {
//         await Product.findByIdAndUpdate(item.product, {
//           $inc: { countInStock: -item.qty },
//         });
//       }
//     }

//     const user = await User.findById(buyerId);

//     const addressExists = user.savedAddresses.some((addr) =>
//       addr.addressLine1 === shippingAddress.addressLine1 &&
//       addr.city === shippingAddress.city &&
//       addr.postalCode === shippingAddress.postalCode &&
//       addr.country === shippingAddress.country &&
//       addr.phone === shippingAddress.phone
//     );

//     if (!addressExists) {
//       user.savedAddresses.push(shippingAddress);
//       await user.save();
//     }

//     res.status(201).json({
//       message: "Order(s) placed successfully",
//       orders: createdOrders,
//     });
//   } catch (error) {
//     console.error("Order placement error:", error);
//     res.status(500).json({ message: "Internal server error", error: error.message });
//   }
// };
// const placeOrder = async (req, res) => {
//   try {
//     const { orderItems, shippingAddress, paymentMethod } = req.body;
//     const buyerId = req.user._id; 
//    console.log("REQ.USER =>", req.user);
//     console.log("REQ.BODY =>", req.body);
//     if (!orderItems || orderItems.length === 0) {
//       return res.status(400).json({ message: "No order items provided." });
//     }
//     if (!shippingAddress) {
//       return res.status(400).json({ message: "Shipping address is required." });
//     }
//     if (!paymentMethod) {
//       return res.status(400).json({ message: "Payment method is required." });
//     }

//     const createdOrders = [];

//     const productsToUpdate = new Map();
//     const groupedOrderItemsBySeller = new Map();

//     for (const item of orderItems) {
//       const product = await Product.findById(item.product);
//       if (!product) {
//         return res.status(404).json({ message: `Product not found: ${item.product}` });
//       }

//       if (product.countInStock < item.qty) {
//         return res.status(400).json({ message: `Not enough stock for ${product.name}. Available: ${product.countInStock}, Requested: ${item.qty}` });
//       }

//       const itemDetails = {
//         name: product.name,
//         qty: item.qty,
//         image: product.image,
//         price: product.price,
//         size: item.size,
//         product: product._id,
//       };

//       const sellerId = product.seller.toString();
//       if (!groupedOrderItemsBySeller.has(sellerId)) {
//         groupedOrderItemsBySeller.set(sellerId, []);
//       }
//       groupedOrderItemsBySeller.get(sellerId).push(itemDetails);

//       productsToUpdate.set(product._id.toString(), {
//         currentStock: product.countInStock,
//         orderedQty: (productsToUpdate.get(product._id.toString())?.orderedQty || 0) + item.qty,
//       });
//     }

//     for (const [sellerId, sellerItems] of groupedOrderItemsBySeller.entries()) {
//       const itemsPrice = sellerItems.reduce((sum, item) => sum + item.price * item.qty, 0);
//       const shippingPrice = itemsPrice >= 1000 ? 0 : 50; 
//       const taxPrice = parseFloat((itemsPrice * 0.18).toFixed(2));
//       const totalPrice = parseFloat((itemsPrice + shippingPrice + taxPrice).toFixed(2));

//       const newOrder = new Order({
//         buyer: buyerId,
//         seller: sellerId, 
//         orderItems: sellerItems,
//         shippingAddress,
//         paymentMethod,
//         itemsPrice,
//         taxPrice,
//         shippingPrice,
//         totalPrice,
//       });

//       const savedOrder = await newOrder.save();
//       createdOrders.push(savedOrder);

//       for (const item of sellerItems) {
//         const productData = productsToUpdate.get(item.product.toString());
//         if (productData) {
//           await Product.findByIdAndUpdate(item.product, {
//             $inc: { countInStock: -item.qty },
//           });
//         }
//       }
//     }

//     const user = await User.findById(buyerId);
//     if (user) {
//       const addressExists = user.savedAddresses.some(
//         (addr) =>
//           addr.addressLine1 === shippingAddress.addressLine1 &&
//           addr.city === shippingAddress.city &&
//           addr.postalCode === shippingAddress.postalCode &&
//           addr.country === shippingAddress.country &&
//           addr.phone === shippingAddress.phone
//       );

//       if (!addressExists) {
//         user.savedAddresses.push(shippingAddress);
//         await user.save();
//       }
//     }

//     res.status(201).json({
//       message: "Order(s) placed successfully",
//       orders: createdOrders,
//     });
//   } catch (error) {
//     console.error("Order placement error:", error);
//     res.status(500).json({ message: "Internal server error", error: error.message });
//   }
// };
const placeOrder = async (req, res) => {
  try {
    const { orderItems, shippingAddress, paymentMethod } = req.body;
    const buyerId = req.user._id; 

    console.log("REQ.USER =>", req.user);
    console.log("REQ.BODY =>", req.body);

    // Validate input
    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: "No order items provided." });
    }
    if (!shippingAddress) {
      return res.status(400).json({ message: "Shipping address is required." });
    }
    if (!paymentMethod) {
      return res.status(400).json({ message: "Payment method is required." });
    }

    const createdOrders = [];
    const productsToUpdate = new Map();
    const groupedOrderItemsBySeller = new Map();

    // Loop through items to validate and prepare order
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.product}` });
      }

      if (product.countInStock < item.qty) {
        return res.status(400).json({ message: `Not enough stock for ${product.name}. Available: ${product.countInStock}, Requested: ${item.qty}` });
      }

      const itemDetails = {
        name: product.name,
        qty: item.qty,
        image: product.image,
        price: product.price,
        size: item.size,
        product: product._id,
      };

      const sellerId = product.seller.toString();
      if (!groupedOrderItemsBySeller.has(sellerId)) {
        groupedOrderItemsBySeller.set(sellerId, []);
      }
      groupedOrderItemsBySeller.get(sellerId).push(itemDetails);

      productsToUpdate.set(product._id.toString(), {
        currentStock: product.countInStock,
        orderedQty: (productsToUpdate.get(product._id.toString())?.orderedQty || 0) + item.qty,
      });
    }

    // Create orders per seller
    for (const [sellerId, sellerItems] of groupedOrderItemsBySeller.entries()) {
      const itemsPrice = sellerItems.reduce((sum, item) => sum + item.price * item.qty, 0);
      const shippingPrice = itemsPrice >= 1000 ? 0 : 50; 
      const taxPrice = parseFloat((itemsPrice * 0.18).toFixed(2));
      const totalPrice = parseFloat((itemsPrice + shippingPrice + taxPrice).toFixed(2));

      const newOrder = new Order({
        buyer: buyerId,
        seller: sellerId,
        orderItems: sellerItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice,
      });

      const savedOrder = await newOrder.save();
      createdOrders.push(savedOrder);

      // Reduce stock and total quantity in DB
      for (const item of sellerItems) {
        const productData = productsToUpdate.get(item.product.toString());
        if (productData) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { 
              countInStock: -item.qty,   // reduce available stock
              quantity: -item.qty        // reduce total quantity
            },
          });
        }
      }
    }

    // Save shipping address if new
    const user = await User.findById(buyerId);
    if (user) {
      const addressExists = user.savedAddresses.some(
        (addr) =>
          addr.addressLine1 === shippingAddress.addressLine1 &&
          addr.city === shippingAddress.city &&
          addr.postalCode === shippingAddress.postalCode &&
          addr.country === shippingAddress.country &&
          addr.phone === shippingAddress.phone
      );

      if (!addressExists) {
        user.savedAddresses.push(shippingAddress);
        await user.save();
      }
    }

    res.status(201).json({
      message: "Order(s) placed successfully",
      orders: createdOrders,
    });
  } catch (error) {
    console.error("Order placement error:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};


const getSellerOrder = async (req, res) => {
  try {
    const sellerId = req.user._id;

    // Find all products that belong to this seller
    const sellerProducts = await Product.find({ seller: sellerId }).select("_id");
    const sellerProductIds = sellerProducts.map((p) => p._id);

    // Find all orders that include those products
    const orders = await Order.find({
      "orderItems.product": { $in: sellerProductIds },
    })
      .populate("buyer", "name email") // ✅ FIX: use buyer instead of user
      .populate("orderItems.product", "name price image") // ✅ include image too
      .sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    console.error("Error in getSellerOrder:", err);
    res.status(500).json({ message: "Failed to fetch seller orders", error: err.message });
  }
};



// const updateOrderStatus = async (req, res) => {
//   try {
//     const { orderId } = req.params;
//     const { newStatus } = req.body;

//     const validStatuses = [
//       "Pending",
//       "Processing",
//       "Shipped",
//       "Out for Delivery",
//       "Delivered",
//       "Cancelled",
//       "Returned",
//     ];

//     if (!validStatuses.includes(newStatus)) {
//       return res.status(400).json({ message: "Invalid order status" });
//     }

//     const order = await Order.findById(orderId);

//     if (!order) {
//       return res.status(404).json({ message: "Order not found" });
//     }

//     if (order.seller.toString() !== req.user._id.toString()) {
//       return res.status(403).json({ message: "You are not authorized to update this order" });
//     }

//     order.orderStatus = newStatus;

//     if (newStatus === "Delivered") {
//       order.isDelivered = true;
//       order.deliveredAt = new Date();
//     }

//     const updatedOrder = await order.save();

//     res.status(200).json({
//       message: "Order status updated successfully",
//       order: updatedOrder,
//     });
//   } catch (error) {
//     res.status(500).json({ message: "Server error", error: error.message });
//   }
// };
// Update Order Status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { newStatus } = req.body;

    // All valid statuses
    const validStatuses = [
      "Pending",
      "Processing",
      "Shipped",
      "Out for Delivery",
      "Delivered",
      "Cancelled",
      "Returned",
    ];

    if (!validStatuses.includes(newStatus)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    // Find order
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Ensure only seller who owns this order can update
    if (order.seller.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    // Update orderStatus
    order.orderStatus = newStatus;

    if (newStatus === "Delivered") {
      order.isDelivered = true;
      order.deliveredAt = new Date();
    }

    const updatedOrder = await order.save();

    res.status(200).json({
      message: "Order status updated successfully",
      order: updatedOrder,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
  const getMyOrders =async(req,res)=>{
    try{
      const orders=await Order.find({buyer:req.user._id})
      .populate("seller","username email")
      .sort({createdAt:-1});
      res.status(200).json(orders);
    }catch(err){
      res.status(500).json({message:"Failed to fetch orders",error:err.message});
    }
  };

module.exports = { placeOrder, getSellerOrder, updateOrderStatus,getMyOrders };
