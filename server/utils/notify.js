import Notification from "../models/Notification.js";

export const notify = async (user, message, type = "info", listing = null) =>
  Notification.create({ user, message, type, listing });