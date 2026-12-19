import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import FoodListing from "./models/FoodListing.js";
import Claim from "./models/Claim.js";
import Notification from "./models/Notification.js";
dotenv.config();
await mongoose.connect(process.env.MONGO_URI);
await Promise.all([
  User.deleteMany({}),
  FoodListing.deleteMany({}),
  Claim.deleteMany({}),
  Notification.deleteMany({}),
]);
const hash = await bcrypt.hash("FoodBridge123!", 12);
const users = await User.create([
  {
    name: "Green Table",
    email: "donor@foodbridge.demo",
    password: hash,
    role: "donor",
    organization: "Green Table Cafe",
    verified: true,
    address: "Rajpur Road, Dehradun",
  },
  {
    name: "Hope Shelter",
    email: "receiver@foodbridge.demo",
    password: hash,
    role: "receiver",
    organization: "Hope Shelter NGO",
    verified: true,
    address: "Dalanwala, Dehradun",
  },
  {
    name: "FoodBridge Admin",
    email: "admin@foodbridge.demo",
    password: hash,
    role: "admin",
    verified: true,
  },
  {
    name: "Sunrise Bakery",
    email: "bakery@foodbridge.demo",
    password: hash,
    role: "donor",
    organization: "Sunrise Bakery",
    verified: true,
    address: "Clock Tower, Dehradun",
  },
  {
    name: "Community Kitchen",
    email: "kitchen@foodbridge.demo",
    password: hash,
    role: "receiver",
    organization: "Community Kitchen",
    verified: true,
  },
]);
const d = users[0],
  b = users[3];
const hours = (n) => new Date(Date.now() + n * 3600000);
await FoodListing.create([
  {
    donor: d,
    title: "Fresh vegetable pulao",
    description: "Freshly prepared vegetable pulao with seasonal vegetables.",
    category: "Cooked Meals",
    dietary: "Veg",
    quantity: 35,
    unit: "servings",
    deadline: hours(5),
    address: "Rajpur Road, Dehradun",
    image:
      "https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=900&q=80",
  },
  {
    donor: d,
    title: "Mixed vegetables",
    description: "Carrots, beans, cauliflower and fresh greens.",
    category: "Raw Ingredients",
    dietary: "Vegan",
    quantity: 8,
    unit: "kg",
    deadline: hours(18),
    address: "Rajpur Road, Dehradun",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80",
  },
  {
    donor: b,
    title: "Fresh bread and rolls",
    description: "Unsold bread from today. Packed and ready for pickup.",
    category: "Bakery",
    dietary: "Vegan",
    quantity: 40,
    unit: "servings",
    deadline: hours(10),
    address: "Clock Tower, Dehradun",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80",
  },
  {
    donor: b,
    title: "Packaged snack boxes",
    description: "Sealed snack boxes, within best-before dates.",
    category: "Packaged",
    dietary: "Veg",
    quantity: 12,
    unit: "kg",
    deadline: hours(24),
    address: "Clock Tower, Dehradun",
    image:
      "https://images.unsplash.com/photo-1606787366850-de6330128bfc?auto=format&fit=crop&w=900&q=80",
  },
]);
console.log("Seeded FoodBridge. Demo password: FoodBridge123!");
await mongoose.disconnect();
