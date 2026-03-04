import express from "express";

const router = express.Router();

/* Temporary route to avoid crash */
router.get("/", (req, res) => {
  res.json({ message: "Orders route working" });
});

export default router;