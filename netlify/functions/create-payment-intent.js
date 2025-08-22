// netlify/functions/create-payment-intent.js
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "POST,OPTIONS"
};

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: cors, body: "" };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const amount = Number(body.amount);

    if (!amount || amount < 50) {
      return { statusCode: 400, headers: cors, body: JSON.stringify({ error: "Invalid amount (must be >= 50 cents)" }) };
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount, // cents
      currency: "usd",
      automatic_payment_methods: { enabled: true },
    });

    return {
      statusCode: 200,
      headers: cors,
      body: JSON.stringify({ clientSecret: paymentIntent.client_secret })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: cors,
      body: JSON.stringify({ error: err.message })
    };
  }
};
