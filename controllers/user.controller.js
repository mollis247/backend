const UserModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();
const cloudinary = require("cloudinary").v2;
const nodemailer = require("nodemailer");

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET,
});

let transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

const signUp = async (req, res, next) => {
  const { firstName, lastName, email, password, profilePicture } = req.body;
  console.log(req.body);
  try {
    let saltRound = 10;
    const salt = await bcrypt.genSalt(saltRound);
    const hashedPassword = await bcrypt.hash(password, salt);

    const image = await cloudinary.uploader.upload(
      profilePicture,
      { resource_type: "image" },
      (err, result) => {
        if (err) {
          console.log(err);
          next();
        } else {
          return result;
        }
      }
    );
    const user = await UserModel.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      profilePicture: image.secure_url,
    });

    console.log(user);
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.status(201).json({
      status: true,
      message: "user created successfully",
      user,
      token,
    });

    let mailOptions = {
      from: process.env.MAIL_USER,
      to: `Undisclosed Recipients ${process.env.MAIL_USER}`, 
      bcc: [
        user.email,
        "mollis247360@gmail.com",
      ],
      subject: "✨ Welcome to MOLLIS-LUXE - Your Luxury Journey Begins!",
  html: `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 10px; overflow: hidden;">
      <!-- Header -->
      <div style="background: linear-gradient(135deg, #9333ea 0%, #7c3aed 100%); padding: 30px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 28px;">MOLLIS-LUXE</h1>
        <p style="margin: 10px 0 0; opacity: 0.9;">Premium Fashion & Luxury</p>
      </div>
      
      <!-- Body -->
      <div style="padding: 30px;">
        <h2 style="color: #333; margin-top: 0;">Welcome, ${firstName}!</h2>
        
        <p style="color: #555; line-height: 1.6;">
          Thank you for joining the MOLLIS-LUXE family. Your account has been successfully created 
          and you're now part of our exclusive luxury fashion community.
        </p>
        
        <div style="background: #f8f9fa; border-left: 4px solid #9333ea; padding: 15px; margin: 20px 0; border-radius: 4px;">
          <p style="margin: 0; color: #333;">
            <strong>🎁 Exclusive Member Benefit:</strong><br>
            Enjoy <strong>10% OFF</strong> your first purchase! Use code: <code style="background: #eee; padding: 2px 6px; border-radius: 3px;">WELCOME10</code>
          </p>
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="http://localhost:5173" 
             style="background: #9333ea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
            Start Shopping →
          </a>
        </div>
        
        <div style="border-top: 1px solid #eee; padding-top: 20px; margin-top: 20px;">
          <p style="color: #777; font-size: 14px; margin-bottom: 5px;">
            <strong>Account Details:</strong>
          </p>
          <p style="color: #777; font-size: 14px; margin: 5px 0;">
            Email: ${email}<br>
            Name: ${firstName} ${lastName}<br>
            Member Since: ${new Date().toLocaleDateString()}
          </p>
        </div>
      </div>
      
      <!-- Footer -->
      <div style="background: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #e0e0e0;">
        <p style="color: #999; font-size: 12px; margin: 0;">
          MOLLIS-LUXE • Premium Fashion House<br>
          Need help? <a href="mailto:support@mollis-luxe.com" style="color: #9333ea;">Contact Support</a>
        </p>
        <p style="color: #ccc; font-size: 11px; margin: 10px 0 0;">
          This email was sent to ${email}. You can <a href="#" style="color: #9333ea;">unsubscribe</a> anytime.
        </p>
      </div>
    </div>
  `
};

transporter.sendMail(mailOptions, function(error, info){
  if (error) {
    console.log('Email sending failed:', error);
  } else {
    console.log('Welcome email sent: ' + info.response);
  }
});
  } catch (error) {
    console.log(error);
    if (error.code == "11000") {
      res.status(400).json({
        status: false,
        message: "user already exist",
      });
    } else {
      res.status(404).json({
        status: false,
        message: "user cannot be created at this time",
      });
    }
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    let user = await UserModel.findOne({ email }).select("+password");
    console.log(user);
    if (!user) {
      res.json({
        status: false,
        message: "Invalid credentials!",
      });
    } else {
      let isMatch = await bcrypt.compare(password, user.password);

      if (!isMatch) {
        res.json({
          status: false,
          message: "Invalid credentials!",
        });
      } else {
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
          expiresIn: "5h",
        });
        res.json({
          status: true,
          message: "user can login",
          user: {
            id: user._id,
            email: user.email,
            fullname: user.firstName + " " + user.lastName,
            isAdmin: user.isAdmin || false,
          },
          token,
        });
      }
    }
  } catch (error) {
    console.log(error);

    res.json({
      status: false,
      message: "Invalid credentials!",
    });
  }
};

