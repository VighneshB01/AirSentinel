# 🚀 AirSentinel Netlify Deployment Guide

## Quick Deployment Steps

### Method 1: Netlify CLI (Recommended)

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**
   ```bash
   netlify login
   ```

3. **Navigate to frontend directory**
   ```bash
   cd airsentinel/frontend
   ```

4. **Build the project**
   ```bash
   npm install
   npm run build
   ```

5. **Deploy to Netlify**
   ```bash
   netlify deploy --prod --dir=dist
   ```

### Method 2: Netlify Dashboard (Drag & Drop)

1. **Build the project locally**
   ```bash
   cd airsentinel/frontend
   npm install
   npm run build
   ```

2. **Go to Netlify Dashboard**
   - Visit: https://app.netlify.com/
   - Login to your account

3. **Deploy**
   - Drag and drop the `dist` folder to Netlify
   - Or click "Add new site" → "Deploy manually"

### Method 3: Git Integration (Continuous Deployment)

1. **Push to GitHub/GitLab**
   ```bash
   git add .
   git commit -m "Deploy AirSentinel to Netlify"
   git push origin main
   ```

2. **Connect Repository in Netlify**
   - Go to Netlify Dashboard
   - Click "Add new site" → "Import from Git"
   - Connect your repository
   - Set build settings:
     - **Base directory**: `airsentinel/frontend`
     - **Build command**: `npm run build`
     - **Publish directory**: `airsentinel/frontend/dist`

## Environment Variables Setup

In Netlify Dashboard → Site Settings → Environment Variables, add:

```
VITE_FIREBASE_API_KEY=your-actual-firebase-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

## Build Settings

- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **Node version**: `18`

## Domain Configuration

1. **Custom Domain** (Optional)
   - Go to Domain Settings in Netlify
   - Add your custom domain
   - Configure DNS settings

2. **HTTPS**
   - Automatically enabled by Netlify
   - Force HTTPS redirect available in settings

## Performance Optimization

The deployment includes:
- ✅ Automatic compression (Gzip/Brotli)
- ✅ CDN distribution
- ✅ Caching headers for static assets
- ✅ SPA routing support
- ✅ Security headers

## Troubleshooting

### Build Fails
- Check Node.js version (should be 18+)
- Verify all dependencies are installed
- Check for TypeScript errors

### Environment Variables Not Working
- Ensure variables start with `VITE_`
- Check Netlify environment variables dashboard
- Restart deployment after adding variables

### Routing Issues
- Verify `_redirects` file is in place
- Check SPA redirect rules in `netlify.toml`

## Post-Deployment Checklist

- [ ] Site loads correctly
- [ ] All pages/tabs work
- [ ] Map displays properly
- [ ] Export functions work
- [ ] Simulation starts/stops
- [ ] Responsive design works
- [ ] HTTPS is enabled
- [ ] Custom domain configured (if applicable)

## Monitoring

- **Netlify Analytics**: Available in dashboard
- **Performance**: Check Core Web Vitals
- **Uptime**: Monitor via Netlify or external service
- **Logs**: Available in Netlify Functions tab

---

**Your AirSentinel app will be live at**: `https://your-site-name.netlify.app`