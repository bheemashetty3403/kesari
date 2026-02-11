import { pgTable, text, serial, integer, boolean, timestamp, jsonb, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  price: integer("price").notNull(), // Storing in lowest denomination or plain integer
  category: text("category").notNull(),
  weightOptions: text("weight_options").array().notNull(), // Array of strings
  stock: integer("stock").notNull(),
  imageUrl: text("image_url").notNull(),
  benefits: text("benefits").array().notNull(), // Array of strings
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  address: text("address").notNull(),
  pincode: text("pincode").notNull(),
  deliveryNotes: text("delivery_notes"),
  items: jsonb("items").notNull().$type<Array<{
    productId: number;
    name: string;
    weight: string;
    quantity: number;
    price: number;
  }>>(),
  totalAmount: integer("total_amount").notNull(),
  paymentMethod: text("payment_method").notNull(), // 'COD' or 'Online'
  paymentStatus: text("payment_status").notNull().default('Unpaid'), // 'Paid', 'Unpaid'
  orderStatus: text("order_status").notNull().default('Pending'), // 'Pending', 'Packed', 'Shipped', 'Delivered'
  razorpayPaymentId: text("razorpay_payment_id"),
  razorpayOrderId: text("razorpay_order_id"),
  invoiceNumber: text("invoice_number"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const feedbacks = pgTable("feedbacks", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertProductSchema = createInsertSchema(products).omit({ id: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ 
  id: true, 
  createdAt: true, 
  invoiceNumber: true, 
  razorpayPaymentId: true, 
  paymentStatus: true,
  orderStatus: true
});
export const insertFeedbackSchema = createInsertSchema(feedbacks).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Feedback = typeof feedbacks.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type InsertFeedback = z.infer<typeof insertFeedbackSchema>;
