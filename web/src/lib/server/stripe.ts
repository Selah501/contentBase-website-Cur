import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (_stripe) return _stripe;

  _stripe = new Stripe(key, {
    // Stripe SDK 기본 API Version(패키지 타입에 내장된 값)을 사용합니다.
  });
  return _stripe;
}

