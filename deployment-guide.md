# How to Deploy ToolPe to Vercel (Step-by-Step)

Deploying this static HTML/CSS/JS site to Vercel is extremely fast and free. Follow these steps:

## Prerequisites
1. You have a **GitHub** account.
2. You have a **Vercel** account (you can sign up using your GitHub at vercel.com).
3. (Important) You have updated the `firebase-config.js` file with your actual Firebase project settings.

---

## Step 1: Upload Your Code to GitHub
1. Go to [GitHub](https://github.com/) and create a new repository (e.g., `toolpe`). Make it Public or Private.
2. Upload all the files from this folder (`index.html`, `style.css`, `script.js`, `admin.html`, `admin.css`, `admin.js`, `firebase-config.js`) into that new repository.
3. Commit the changes.

## Step 2: Import to Vercel
1. Go to your [Vercel Dashboard](https://vercel.com/dashboard).
2. Click on the **"Add New..."** button and select **Project**.
3. Under "Import Git Repository", find the GitHub repository you just created (`toolpe`) and click **Import**.

## Step 3: Configure Project
1. **Project Name**: You can leave it as `toolpe` or change it.
2. **Framework Preset**: Leave it as `Other` (because this is a pure HTML/JS project).
3. **Build and Output Settings**: Leave these exactly as they are (empty/default). Vercel knows how to host standard HTML files automatically.
4. Click the **Deploy** button.

## Step 4: Access Your Live Site
1. Vercel will take about 10–20 seconds to build and deploy your site.
2. Once done, you will see a "Congratulations!" screen.
3. Click the preview window or the generated URL (e.g., `https://toolpe-xyz.vercel.app`) to view your live marketplace.

---

## Step 5: Setting up Firebase (Crucial for Admin Panel)
By default, the site runs in **Demo Mode**. To make it genuinely functional where you own the data:
1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Create a new App (Web). 
3. Copy the `firebaseConfig` block.
4. Open the `firebase-config.js` file in your code and replace the `YOUR_API_KEY` placeholders with the real ones.
5. In Firebase, go to **Firestore Database** -> "Create Database" -> Start in *Test Mode* (or set up rules later).
6. In Firebase, go to **Authentication** -> "Get Started" -> Enable "Email/Password". 
7. Create a user for yourself in the Authentication tab (e.g., `admin@yourdomain.com`). This will be your login for `admin.html`.
8. Push these code changes to GitHub, and Vercel will auto-update!

**Admin URL:** `https://your-vercel-link.vercel.app/admin.html`
