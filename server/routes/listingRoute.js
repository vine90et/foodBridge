import express from 'express'
import { createItem, deleteItem, edititem, getItems } from '../controllers/listingController.js';
import { protect, roles } from '../middleware/auth.js';

const listingRoute = express.Router();

listingRoute.get("/getItem", protect, getItems);
listingRoute.post("/createItem", protect, roles("donor", "admin"), createItem);
listingRoute.patch("/update/:id", protect, edititem);
listingRoute.delete("/delete/:id", protect, deleteItem);

export default listingRoute;