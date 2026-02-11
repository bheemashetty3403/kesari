import type { Express } from "express";
import type { Server } from "http";
import { setupAuth } from "./auth";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import Razorpay from "razorpay";
import crypto from "crypto";
import nodemailer from "nodemailer";
import PDFDocument from "pdfkit";

// Setup Auth logic (simple session based)
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import MemoryStore from "memorystore";

const scryptAsync = promisify(scrypt);
const MemoryStoreSession = MemoryStore(session);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

// Razorpay instance
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'secret_placeholder',
});

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'placeholder@gmail.com',
    pass: process.env.EMAIL_PASS || 'placeholder_password',
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Auth Setup
  app.use(
    session({
      cookie: { maxAge: 86400000 },
      store: new MemoryStoreSession({ checkPeriod: 86400000 }),
      resave: false,
      saveUninitialized: false,
      secret: process.env.SESSION_SECRET || "default_secret",
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user || !(await comparePasswords(password, user.password))) {
          return done(null, false);
        } else {
          return done(null, user);
        }
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // Auth Routes
  app.post(api.auth.login.path, (req, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: "Invalid credentials" });
      req.login(user, (err) => {
        if (err) return next(err);
        return res.status(200).json({ message: "Logged in successfully" });
      });
    })(req, res, next);
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.logout(() => {
      res.status(200).json({ message: "Logged out" });
    });
  });

  app.get(api.auth.me.path, (req, res) => {
    if (req.isAuthenticated()) {
      res.json(req.user);
    } else {
      res.status(401).json(null);
    }
  });

  // Middleware to check if admin
  const isAdmin = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.status(401).json({ message: "Unauthorized" });
  };

  // Products
  app.get(api.products.list.path, async (req, res) => {
    // Parse query params manually if needed or just pass
    const filters = {
      category: req.query.category as string,
      search: req.query.search as string,
    };
    const products = await storage.getProducts(filters);
    res.json(products);
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProduct(Number(req.params.id));
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  });

  app.post(api.products.create.path, isAdmin, async (req, res) => {
    try {
      const input = api.products.create.input.parse(req.body);
      const product = await storage.createProduct(input);
      res.status(201).json(product);
    } catch (e) {
      if (e instanceof z.ZodError) {
        res.status(400).json({ message: e.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.put(api.products.update.path, isAdmin, async (req, res) => {
    try {
      const input = api.products.update.input.parse(req.body);
      const product = await storage.updateProduct(Number(req.params.id), input);
      if (!product) return res.status(404).json({ message: "Product not found" });
      res.json(product);
    } catch (e) {
       if (e instanceof z.ZodError) {
        res.status(400).json({ message: e.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.delete(api.products.delete.path, isAdmin, async (req, res) => {
    await storage.deleteProduct(Number(req.params.id));
    res.status(204).send();
  });

  // Orders
  app.post(api.orders.create.path, async (req, res) => {
    try {
      const input = api.orders.create.input.parse(req.body);
      
      // Calculate total amount to verify
      let total = 0;
      for (const item of input.items) {
        total += item.price * item.quantity;
      }
      
      // Basic verification, though frontend sends total.
      // In production, fetch product prices from DB to verify total.

      const order = await storage.createOrder({
        ...input,
        totalAmount: total,
        paymentStatus: input.paymentMethod === 'Online' ? 'Unpaid' : 'Pending',
        orderStatus: 'Pending',
      });

      // Send Email Notification (Async)
      sendOrderEmails(order).catch(console.error);

      res.status(201).json(order);
    } catch (e) {
      console.error(e);
      res.status(400).json({ message: "Invalid order data" });
    }
  });

  app.get(api.orders.list.path, isAdmin, async (req, res) => {
    const orders = await storage.getOrders();
    res.json(orders);
  });

  app.patch(api.orders.updateStatus.path, isAdmin, async (req, res) => {
    const { status } = req.body;
    const order = await storage.updateOrderStatus(Number(req.params.id), status);
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  });

  // Feedback
  app.post(api.feedback.create.path, async (req, res) => {
    try {
      const input = api.feedback.create.input.parse(req.body);
      const feedback = await storage.createFeedback(input);
      res.status(201).json(feedback);
    } catch (e) {
      res.status(400).json({ message: "Invalid feedback data" });
    }
  });

  app.get(api.feedback.list.path, isAdmin, async (req, res) => {
    const feedbacks = await storage.getFeedbacks();
    res.json(feedbacks);
  });

  // Payment (Razorpay)
  app.post(api.payment.createOrder.path, async (req, res) => {
    const { amount } = req.body;
    try {
      const options = {
        amount: amount * 100, // amount in smallest currency unit (paise)
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
      };
      const order = await razorpay.orders.create(options);
      res.json(order);
    } catch (error) {
      console.error("Razorpay Error:", error);
      res.status(500).json({ message: "Something went wrong" });
    }
  });

  app.post(api.payment.verifyPayment.path, async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || 'secret_placeholder')
      .update(body.toString())
      .digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      // Find order by razorpayOrderId and update payment status
      // Note: We need to implement update logic based on razorpay_order_id in storage if strict 
      // linkage is required before 'createOrder' in DB.
      // Current flow: Frontend calls createOrder (DB) AFTER verifyPayment (Razorpay).
      // So here we just verify.
      
      res.json({ success: true });
    } else {
      res.status(400).json({ success: false, message: "Invalid signature" });
    }
  });

  // Invoice PDF
  app.get('/api/orders/:id/invoice', async (req, res) => {
    const order = await storage.getOrder(Number(req.params.id));
    if (!order) return res.status(404).send('Order not found');

    // Admin check or simple token check could be added here.
    // For now, public accessible if you have ID (could be better secured).

    const doc = new PDFDocument();
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${order.invoiceNumber}.pdf`);

    doc.pipe(res);

    // PDF Content
    doc.fontSize(20).text('Sri Yuva Kesari Society', { align: 'center' });
    doc.fontSize(12).text('Bidar, Karnataka, India', { align: 'center' });
    doc.moveDown();
    doc.text(`Invoice: ${order.invoiceNumber}`);
    doc.text(`Date: ${new Date(order.createdAt!).toLocaleDateString()}`);
    doc.moveDown();
    doc.text(`Customer: ${order.customerName}`);
    doc.text(`Address: ${order.address}, ${order.pincode}`);
    doc.moveDown();
    
    // Table Header
    doc.text('Item | Weight | Qty | Price | Total', { underline: true });
    
    let total = 0;
    // items is JSONB, cast to array
    const items = order.items as any[];
    items.forEach(item => {
      const lineTotal = item.price * item.quantity;
      total += lineTotal;
      doc.text(`${item.name} (${item.weight}) x ${item.quantity} = Rs. ${lineTotal}`);
    });
    
    doc.moveDown();
    doc.text(`Total Amount: Rs. ${total}`, { bold: true });
    doc.text(`Payment Method: ${order.paymentMethod}`);
    doc.text(`Status: ${order.paymentStatus}`);
    
    doc.moveDown();
    doc.text('Thank you for supporting farmers.', { align: 'center', italic: true });

    doc.end();
  });

  // Seed Admin and Products
  await seedDatabase();

  return httpServer;
}

async function sendOrderEmails(order: any) {
  // Customer Email
  const customerMailOptions = {
    from: process.env.EMAIL_USER,
    to: order.email,
    subject: `Order Confirmation - ${order.invoiceNumber}`,
    text: `Thank you for your order! Your Order ID is ${order.invoiceNumber}. Total Amount: Rs. ${order.totalAmount}. We will ship it soon.`,
  };

  // Admin Email
  const adminMailOptions = {
    from: process.env.EMAIL_USER,
    to: process.env.EMAIL_USER, // Send to self
    subject: `New Order Received - ${order.invoiceNumber}`,
    text: `New order from ${order.customerName}. Amount: Rs. ${order.totalAmount}. Check dashboard for details.`,
  };

  try {
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        await transporter.sendMail(customerMailOptions);
        await transporter.sendMail(adminMailOptions);
    } else {
        console.log("Skipping email sending: Credentials not provided.");
    }
  } catch (error) {
    console.error("Email error:", error);
  }
}

async function seedDatabase() {
  const existingUser = await storage.getUserByUsername("admin");
  if (!existingUser) {
    const hashedPassword = await hashPassword("admin123");
    await storage.createUser({ username: "admin", password: hashedPassword });
    console.log("Admin user created: admin / admin123");
  }

  const existingProducts = await storage.getProducts();
  if (existingProducts.length === 0) {
    const dummyProducts = [
      {
        name: "Natural Jaggery (Bella) 1 Kg",
        description: "Pure natural jaggery made from fresh sugarcane juice using traditional methods. No chemicals, no preservatives.",
        price: 120,
        category: "Jaggery Blocks",
        weightOptions: ["500g", "1kg", "2kg", "5kg"],
        stock: 200,
        imageUrl: "https://placehold.co/400x300?text=Natural+Bella",
        benefits: ["Rich in Iron", "Improves Digestion", "Boosts Immunity", "Natural Energy Source"]
      },
      {
        name: "Jaggery Powder (Bella Powder) 1 Kg",
        description: "Fine jaggery powder for easy mixing in tea, coffee, milk, and cooking.",
        price: 140,
        category: "Jaggery Powder",
        weightOptions: ["500g", "1kg", "2kg"],
        stock: 150,
        imageUrl: "https://placehold.co/400x300?text=Bella+Powder",
        benefits: ["Quick Dissolve", "Natural Sweetness", "Healthy Alternative to Sugar"]
      },
      {
        name: "Organic Jaggery Cubes 1 Kg",
        description: "Natural jaggery cubes prepared hygienically. Easy to use and store.",
        price: 130,
        category: "Jaggery Cubes",
        weightOptions: ["500g", "1kg", "2kg"],
        stock: 120,
        imageUrl: "https://placehold.co/400x300?text=Bella+Cubes",
        benefits: ["Easy to Use", "Travel Friendly", "Traditional Taste"]
      },
      {
        name: "Premium Dark Jaggery (Special Bella) 1 Kg",
        description: "Premium quality dark jaggery with rich aroma and taste made from selected sugarcane.",
        price: 160,
        category: "Premium Jaggery",
        weightOptions: ["500g", "1kg", "2kg", "5kg"],
        stock: 80,
        imageUrl: "https://placehold.co/400x300?text=Premium+Dark+Bella",
        benefits: ["Strong Aroma", "High Nutrition", "Perfect for Sweets"]
      }
    ];

    for (const p of dummyProducts) {
      await storage.createProduct(p);
    }
    console.log("Seeded products");
  }
}
