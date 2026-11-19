# Free Fire Like Website — সেটআপ গাইড

এই প্রজেক্ট UcBot Like API-কে নিরাপদভাবে সার্ভার থেকে কল করে। API Key কখনো browser-এ পাঠানো হয় না।

## আপনার যা লাগবে
- UcBot API Key
- একটি Render account (render.com)
- GitHub account (github.com)

## Render-এ চালু করার নিয়ম
1. ZIP ফাইলটি Extract করুন।
2. GitHub-এ নতুন repository তৈরি করে সব ফাইল upload করুন।
3. Render-এ New → Web Service নির্বাচন করে GitHub repository connect করুন।
4. Runtime: Node; Build Command: `npm install`; Start Command: `npm start`।
5. Environment Variables-এ যোগ করুন:
   - `UCBOT_API_KEY` = আপনার UcBot API key
   - `ADMIN_PASSWORD` = আপনার নিজের শক্তিশালী admin password
6. Deploy করুন। Render একটি website URL দেবে।

## নিরাপত্তা
- API Key শুধু Render Environment Variables-এ রাখবেন।
- API Key কাউকে দেবেন না এবং public GitHub code-এ লিখবেন না।
- `/api/admin/status` ও subscription endpoint admin password ছাড়া কাজ করবে না।
- Public likes endpoint-এ প্রতি IP-তে প্রতি মিনিটে ৫টি request সীমা আছে।
- UcBot API usage/billing এবং Garena-র নিয়ম মেনে ব্যবহার করুন।

## এই সংস্করণে
- UID validation (৭–১৫ digit)
- 100 / 200 likes
- Player nickname ও likes result display
- API error display
- Admin-only API status এবং subscription create endpoint

নোট: Subscription create endpoint server-side আছে; পূর্ণ Admin Dashboard UI পরের ধাপে যোগ করা যাবে।
