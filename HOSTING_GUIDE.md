# SmartTech Refurbished Laptops – Hosting Guide
## How to Deploy Your Website (GitHub Pages, Netlify, Vercel)

---

## 📁 File Structure

```
smarttech/
├── index.html              ← Home Page
├── products.html           ← Products Listing Page
├── css/
│   └── style.css           ← All Styles
├── js/
│   └── main.js             ← All JavaScript + Laptop Data
└── pages/
    ├── product-detail.html ← Single Product Page
    ├── about.html          ← About Page
    ├── contact.html        ← Contact Page
    └── admin.html          ← Admin Panel
```

---

## 🔧 BEFORE YOU DEPLOY — Important Customizations

Open `js/main.js` and update these values at the top:

```js
const WHATSAPP_NUMBER = '919445883798'; // ← Your WhatsApp (country code + number, no +)
const WHATSAPP_MESSAGE = 'Hello! I am interested in a refurbished laptop.';
```

Also update your phone/email/address in:
- `index.html` → Footer section
- `pages/contact.html` → Contact info card
- `pages/about.html` → Any mention of location

---

## 🌐 Option 1: GitHub Pages (FREE)

### Step 1: Create a GitHub Account
Go to https://github.com and create a free account if you don't have one.

### Step 2: Create a New Repository
1. Click the **"+"** icon → **New repository**
2. Repository name: `smarttech-laptops` (or any name)
3. Set to **Public**
4. Click **Create repository**

### Step 3: Upload Your Files
**Method A – Using GitHub Website (easiest):**
1. On your new repository page, click **"uploading an existing file"**
2. Drag and drop ALL your files (index.html, products.html, css folder, js folder, pages folder)
3. Keep the folder structure exactly as-is
4. Click **"Commit changes"**

**Method B – Using Git (for developers):**
```bash
git init
git add .
git commit -m "Initial website upload"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/smarttech-laptops.git
git push -u origin main
```

### Step 4: Enable GitHub Pages
1. Go to your repository → **Settings** tab
2. Scroll down to **"Pages"** in the left sidebar
3. Under **Source**, select **Deploy from a branch**
4. Select branch: **main**, folder: **/ (root)**
5. Click **Save**

### Step 5: Get Your Link
- Wait 2–3 minutes
- Your site will be live at: `https://YOUR_USERNAME.github.io/smarttech-laptops/`
- You'll see the link on the Pages settings page

### ✅ GitHub Pages Result
- **Cost:** FREE
- **URL:** `https://yourusername.github.io/smarttech-laptops`
- **Custom domain:** Yes (add in Settings → Pages → Custom domain)

---

## 🚀 Option 2: Netlify (FREE – Easiest & Most Recommended)

### Method A: Drag & Drop (No account needed for instant preview)

1. Go to https://app.netlify.com
2. Sign up with GitHub/Google/email
3. On the dashboard, find the section that says **"Drag and drop your site folder here"**
4. **Zip your entire `smarttech` folder** first:
   - Windows: Right-click folder → Send to → Compressed (zip)
   - Mac: Right-click → Compress
5. Drag the **zip file** (or the unzipped folder) onto the Netlify drop zone
6. Wait ~30 seconds — your site is live!

### Method B: Connect to GitHub (Best for updates)

1. Go to https://app.netlify.com → **Add new site** → **Import an existing project**
2. Choose **GitHub** → Authorize Netlify
3. Select your repository
4. Build settings:
   - **Build command:** (leave empty)
   - **Publish directory:** `.` (just a dot)
5. Click **Deploy site**

### Step: Get Your Link
- Netlify gives you a URL like: `https://random-name-123.netlify.app`
- You can rename it in **Site settings → Change site name**

### ✅ Netlify Result
- **Cost:** FREE
- **URL:** `https://yourname.netlify.app`
- **Custom domain:** Yes (free SSL included)
- **Auto-deploy on push:** Yes (if connected to GitHub)

---

## ⚡ Option 3: Vercel (FREE – Great Performance)

