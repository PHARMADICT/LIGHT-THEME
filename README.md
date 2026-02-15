# Expiry Tracker v5.0.0

Modern Progressive Web App (PWA) for pharmacy expiry tracking with advanced GS1 barcode parsing, GTIN-RMS product matching, and camera scanner integration.

## Features

### 📱 Core Functionality
- **GS1 Barcode Parsing**: Automatically extracts GTIN, expiry date, batch number, and serial number from GS1-formatted barcodes
- **Camera Scanner**: Built-in camera-based barcode scanner using html5-qrcode library
- **Product Matching**: Match GTINs against master product database with intelligent fuzzy matching
- **Auto-Save**: All scans are automatically saved to IndexedDB
- **Offline-First**: Full PWA support with service worker for offline functionality

### 📊 Data Management
- **Master Product Database**: Upload CSV files containing product information (barcode, name, RMS code)
- **Export to CSV**: Export scanned items with all details (RMS, GTIN, description, expiry, batch, qty, etc.)
- **Backup & Restore**: Create and restore full database backups in JSON format
- **Smart Filtering**: Filter items by status (All, Expired, Expiring Soon, Good)
- **Search**: Full-text search across product names, GTINs, and batch numbers

### 🎨 User Interface
- **Modern Design**: Clean, responsive Material Design-inspired interface
- **Dashboard**: Real-time statistics showing expired, expiring, and good items
- **Status Color Coding**: Visual indicators for product status
- **Edit Mode**: Modify scanned items with detailed form
- **Quick Actions**: Side menu with shortcuts for common tasks

### 🔧 Technical Features
- **IndexedDB Storage**: Persistent local database for history and master data
- **Progressive Web App**: Installable on mobile and desktop
- **Responsive Design**: Works on all screen sizes
- **Service Worker**: Offline caching and fast loading
- **Camera Support**: Multi-format barcode scanning (QR, DataMatrix, EAN, Code128, etc.)

## Installation

### Option 1: Web Hosting
1. Upload all files to your web server
2. Ensure HTTPS is enabled (required for PWA and camera access)
3. Access via browser
4. Install as PWA using browser's "Add to Home Screen" option

### Option 2: Local Development
```bash
# Clone or download the repository
cd expiry-tracker

# Serve with any static server, e.g.:
python3 -m http.server 8000
# OR
npx serve

# Open browser to http://localhost:8000
```

## File Structure
```
expiry-tracker/
├── index.html          # Main HTML file
├── styles.css          # CSS styles
├── app.js             # Application logic
├── sw.js              # Service worker
├── manifest.json      # PWA manifest
├── icon-192.png       # App icon (192x192)
├── icon-512.png       # App icon (512x512)
└── README.md          # This file
```

## Usage

### First Time Setup
1. **Upload Master Data** (Optional):
   - Go to Settings page
   - Upload a CSV file with product information
   - Format: `barcode,name,rms` (headers required)
   - Example:
     ```
     barcode,name,rms
     01234567890128,Aspirin 100mg,ASP001
     09876543210128,Ibuprofen 200mg,IBU002
     ```

### Scanning Items
1. **Using Camera**:
   - Click "Open Camera Scanner" button
   - Point camera at barcode
   - Scan will process automatically

2. **Manual Entry**:
   - Paste or type barcode into input field
   - Press Enter to process

### Viewing Data
- **Dashboard**: Shows recent scans and statistics
- **History**: View all scanned items with filtering and search
- **Export**: Download data as CSV for external analysis

### Editing Items
- Click "Edit" button on any item card
- Modify product name, expiry, batch, quantity, etc.
- Changes sync to master database automatically

## GS1 Format Support

The app parses these GS1 Application Identifiers:
- **AI (01)**: GTIN (14 digits)
- **AI (17)**: Expiry date (YYMMDD format)
- **AI (10)**: Batch/Lot number
- **AI (21)**: Serial number

Example GS1 barcode:
```
(01)01234567890128(17)251231(10)BATCH123(21)SERIAL456
```

## Browser Compatibility

- **Chrome/Edge**: Full support
- **Safari**: Full support (iOS 11.3+)
- **Firefox**: Full support
- **Camera scanning requires HTTPS** (except localhost)

## Data Privacy

- All data stored locally in browser's IndexedDB
- No data sent to external servers
- Export and backup features for data portability
- Clear all data option available in settings

## Customization

### Expiry Warning Period
Edit `CONFIG.EXPIRY_SOON_DAYS` in `app.js` (default: 90 days):
```javascript
const CONFIG = {
  EXPIRY_SOON_DAYS: 90  // Change this value
};
```

### Theme Colors
Edit CSS variables in `styles.css`:
```css
:root {
  --primary: #2196F3;   /* Main color */
  --danger: #f44336;    /* Expired items */
  --warning: #ff9800;   /* Expiring soon */
  --success: #4CAF50;   /* Good items */
}
```

## Troubleshooting

### Camera Not Working
- Ensure HTTPS is enabled
- Grant camera permissions in browser
- Check if camera is not being used by another app

### Items Not Saving
- Check browser console for errors
- Ensure IndexedDB is enabled
- Try clearing browser cache and reloading

### Master Data Not Loading
- Verify CSV format (comma-separated with headers)
- Check file encoding (UTF-8 recommended)
- Ensure barcode column is present

## Technical Details

### Database Schema

**History Store:**
```javascript
{
  id: auto-increment,
  gtin: string,
  name: string,
  rms: string,
  expiry: string (YYMMDD),
  expiryISO: string (YYYY-MM-DD),
  expiryDisplay: string (DD/MM/YYYY),
  batch: string,
  serial: string,
  qty: number,
  supplier: string,
  returnable: string,
  timestamp: number
}
```

**Master Store:**
```javascript
{
  barcode: string (primary key),
  name: string,
  rms: string
}
```

## License

MIT License - Free for personal and commercial use

## Credits

**Developed by:** VYSAKH  
**Version:** 5.0.0  
**Libraries Used:**
- [html5-qrcode](https://github.com/mebjas/html5-qrcode) - Camera scanning

## Support

For issues or feature requests, please create an issue in the repository.

---

**Note**: This is a client-side only application. No backend server required. All data processing happens in the browser.
