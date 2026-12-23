/** Bengali and Hindi for the live palm instructions `palm-measure.ts` gives in English. */
const HINTS: Record<string, { bn: string; hi: string }> = {
  "Show your open palm to the camera": {
    bn: "হাতের খোলা তালু ক্যামেরার সামনে ধরুন",
    hi: "खुली हथेली कैमरे के सामने रखें",
  },
  "Keep full hand & wrist inside the frame": {
    bn: "পুরো হাত ও কব্জি ফ্রেমের ভেতরে রাখুন",
    hi: "पूरा हाथ और कलाई फ्रेम के अंदर रखें",
  },
  "Hold your palm completely flat facing the camera": {
    bn: "তালু একদম সমান করে ক্যামেরার দিকে রাখুন",
    hi: "हथेली बिल्कुल सीधी कैमरे की ओर रखें",
  },
  "Point your fingers straight towards the top": {
    bn: "আঙুলগুলো সোজা উপরের দিকে রাখুন",
    hi: "उंगलियाँ सीधी ऊपर की ओर रखें",
  },
  "Fully open and straighten all fingers": {
    bn: "সব আঙুল পুরো খুলে সোজা করুন",
    hi: "सभी उंगलियाँ पूरी खोलकर सीधी करें",
  },
  "Bring your hand closer to fill the silhouette": {
    bn: "হাত আরও কাছে আনুন, যেন ছকটা ভরে যায়",
    hi: "हाथ और पास लाएँ ताकि आकृति भर जाए",
  },
  "Move your hand slightly back": {
    bn: "হাত একটু পেছনে নিন",
    hi: "हाथ थोड़ा पीछे ले जाएँ",
  },
  "Center your palm inside the silhouette guide": {
    bn: "তালু ছকের মাঝখানে রাখুন",
    hi: "हथेली आकृति के बीच में रखें",
  },
  "Improve lighting and let camera focus": {
    bn: "আলো বাড়ান, ক্যামেরাকে ফোকাস করতে দিন",
    hi: "रोशनी बढ़ाएँ और कैमरे को फोकस करने दें",
  },
  "Too dark — move to bright, even lighting": {
    bn: "আলো কম। উজ্জ্বল, সমান আলোয় আসুন",
    hi: "रोशनी कम है। उजली, समान रोशनी में आएँ",
  },
  "Too much glare — avoid direct light or flash": {
    bn: "বেশি আলো পড়ছে। সরাসরি আলো বা ফ্ল্যাশ এড়ান",
    hi: "बहुत चमक है। सीधी रोशनी या फ्लैश से बचें",
  },
  "Camera focusing — keep hand steady in clear light": {
    bn: "ক্যামেরা ফোকাস করছে। পরিষ্কার আলোয় হাত স্থির রাখুন",
    hi: "कैमरा फोकस कर रहा है। साफ़ रोशनी में हाथ स्थिर रखें",
  },
  "Hold your hand completely still — movement detected": {
    bn: "হাত নড়ছে। একদম স্থির রাখুন",
    hi: "हाथ हिल रहा है। बिल्कुल स्थिर रखें",
  },
  "Keep steady distance from camera": {
    bn: "ক্যামেরা থেকে দূরত্ব একই রাখুন",
    hi: "कैमरे से दूरी एक समान रखें",
  },
  "Straighten your middle finger completely": {
    bn: "মাঝের আঙুল পুরো সোজা করুন",
    hi: "बीच की उंगली पूरी सीधी करें",
  },
  "Hold still... locking 3s biometric scan": {
    bn: "স্থির থাকুন… ৩ সেকেন্ডে স্ক্যান হবে",
    hi: "स्थिर रहें… 3 सेकंड में स्कैन होगा",
  },
};

export function palmHint(text: string, language: string): string {
  if (language !== "bn" && language !== "hi") return text;
  return HINTS[text]?.[language] ?? text;
}
