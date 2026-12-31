import type { ErrorTexts } from "@/lib/pick-language";

/** What the sign-in endpoints can answer, in the three languages. */
export const AUTH_ERRORS: ErrorTexts = {
  user_not_found: [
    "No account found for this email. Please register first.",
    "এই ইমেইলে কোনো অ্যাকাউন্ট নেই। আগে অ্যাকাউন্ট তৈরি করুন।",
    "इस ईमेल से कोई खाता नहीं है। पहले खाता बनाएं।",
  ],
  registration_incomplete: [
    "You haven't finished signing up. Enter the code we emailed you, or start again.",
    "আপনার সাইন আপ শেষ হয়নি। ইমেইলে পাঠানো কোডটি দিন, অথবা আবার শুরু করুন।",
    "आपका साइन अप पूरा नहीं हुआ है। ईमेल पर भेजा गया कोड डालें या फिर से शुरू करें।",
  ],
  password_not_set: [
    "This account signs in another way. Use that instead, or set a password first.",
    "এই অ্যাকাউন্টে অন্যভাবে সাইন ইন করা হয় (যেমন Google)। সেটি ব্যবহার করুন, অথবা আগে পাসওয়ার্ড সেট করুন।",
    "इस खाते में दूसरे तरीके से साइन इन होता है (जैसे Google)। वही इस्तेमाल करें या पहले पासवर्ड सेट करें।",
  ],
  invalid_password: ["Incorrect password.", "পাসওয়ার্ড ভুল হয়েছে।", "पासवर्ड ग़लत है।"],
  account_suspended: [
    "This account has been suspended.",
    "এই অ্যাকাউন্টটি স্থগিত করা হয়েছে।",
    "यह खाता निलंबित कर दिया गया है।",
  ],
  account_deleted: [
    "This account has been deleted.",
    "এই অ্যাকাউন্টটি মুছে ফেলা হয়েছে।",
    "यह खाता हटा दिया गया है।",
  ],
  account_not_active: [
    "This account is not active.",
    "এই অ্যাকাউন্টটি সক্রিয় নেই।",
    "यह खाता सक्रिय नहीं है।",
  ],
};
