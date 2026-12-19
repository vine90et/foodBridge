import FoodListing from "../models/FoodListing.js";

const toKg = (item) => (item.unit === "kg" ? item.quantity : item.quantity * 0.5);
const toMeals = (item) => (item.unit === "servings" ? item.quantity : item.quantity * 2);

export const getAnalytics = async (req, res) => {
  try {
    const roleFilter =
      req.user.role === "admin"
        ? {}
        : req.user.role === "donor"
          ? { donor: req.user._id }
          : req.user.role === "receiver"
            ? { receiver: req.user._id }
            : null;

    if (!roleFilter) {
      return res.status(403).json({ message: "Unauthorized role" });
    }

    const [completed, listings] = await Promise.all([
      FoodListing.find({ status: "Completed", ...roleFilter }).lean(),
      FoodListing.countDocuments(roleFilter),
    ]);

    const totalWeight = completed.reduce((sum, item) => sum + toKg(item), 0);
    const meals = completed.reduce((sum, item) => sum + toMeals(item), 0);

    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const start = new Date();
      start.setDate(start.getDate() - i);
      start.setHours(0, 0, 0, 0);

      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      const dailyItems = completed.filter(
        (item) => item.updatedAt >= start && item.updatedAt < end,
      );

      trend.push({
        date: start.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        kg: dailyItems.reduce((sum, item) => sum + toKg(item), 0),
        meals: dailyItems.reduce((sum, item) => sum + toMeals(item), 0),
      });
    }

    res.status(200).json({
      meals,
      kg: totalWeight,
      co2: totalWeight * 2.5,
      completed: completed.length,
      listings,
      trend,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};