const ProductModel = require("../models/product.model.js");
const UserModel = require("../models/user.model.js");
const cloudinary = require("cloudinary").v2;

// Configure Cloudinary (same as in user.controller)
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET,
});

const addProduct = async (req, res) => {
  const { productName, productPrice, productImage } = req.body;
  
  try {
    // 1. Verify admin
    const user = await UserModel.findById(req.userId);
    if (!user.isAdmin) {
      return res.status(403).json({
        status: false,
        message: "Only admins can add products",
      });
    }

    let imageUrl = productImage;

    // 2. If image is base64, upload to Cloudinary
    if (productImage && productImage.startsWith('data:image')) {
      try {
        const uploadResult = await cloudinary.uploader.upload(productImage, {
          folder: "mollis-luxe/products",
        });
        imageUrl = uploadResult.secure_url;
      } catch (uploadError) {
        console.log("Cloudinary upload failed:", uploadError);
        return res.status(500).json({
          status: false,
          message: "Image upload failed. Please use a direct image URL instead.",
        });
      }
    }

    // 3. Create product
    const product = await ProductModel.create({
      productName,
      productPrice: Number(productPrice),
      productImage: imageUrl,
    });

    res.json({
      status: true,
      message: "Product saved successfully",
      product,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: false,
      message: "Product not saved",
    });
  }
};

const getProducts = async (req, res) => {
  try {
    const products = await ProductModel.find();
    res.json({
      status: true,
      products
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Failed to fetch products"
    });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await ProductModel.findById(req.params.id);
    if (!product) {
      return res.status(404).json({
        status: false,
        message: "Product not found"
      });
    }
    res.json({
      status: true,
      product
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Failed to fetch product"
    });
  }
};

const deleteProduct = async (req, res) => {
  try {
    // 1. Verify admin
    const user = await UserModel.findById(req.userId);
    if (!user.isAdmin) {
      return res.status(403).json({
        status: false,
        message: "Only admins can delete products",
      });
    }

    // 2. Delete product
    const deletedProduct = await ProductModel.findByIdAndDelete(req.params.id);
    
    if (!deletedProduct) {
      return res.status(404).json({
        status: false,
        message: "Product not found"
      });
    }

    res.json({
      status: true,
      message: "Product deleted successfully"
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: false,
      message: "Failed to delete product"
    });
  }
};

const updateProduct = async (req, res) => {
  const { productName, productPrice, productImage } = req.body;
  
  try {
    // 1. Verify admin
    const user = await UserModel.findById(req.userId);
    if (!user.isAdmin) {
      return res.status(403).json({
        status: false,
        message: "Only admins can update products",
      });
    }

    let imageUrl = productImage;

    // 2. If new image is base64, upload to Cloudinary
    if (productImage && productImage.startsWith('data:image')) {
      try {
        const uploadResult = await cloudinary.uploader.upload(productImage, {
          folder: "mollis-luxe/products",
        });
        imageUrl = uploadResult.secure_url;
      } catch (uploadError) {
        console.log("Cloudinary upload failed:", uploadError);
        return res.status(500).json({
          status: false,
          message: "Image upload failed. Please use a direct image URL instead.",
        });
      }
    }

    // 3. Prepare update data
    const updateData = {
      productName,
      productPrice: Number(productPrice),
    };

    // Only update image if new one is provided
    if (productImage) {
      updateData.productImage = imageUrl;
    }

    // 4. Update product
    const updatedProduct = await ProductModel.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true } // Return updated document
    );

    if (!updatedProduct) {
      return res.status(404).json({
        status: false,
        message: "Product not found"
      });
    }

    res.json({
      status: true,
      message: "Product updated successfully",
      product: updatedProduct
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      status: false,
      message: "Failed to update product"
    });
  }
};

module.exports = {
  addProduct,
  getProducts,
  getProductById,
  deleteProduct,  // NEW
  updateProduct   // NEW
};