# Portfolio 2 (dark editorial design)

Same stack as portfolio 1: HTML, CSS, JavaScript, Supabase, GitHub, Vercel.
Projects and images use the **same Supabase tables** and appear in both designs. The About text editor uses a separate `site_content` table.
To add your face to the front page, put a photo named `profile.jpg` beside `index.html`.

1. Open `js/config.js` and paste your publishable key (same as portfolio 1). Edit your details.
2. In the Supabase SQL Editor, run `site-content.sql` to enable About text editing in the admin page. It uses the existing `admins.user_id` membership for write access.
3. Test: right-click `index.html` -> Open with Live Server. Admin page: `admin.html`.
4. Create a NEW GitHub repo (e.g. `portfolio-2`) and push:
   git init && git add . && git commit -m "Portfolio 2" && git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/portfolio-2.git && git push -u origin main
5. Vercel -> Add New -> Project -> import `portfolio-2`. Framework: Other. No build command. Deploy.
6. Supabase -> Authentication -> URL Configuration: add the new Vercel URL under Redirect URLs.

After running the SQL, sign in at `admin.html` and edit the About text in the About text panel.