### Step 1: Sign Up
Go to https://vercel.com and sign up with GitHub.

### Step 2: Deploy

**Method A – From GitHub:**
1. First upload your files to GitHub (follow GitHub steps above)
2. On Vercel: **Add New → Project**
3. Import your GitHub repository
4. Framework preset: **Other** (leave as default)
5. Click **Deploy**

**Method B – Using Vercel CLI:**
```bash
# Install Vercel CLI
npm install -g vercel

# Navigate to your smarttech folder
cd smarttech

# Deploy
vercel

# Follow prompts — it's interactive
```

### Step 3: Get Your Link
- URL will be: `https://smarttech-laptops.vercel.app`
- Or a random URL like: `https://smarttech-xyz123.vercel.app`

### ✅ Vercel Result
- **Cost:** FREE
- **URL:** `https://yourproject.vercel.app`
- **Custom domain:** Yes (free SSL included)
- **Speed:** Excellent — global CDN

---

## 🌍 Setting Up a Custom Domain (Optional)

If you want `www.smarttechlaptops.in` instead of a `.netlify.app` URL:

### Buy a Domain
- GoDaddy: https://godaddy.com
- Namecheap: https://namecheap.com
- BigRock (India): https://bigrock.in
- Google Domains: https://domains.google

Cost: ₹500–₹1500/year for `.in` domains

### Connect to Netlify (Easiest)
1. In Netlify → **Domain management → Add custom domain**
2. Type your domain name → Click **Verify**
3. Copy the Netlify DNS nameservers shown
4. Go to your domain registrar → Update nameservers to Netlify's
5. Wait 24–48 hours for DNS propagation
6. SSL certificate is added automatically for free ✅

---

## 🔑 Admin Panel Access

The admin panel is at: `your-site.com/pages/admin.html`

**Default Login:**
- Username: `admin`
- Password: `smarttech123`

⚠️ **Important:** Change the password by editing `pages/admin.html`:
Find: `if (user === 'admin' && pass === 'smarttech123')`
Change `smarttech123` to your desired password.

**Admin Features:**
- View all laptops in a dashboard
- Add new laptops with full details
- Delete existing listings
- Stats overview

---

## 📱 Making Updates to Laptop Data

All laptop data is in `js/main.js` in the `laptopsData` array.

To add a laptop manually (without admin panel):
```js
{
  id: 10,                        // Unique number
  brand: 'Dell',
  model: 'Latitude 5490',
  processor: 'Intel Core i5-8350U',
  ram: '8GB',
  storage: '256GB SSD',
  screen: '14"',
  price: 19999,                  // Selling price in ₹
  oldPrice: 32000,               // Original MRP in ₹
  grade: 'A',                    // A, B, or C
  condition: 'Excellent',
  warranty: '6 Months',
  image: '💻',
  images: ['💻','🖥️','⌨️','🔋'],
  specs: {
    'Processor': 'Intel Core i5-8350U @ 1.7GHz',
    'RAM': '8GB DDR4',
    'Storage': '256GB SSD',
    'Display': '14" FHD',
    'OS': 'Windows 10 Pro'
  }
},
```

After editing, re-upload the file and your site updates automatically.

---

## ✅ Pre-Launch Checklist

- [ ] Update WhatsApp number in `js/main.js`
- [ ] Update phone/email/address in all pages
- [ ] Test all pages on mobile
- [ ] Test "Book Home Demo" modal
- [ ] Test WhatsApp links open correctly
- [ ] Test search and filters on Products page
- [ ] Test Admin login
- [ ] Upload files to hosting platform
- [ ] Share your URL with customers!

---

## 💡 Tips

1. **WhatsApp Business:** Set up WhatsApp Business for professional responses
2. **Google Analytics:** Add Google Analytics to track visitors (free)
3. **Photos:** Replace emoji placeholders with real laptop photos for better conversions
4. **SEO:** Add your city name to page titles for local search visibility

---

*SmartTech Refurbished Laptops – Website v1.0*
