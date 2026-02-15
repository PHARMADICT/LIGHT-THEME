# Deployment Guide - Expiry Tracker

## Quick Start: GitHub Pages Deployment

### Step 1: Create GitHub Repository
1. Go to https://github.com/new
2. Repository name: `expiry-tracker` (or any name you prefer)
3. Set to **Public** (required for GitHub Pages free tier)
4. **DO NOT** initialize with README, .gitignore, or license
5. Click "Create repository"

### Step 2: Upload Files to Repository

#### Option A: Using GitHub Web Interface
1. On your new repository page, click "uploading an existing file"
2. Drag and drop ALL files from the project folder:
   - index.html
   - styles.css
   - app.js
   - sw.js
   - manifest.json
   - README.md
   - .gitignore
   - icon-192.png (you'll need to create this)
   - icon-512.png (you'll need to create this)
3. Scroll down and click "Commit changes"

#### Option B: Using Git Command Line
```bash
cd /path/to/expiry-tracker

# Initialize git repository
git init

# Add all files
git add .

# Commit files
git commit -m "Initial commit - Expiry Tracker v5.0.0"

# Add your GitHub repository as remote
git remote add origin https://github.com/YOUR-USERNAME/expiry-tracker.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Step 3: Enable GitHub Pages
1. Go to your repository on GitHub
2. Click "Settings" tab
3. Scroll down to "Pages" in the left sidebar
4. Under "Source", select:
   - Branch: `main`
   - Folder: `/ (root)`
5. Click "Save"
6. Wait 1-2 minutes for deployment
7. Your app will be live at: `https://YOUR-USERNAME.github.io/expiry-tracker/`

### Step 4: Create App Icons (Important!)

Before deploying, you need to create two app icons:

**Option 1: Use an Online Generator**
1. Go to https://www.favicon-generator.org/ or similar
2. Upload a square image (e.g., a package/box emoji screenshot)
3. Generate icons and download:
   - Save `android-icon-192x192.png` as `icon-192.png`
   - Generate a 512x512 version and save as `icon-512.png`
4. Upload these to your repository

**Option 2: Use Emoji/Text as Icon**
1. Go to https://emoji2png.com/
2. Generate a 📦 (package emoji) at 512x512
3. Save as both icon-192.png (resized) and icon-512.png
4. Upload to repository

## Alternative Deployment Options

### Option 1: Netlify (Recommended for Ease)
1. Go to https://www.netlify.com/
2. Sign up with GitHub
3. Click "New site from Git"
4. Select your repository
5. Deploy settings:
   - Build command: (leave empty)
   - Publish directory: (leave empty or `/`)
6. Click "Deploy site"
7. Your app is live! Netlify provides HTTPS automatically

### Option 2: Vercel
1. Go to https://vercel.com/
2. Sign up with GitHub
3. Click "New Project"
4. Import your repository
5. Deploy (no configuration needed)
6. Live with automatic HTTPS!

### Option 3: Self-Hosted (Own Server)
```bash
# Upload files via FTP/SFTP to your web server
# Ensure HTTPS is configured (required for PWA and camera)

# Example nginx configuration:
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    root /var/www/expiry-tracker;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Service Worker
    location ~ sw\.js$ {
        add_header Cache-Control "no-cache, no-store, must-revalidate";
    }
}
```

## Post-Deployment Checklist

### ✅ Verify Functionality
1. **Open the app in browser**
2. **Test PWA install**:
   - Chrome: Click install icon in address bar
   - Safari iOS: Share → Add to Home Screen
3. **Test camera scanner** (requires HTTPS):
   - Click "Open Camera Scanner"
   - Grant camera permission
   - Test scanning a barcode
4. **Test offline mode**:
   - Open DevTools → Application → Service Workers
   - Check "Offline" mode
   - Refresh page - should still work
5. **Test data operations**:
   - Scan/add items
   - View history
   - Export CSV
   - Backup/restore

### ✅ Security Checks
1. **HTTPS enabled**: PWA and camera require secure connection
2. **Service Worker registered**: Check browser console
3. **IndexedDB working**: Test save/load operations

## Troubleshooting Deployment

### GitHub Pages Not Working
- **Check Settings**: Ensure Pages is enabled with correct branch
- **Wait**: Initial deployment can take 2-10 minutes
- **404 Error**: Ensure `index.html` is in root directory
- **HTTPS**: GitHub Pages automatically uses HTTPS

### Camera Not Working After Deployment
- **Check HTTPS**: Camera requires secure connection
- **Browser Permissions**: Grant camera access when prompted
- **iOS Safari**: May need to test on actual device, not simulator

### Service Worker Not Registering
- **HTTPS Required**: Service workers only work on HTTPS or localhost
- **Browser Console**: Check for registration errors
- **Hard Refresh**: Try Ctrl+Shift+R (Cmd+Shift+R on Mac)

### PWA Install Not Showing
- **HTTPS**: Must be on secure connection
- **Manifest**: Check `manifest.json` is accessible
- **Icons**: Ensure icon files exist and are correct size
- **Visit Twice**: Some browsers require 2+ visits before showing install prompt

## Updating Your Deployed App

### GitHub Pages / Git-based hosting:
```bash
# Make changes to your files
git add .
git commit -m "Description of changes"
git push origin main

# GitHub Pages will auto-deploy in 1-2 minutes
```

### Netlify/Vercel:
- Push to GitHub → Automatic deployment
- Or drag-and-drop new files in dashboard

## Custom Domain Setup

### GitHub Pages with Custom Domain:
1. Settings → Pages → Custom domain
2. Enter your domain: `expiry.yourdomain.com`
3. Add DNS records at your domain provider:
   ```
   Type: CNAME
   Name: expiry
   Value: YOUR-USERNAME.github.io
   ```
4. Enable "Enforce HTTPS" in GitHub Pages settings

### Netlify with Custom Domain:
1. Domain settings → Add custom domain
2. Follow DNS configuration instructions
3. Automatic HTTPS certificate provisioning

## Performance Optimization

### Recommended Additions:
1. **Compress Images**: Use TinyPNG for icon files
2. **Enable Caching**: Headers configured in service worker
3. **Minify Code**: For production, consider minifying JS/CSS
4. **Analytics**: Add Google Analytics if needed (optional)

## Mobile App Distribution

### Android (PWA):
- Install from browser as PWA
- Or package using PWABuilder: https://www.pwabuilder.com/

### iOS:
- Install from Safari as web app
- Add to Home Screen for app-like experience

## Monitoring & Maintenance

### Regular Checks:
- Test camera functionality monthly
- Verify service worker updates
- Check browser compatibility
- Monitor browser console for errors
- Test on different devices

### Version Updates:
When releasing new versions:
1. Update version in `app.js`, `sw.js`, and `manifest.json`
2. Update `CACHE_NAME` in `sw.js` to force refresh
3. Document changes in README
4. Test thoroughly before pushing
5. Deploy via git push

## Support Resources

- **PWA Testing**: https://web.dev/pwa-checklist/
- **Service Worker Testing**: Chrome DevTools → Application tab
- **Manifest Validation**: https://manifest-validator.appspot.com/
- **HTTPS Testing**: https://www.ssllabs.com/ssltest/

---

**You're all set!** Your Expiry Tracker should now be live and accessible from any device with a modern browser.

For the LIGHT-THEME repository, follow the same steps but use your actual repository name.
