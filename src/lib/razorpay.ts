import Razorpay from "razorpay";

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_yourkeyhere",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "your_razorpay_secret_here",
});

export const isRazorpayConfigured = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  return (
    keyId &&
    keySecret &&
    keyId !== "rzp_test_yourkeyhere" &&
    keySecret !== "your_razorpay_secret_here"
  );
};
