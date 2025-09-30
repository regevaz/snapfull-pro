# SnapFull Pro - Pre-Submission Testing Checklist

## 🧪 **Core Functionality Tests**

### Single Page Capture
- [ ] **Basic capture** - Works on simple pages (example.com)
- [ ] **Long page capture** - Works on very long pages (Tiuli.com)
- [ ] **Dynamic content** - Works on pages with JavaScript (GitHub, Stack Overflow)
- [ ] **Different page types** - Works on various website layouts
- [ ] **Error handling** - Shows appropriate errors for invalid URLs

### Premium Features (Mock Mode)
- [ ] **Batch mode locked** - Shows paywall for free users
- [ ] **Payment flow** - Mock payment works (if testing Pro features)
- [ ] **UI updates** - Pro badge appears after "payment"
- [ ] **Batch capture** - Works when unlocked (test with 2-3 URLs)

### Performance Tests
- [ ] **Rate limiting** - No "MAX_CAPTURE_VISIBLE_TAB_CALLS_PER_SECOND" errors
- [ ] **Memory usage** - Extension doesn't slow down browser
- [ ] **Large pages** - Handles very long pages without crashing
- [ ] **Multiple captures** - Can capture multiple pages in sequence

## 🔍 **Browser Compatibility Tests**

### Chrome Versions
- [ ] **Chrome 120+** - Latest version
- [ ] **Chrome 115+** - Older but supported version
- [ ] **Chrome Beta** - Beta version compatibility

### Different Page Types
- [ ] **HTTP pages** - http://example.com
- [ ] **HTTPS pages** - https://github.com
- [ ] **Local pages** - file:// URLs
- [ ] **Complex pages** - E-commerce, social media, news sites

## 🎯 **User Experience Tests**

### Interface
- [ ] **Popup opens** - Clicking extension icon works
- [ ] **Keyboard shortcut** - Alt+Shift+P works
- [ ] **Mode switching** - Single/Batch mode toggle works
- [ ] **Progress indication** - Progress bar shows during capture
- [ ] **Success feedback** - Success message appears

### Error Scenarios
- [ ] **Invalid URLs** - Shows appropriate error message
- [ ] **Chrome internal pages** - Shows "invalid URL" error
- [ ] **Network errors** - Handles offline/connection issues
- [ ] **Permission denied** - Handles blocked pages gracefully

## 📱 **Device/Resolution Tests**

### Different Screen Sizes
- [ ] **Desktop (1920x1080)** - Standard desktop resolution
- [ ] **Laptop (1366x768)** - Common laptop resolution
- [ ] **High DPI (2560x1440)** - High resolution displays
- [ ] **Small screen (1024x768)** - Minimum supported resolution

### Zoom Levels
- [ ] **100% zoom** - Default zoom level
- [ ] **125% zoom** - Slightly zoomed
- [ ] **150% zoom** - More zoomed
- [ ] **200% zoom** - High zoom level

## 🔒 **Security Tests**

### Permissions
- [ ] **Minimal permissions** - Only requests necessary permissions
- [ ] **No data collection** - Doesn't collect unnecessary data
- [ ] **Secure communication** - All external requests use HTTPS
- [ ] **Content Security Policy** - No CSP violations

### Privacy
- [ ] **Local processing** - Screenshots processed locally
- [ ] **No tracking** - No user tracking or analytics
- [ ] **Data retention** - No unnecessary data storage
- [ ] **Third-party services** - Only ExtensionPay for payments

## 🚀 **Performance Benchmarks**

### Capture Speed
- [ ] **Simple page** - Completes in under 5 seconds
- [ ] **Medium page** - Completes in under 15 seconds
- [ ] **Long page** - Completes in under 30 seconds
- [ ] **Very long page** - Completes in under 60 seconds

### Memory Usage
- [ ] **Before capture** - Baseline memory usage
- [ ] **During capture** - Memory usage during processing
- [ ] **After capture** - Memory returns to baseline
- [ ] **Multiple captures** - No memory leaks

## 📋 **Store Submission Readiness**

### Assets
- [ ] **Icons** - All required sizes (16, 48, 128px)
- [ ] **Screenshots** - 5 screenshots at 1280x800px
- [ ] **Promotional images** - Small and large tiles
- [ ] **Privacy policy** - Hosted and accessible

### Documentation
- [ ] **Manifest.json** - All required fields
- [ ] **Store listing** - Name, description, keywords
- [ ] **Category** - Productivity selected
- [ ] **Permissions** - Justified and minimal

### Final Checks
- [ ] **No console errors** - Clean console output
- [ ] **No warnings** - No Chrome warnings
- [ ] **Fast loading** - Extension loads quickly
- [ ] **Stable operation** - No crashes or hangs

## 🐛 **Known Issues to Fix**

### Before Submission
- [ ] **Rate limiting** - Ensure no quota exceeded errors
- [ ] **Error handling** - All error cases handled gracefully
- [ ] **UI consistency** - All UI elements work properly
- [ ] **Performance** - No performance issues

### After Testing
- [ ] **Document issues** - Note any remaining issues
- [ ] **Plan fixes** - Schedule fixes for post-launch
- [ ] **User feedback** - Plan for user feedback collection
- [ ] **Updates** - Plan for regular updates

---

## 🎯 **Testing Commands**

### Quick Test
```bash
# Test on different websites
1. https://example.com
2. https://github.com
3. https://stackoverflow.com
4. https://www.tiuli.com/points-of-interest/159/...
5. https://www.wikipedia.org
```

### Performance Test
```bash
# Test capture speed
1. Start timer
2. Click extension
3. Wait for completion
4. Record time
5. Repeat 5 times
6. Calculate average
```

### Error Test
```bash
# Test error scenarios
1. chrome://extensions/ (should show error)
2. Invalid URL (should show error)
3. Offline page (should handle gracefully)
4. Blocked page (should show appropriate message)
```

---

**Ready for Chrome Web Store submission! 🚀**
