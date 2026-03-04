import Stripe from "stripe";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

/*
CREATE STRIPE CHECKOUT SESSION
*/
export const createCheckoutSession = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const product = await Product.findById(productId);

    if (!product)
      return res.status(404).json({ message: "Product not found" });

    if (product.stock < quantity)
      return res.status(400).json({ message: "Out of stock" });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",

      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: product.title,
            },
            unit_amount: product.price * 100,
          },
          quantity,
        },
      ],

      success_url: `${process.env.CLIENT_URL}/success`,
      cancel_url: `${process.env.CLIENT_URL}/cancel`,

      metadata: {
        productId: product._id.toString(),
        quantity,
        userId: req.user._id.toString(),
      },
    });

    res.json({ url: session.url });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/*
STRIPE WEBHOOK
Handles payment confirmation
*/
export const stripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;

    const productId = session.metadata.productId;
    const quantity = Number(session.metadata.quantity);
    const userId = session.metadata.userId;

    const product = await Product.findById(productId);

    if (!product || product.stock < quantity) return;

    /* Reduce Stock */
    product.stock -= quantity;
    await product.save();

    /* Create Order */
    await Order.create({
      user: userId,
      product: productId,
      quantity,
      totalAmount: session.amount_total / 100,
      stripeSessionId: session.id,
      isPaid: true,
    });
  }

  res.json({ received: true });
};

/*
ADMIN SALES ANALYTICS
*/
export const getSalesAnalytics = async (req, res) => {
  try {
    const orders = await Order.find({ isPaid: true });

    const totalSales = orders.length;

    const totalRevenue = orders.reduce(
      (acc, order) => acc + order.totalAmount,
      0
    );

    res.json({
      totalSales,
      totalRevenue,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};