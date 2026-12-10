# Portfolio 2 (dark editorial design)

Same stack as portfolio 1: HTML, CSS, JavaScript, Supabase, GitHub, Vercel.
It uses the **same Supabase tables**, so you do NOT need to run any new SQL if portfolio 1 already works.
Projects and images you add in the admin page show up in both designs.

1. Open `js/config.js` and paste your publishable key (same as portfolio 1). Edit your details.
2. Test: right-click `index.html` -> Open with Live Server. Admin page: `admin.html`.
3. Create a NEW GitHub repo (e.g. `portfolio-2`) and push:
   git init && git add . && git commit -m "Portfolio 2" && git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/portfolio-2.git && git push -u origin main
4. Vercel -> Add New -> Project -> import `portfolio-2`. Framework: Other. No build command. Deploy.
5. Supabase -> Authentication -> URL Configuration: add the new Vercel URL under Redirect URLs.