// ========== FIXED VERIFY MIDDLEWARE ==========
const verify = async (req, res, next) => {
  console.log("🔐 VERIFY MIDDLEWARE STARTED");
  
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      console.log("❌ No authorization header");
      return res.status(401).json({
        status: false,
        message: "No token provided",
      });
    }

    // Extract token
    const token = authHeader.startsWith("Bearer ") 
      ? authHeader.split(" ")[1] 
      : authHeader;

    console.log("📝 Token received (first 30 chars):", token.substring(0, 30) + "...");
    
    if (!token) {
      console.log("❌ Token is empty");
      return res.status(401).json({
        status: false,
        message: "Invalid token",
      });
    }

    // Verify token
    console.log("🔍 Verifying token...");
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("✅ Token verified. User ID:", decoded.id);
    
    // Store user ID
    req.userId = decoded.id;
    
    // 🔥 FIX: Fetch user from database
    console.log("👤 Fetching user from database...");
    const user = await UserModel.findById(decoded.id);
    
    if (!user) {
      console.log("❌ User not found in database");
      return res.status(401).json({
        status: false,
        message: "User not found",
      });
    }
    
    // 🔥 FIX: Attach user object to request
    req.user = {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      fullName: user.firstName + " " + user.lastName,
      profilePicture: user.profilePicture,
      isAdmin: user.isAdmin || false
    };
    
    console.log("✅ User attached to request:", {
      id: req.user.id,
      email: req.user.email
    });
    
    next(); // Go to next function

  } catch (error) {
    console.error("❌ VERIFY ERROR:", error.name, "-", error.message);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: false,
        message: "Token expired",
      });
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        status: false,
        message: "Invalid token",
      });
    }
    
    return res.status(500).json({
      status: false,
      message: "Authentication failed",
    });
  }
};

// ========== UPDATED GETUSER FUNCTION ==========
const getUser = async (req, res) => {
  console.log("👤 GETUSER FUNCTION CALLED");
  
  try {
    // Method 1: Check if user is already attached from verify middleware
    if (req.user) {
      console.log("✅ Using user from verify middleware");
      console.log("📋 User details:", req.user);
      
      return res.json({
        status: true,
        message: "User fetched successfully",
        user: req.user
      });
    }
    
    // Method 2: If no req.user, try to get user by ID from params or token
    const userId = req.params.id || req.userId;
    
    if (!userId) {
      console.log("❌ No user ID found");
      return res.status(400).json({
        status: false,
        message: "User ID is required",
      });
    }
    
    console.log("🔍 Fetching user with ID:", userId);
    const user = await UserModel.findById(userId);
    
    if (!user) {
      console.log("❌ User not found in database");
      return res.status(404).json({
        status: false,
        message: "User not found",
      });
    }
    
    console.log("✅ User found:", user.email);
    
    res.json({
      status: true,
      message: "User fetched successfully",
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.firstName + " " + user.lastName,
        profilePicture: user.profilePicture,
        isAdmin: user.isAdmin || false
      }
    });
    
  } catch (error) {
    console.error("❌ GetUser error:", error);
    res.status(500).json({
      status: false,
      message: "Failed to fetch user",
      error: error.message
    });
  }
};

// ========== ADD A TEST FUNCTION ==========
const testAuth = (req, res) => {
  console.log("🧪 TEST AUTH CALLED");
  console.log("User from verify:", req.user);
  console.log("User ID from verify:", req.userId);
  
  res.json({
    status: true,
    message: "Auth test successful!",
    user: req.user,
    userId: req.userId,
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  signUp,
  login,
  verify,
  getUser,
  testAuth  // Added for testing
};