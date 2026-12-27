# Edu Compass - PWA (Progressive Web App) Requirements

## Overview
Edu Compass is designed as a **Progressive Web App (PWA)** that works on desktop, tablet, and mobile devices with or without internet connectivity.

## Status
- **Phase 2 (Current):** PWA infrastructure foundation - responsive design, manifest, security headers
- **Phase 9:** Full PWA implementation - service workers, offline caching, background sync

## Phase 2: Foundation Requirements (Complete)

### 1. Responsive Design ✓
- **Desktop:** Full width layout with optimal reading width constraints
- **Tablet:** Adapted grid layouts (1 column to 2-3 columns based on breakpoints)
- **Mobile:** Single column layout with mobile-optimized spacing
- **Implementation:** Tailwind CSS breakpoints (sm, md, lg, xl, 2xl)

**Breakpoints:**
- Mobile: < 640px (default single column)
- Tablet: 640px - 1024px (md: 2-3 columns)
- Desktop: > 1024px (lg: full multi-column layout)

**Pages with responsive design:**
- `/login` - Centered card, responsive padding
- `/register` - Centered card, responsive padding
- `/dashboard` - Responsive grid layout (1 col mobile, 3 col desktop)

### 2. Web App Manifest ✓
**File:** `frontend/public/manifest.json`

**Includes:**
- App name and short name
- App description
- Start URL and scope
- Display mode: `standalone` (full-screen app experience)
- Theme and background colors
- Icons (SVG, 192x192, 512x512, maskable)
- Screenshots for app stores
- App shortcuts (Dashboard, Careers)
- Categories: education

### 3. Mobile Meta Tags ✓
**File:** `frontend/index.html`

**Tags:**
- `viewport`: `width=device-width, initial-scale=1.0`
- `mobile-web-app-capable`: Enable home screen install on Android
- `apple-mobile-web-app-capable`: Enable home screen install on iOS
- `apple-mobile-web-app-status-bar-style`: `black-translucent`
- `apple-mobile-web-app-title`: App name on iOS home screen
- `application-name`: App name on Android
- `theme-color`: Brand color (#0c2d4f)

### 4. Security Headers (Backend)
**Implementation:** `backend/src/middleware/` (Helmet.js)

**Headers:**
- `Content-Security-Policy`: Prevent XSS attacks
- `X-Frame-Options`: Prevent clickjacking
- `X-Content-Type-Options`: Prevent MIME sniffing
- `Strict-Transport-Security`: Enforce HTTPS
- `Referrer-Policy`: Control referrer data
- `Permissions-Policy`: Control feature access

### 5. No Credential Caching
**Mandatory Security Requirement:** 
- Access tokens are **never** stored in `localStorage`, `sessionStorage`, or `IndexedDB`
- Access tokens are **returned in HTTP response body** only
- Refresh tokens are stored in **HttpOnly cookies** (backend BFF pattern)
- Logout clears all credentials and cookies

**Rationale:** Protects against XSS attacks and credential theft via JavaScript

## Phase 9: Full PWA Implementation (Future)

### Service Worker
- Cache static assets (HTML, CSS, JS, images)
- Implement cache-first strategy for static content
- Network-first strategy for API calls with fallback
- Background sync for offline operations

### Offline Support
- Offline indicator on UI
- Offline-safe operations (read-only, queue writes)
- Sync pending operations when connection restored

### Advanced Features
- Push notifications for mentorship updates
- Periodic background sync for mentor matches
- App update notifications

## Browser Support
- **Desktop:** Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Mobile:** Android Chrome, Safari on iOS 11+, Samsung Internet
- **Progressive:** Features degrade gracefully on older browsers

## Installation Instructions

### Desktop (Chrome/Edge)
1. Open Edu Compass URL in browser
2. Click the install icon in address bar
3. Click "Install"
4. App appears in Start Menu and system apps

### Mobile (Android)
1. Open Edu Compass in Chrome
2. Tap menu (three dots)
3. Select "Install app" or "Add to Home Screen"
4. App appears on home screen

### Mobile (iOS)
1. Open Edu Compass in Safari
2. Tap Share
3. Select "Add to Home Screen"
4. App appears on home screen

## Testing Checklist

### Responsive Design
- [ ] Test on mobile (375px, 425px)
- [ ] Test on tablet (768px, 1024px)
- [ ] Test on desktop (1920px, 2560px)
- [ ] All text readable without zoom
- [ ] All buttons and inputs accessible with touch
- [ ] No horizontal scrolling on any device

### Mobile Meta Tags
- [ ] Viewport meta tag present and correct
- [ ] App can be installed on Android
- [ ] App can be installed on iOS
- [ ] Status bar colors correct on mobile
- [ ] App title displays correctly on home screen

### Security
- [ ] No credentials in localStorage/sessionStorage
- [ ] Refresh token in HttpOnly cookie only
- [ ] Security headers present in HTTP responses
- [ ] HTTPS enforced in production
- [ ] CSP prevents inline scripts

### Performance
- [ ] Page load time < 3s on 4G
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3.5s
- [ ] Lighthouse score > 90

## Resources
- [MDN - Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Web Manifest Spec](https://www.w3.org/TR/appmanifest/)
- [Chrome DevTools - PWA](https://developer.chrome.com/docs/devtools/progressive-web-apps/)
- [PWA Checklist](https://web.dev/pwa-checklist/)

## Permanent Project Requirement
This PWA-ready architecture is a **permanent requirement** for Edu Compass and must be maintained in all future phases. All new pages and features must follow the responsive design principles and security guidelines established in Phase 2.

---
**Updated:** Phase 2  
**Status:** Foundation Complete
