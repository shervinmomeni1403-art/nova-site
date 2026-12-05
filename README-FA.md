# راه‌اندازی NOVA

## GitHub Pages
1. در github.com وارد شوید و یک مخزن عمومی به نام `nova` بسازید.
2. تمام محتویات این پوشه را در ریشه مخزن آپلود کنید.
3. در Settings → Pages گزینه GitHub Actions را انتخاب کنید.
4. پس از اجرای موفق workflow آدرس `https://USERNAME.github.io/nova/` خواهد بود.
5. عبارت YOUR-GITHUB-USERNAME را در index.html و robots.txt و sitemap.xml با نام کاربری خود جایگزین کنید.

## Firebase
1. در console.firebase.google.com پروژه بسازید.
2. Authentication → Sign-in method → Email/Password را فعال کنید.
3. از Authentication → Users یک حساب برای خودتان بسازید و UID آن را کپی کنید.
4. Firestore Database را بسازید و firestore.rules را در Rules منتشر کنید.
5. Storage را فعال و storage.rules را منتشر کنید.
6. Project settings → Your apps → Web app؛ مقادیر SDK را در firebase-config.js جایگزین کنید.
7. عبارت REPLACE_WITH_YOUR_FIREBASE_AUTH_UID را در app.js و firestore.rules و storage.rules با UID خودتان جایگزین کنید.
8. فایل‌های به‌روزشده را دوباره در GitHub بارگذاری کنید.

## Google Search Console
1. در https://search.google.com/search-console آدرس سایت را به‌صورت URL prefix اضافه کنید و مالکیت را تأیید کنید.
2. در Sitemaps آدرس https://USERNAME.github.io/nova/sitemap.xml را ارسال کنید.
3. در URL Inspection آدرس صفحه اصلی را بررسی و Request indexing را بزنید.

## امنیت
- رمز حساب را برای کسی ارسال نکنید.
- چت برای کاربران واردشده است و همه کاربران واردشده پیام‌های اتاق عمومی را می‌بینند.
- فقط UID مدیر مجاز به تغییر محصولات است.
- Firebase App Check و محدودسازی سوءاستفاده را پیش از انتشار گسترده فعال کنید.
- GitHub Pages و Firebase به حساب‌های خودتان نیاز دارند؛ بدون دسترسی حساب نمی‌توانم از طرف شما پروژه ایجاد یا منتشر کنم.
