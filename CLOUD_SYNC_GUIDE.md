# ☁️ Cloud Sync User Guide

Complete guide to using the cloud sync feature in your GS1 Inventory Scanner.

## 🎯 What is Cloud Sync?

Cloud sync allows you to:
- ✅ **Backup** your inventory data to a secure server
- ✅ **Access** your data from multiple devices
- ✅ **Sync** automatically when adding items
- ✅ **Restore** data if you change devices
- ✅ **Share** inventory across team members (same API key)

## 🔄 Two Modes of Operation

### 📱 Local-Only Mode (Default)
- Data stored ONLY on your device (IndexedDB)
- Works completely offline
- No account needed
- Data lost if browser cache cleared
- Cannot access from other devices

### ☁️ Cloud Sync Mode
- Data stored on your device AND in cloud
- Accessible from any device
- Requires API key
- Data persists even if cache cleared
- Can sync across multiple devices

## 🚀 Getting Started with Cloud Sync

### Step 1: Enable Cloud Sync

1. Open the inventory scanner app
2. Find the **"☁️ Cloud Sync"** section
3. Toggle the switch to **ON**
4. The cloud settings panel will appear

### Step 2: Get an API Key

**Option A: Register New Account**

1. Click **"🔑 Register New Account"**
2. Enter a username (e.g., "john_warehouse")
3. Enter your email (e.g., "john@company.com")
4. Click OK
5. **IMPORTANT**: Copy and save your API key!

```
Example API Key:
a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8s9t0u1v2w3x4y5z6
```

**⚠️ Save this API key! You'll need it to sync from other devices.**

**Option B: Use Existing API Key**

1. If you already have an API key from another device
2. Paste it into the "API Key" field
3. Click "🔌 Test Connection"

### Step 3: Test Connection

1. Enter your API key
2. Click **"🔌 Test Connection"**
3. Should show: `✅ Connected as [your_username]`

### Step 4: Sync Your Data

**Automatic Sync (Recommended)**
- When cloud sync is enabled, items sync automatically when you add them
- No manual action needed!

**Manual Sync**
1. Click **"🔄 Sync All Items Now"**
2. All local items will be uploaded to cloud
3. Shows: `✅ Synced! Added: X, Merged: Y`

## 📱 Multi-Device Setup

### Scenario: Use on Phone and Tablet

**On First Device (Phone):**
1. Enable cloud sync
2. Register account → Get API key
3. Save API key somewhere safe
4. Add items (they sync automatically)

**On Second Device (Tablet):**
1. Open the app
2. Enable cloud sync
3. Enter the SAME API key from phone
4. Test connection
5. Click "Sync All Items Now" to download data

**Result:** Both devices now share the same inventory! ✨

## 🔐 Sharing with Team

### Share Inventory with Colleagues

**Method 1: Share API Key (Simple)**
1. Give your API key to team members
2. They enable cloud sync
3. Enter your API key
4. Everyone sees the same inventory

**⚠️ Warning**: Anyone with the API key can view/edit data!

**Method 2: Create Team Account (Recommended)**
1. Create a dedicated account for your team
2. Use a shared email (e.g., warehouse@company.com)
3. Share the API key with team only
4. All team members sync to same inventory

## 📊 How Syncing Works

### When You Add an Item

```
1. Item saved to local IndexedDB (instant)
   ↓
2. If cloud sync enabled:
   ↓
3. Item sent to cloud server (background)
   ↓
4. Server checks for duplicates (auto-merge)
   ↓
5. Item stored in cloud database
   ↓
6. Available on all your devices!
```

### Auto-Merge Logic (Cloud)

**Same as local:**
- Same barcode + batch + expiry = **MERGE**
- Different batch or expiry = **NEW ENTRY**

**Example:**
```
Phone adds: Barcode 123, Batch A, Qty 5
Tablet adds: Barcode 123, Batch A, Qty 3
Cloud result: Barcode 123, Batch A, Qty 8 ✅
```

## 🛠️ Settings & Configuration

### API Base URL

**Default**: `http://localhost:3000` (for testing)

**Production**: `https://your-domain.com` (your deployed API)

**When to change:**
- Using a deployed server (not localhost)
- Custom port (e.g., `http://localhost:5000`)

### Saving Settings

Settings are saved automatically:
- ✅ Cloud sync on/off
- ✅ API base URL
- ✅ API key (stored in localStorage)

**Data persists** even after closing browser!

## 📥 Export Options

### Local Export (CSV)
- Click "📥 Export CSV" in main interface
- Downloads data from local IndexedDB
- Works even if cloud sync is off

### Cloud Export (CSV via API)
- Available through API endpoint
- Can export from any device with API key
- Useful for backups

**API Export Example:**
```
GET https://your-api.com/api/items/export/csv
Header: X-API-Key: your_api_key

Downloads CSV file
```

## 🔒 Security & Privacy

### What's Stored in Cloud

- ✅ Item data (barcode, description, quantity, etc.)
- ✅ Your username and email
- ✅ Timestamps

### What's NOT Stored

- ❌ Passwords (API key is your credential)
- ❌ Payment information
- ❌ Personal identification
- ❌ Camera images

### API Key Security

**DO:**
- ✅ Keep API key secret
- ✅ Store in password manager
- ✅ Use unique API key per team
- ✅ Change if compromised

**DON'T:**
- ❌ Share publicly
- ❌ Post in forums/chat
- ❌ Commit to GitHub
- ❌ Email unencrypted

### Delete Your Data

**Local Data:**
1. Click "🗑️ Clear All"
2. Or clear browser data

**Cloud Data:**
1. Contact server admin
2. Or use API to delete:
```
DELETE https://your-api.com/api/items
Header: X-API-Key: your_api_key
```

## 🐛 Troubleshooting

### "❌ Connection failed"

**Possible causes:**
- Server is offline
- Wrong API base URL
- Network issues
- CORS blocked

**Solutions:**
1. Check server is running
2. Verify API base URL
3. Test: `curl http://localhost:3000/api/health`
4. Check browser console for errors

### "❌ Invalid API key"

**Possible causes:**
- Typo in API key
- Extra spaces
- Account deleted
- Wrong server

**Solutions:**
1. Double-check API key (copy-paste)
2. Remove any extra spaces
3. Try registering new account
4. Verify server URL

### "⚠️ Sync failed"

**Possible causes:**
- Network timeout
- Server error
- Invalid data

**Solutions:**
1. Check internet connection
2. Try again in a moment
3. Check server logs
4. Verify item data is valid

### Items Not Appearing on Other Device

**Checklist:**
1. ✅ Cloud sync enabled on both devices?
2. ✅ Same API key on both devices?
3. ✅ Connected to same server URL?
4. ✅ Clicked "Test Connection" successfully?
5. ✅ Tried "Sync All Items Now"?

**If still not working:**
- Check both devices are online
- Refresh the page
- Check server is running
- Verify API responses

## 💡 Best Practices

### For Solo Use
1. ✅ Enable cloud sync immediately
2. ✅ Register account and save API key
3. ✅ Sync regularly
4. ✅ Keep API key backed up

### For Team Use
1. ✅ Create dedicated team account
2. ✅ Share API key securely (not via email)
3. ✅ Train team on sync feature
4. ✅ Export CSV backups weekly
5. ✅ Monitor for duplicate entries

### For Production
1. ✅ Use HTTPS for API (secure)
2. ✅ Deploy to reliable hosting
3. ✅ Set up database backups
4. ✅ Monitor server health
5. ✅ Keep API updated

## 📊 Sync Status Indicators

| Status | Meaning |
|--------|---------|
| `✅ Connected as [user]` | Successfully connected |
| `❌ Connection failed` | Cannot reach server |
| `❌ Server offline` | Server not responding |
| `⚠️ Enable cloud sync first` | Toggle is off |
| `✅ Last sync: [time]` | Last successful sync |
| `🔄 Syncing...` | Upload in progress |

## 🎓 Quick Reference

### Enable Sync
```
1. Toggle "Cloud Sync" ON
2. Register or enter API key
3. Test connection
4. Done!
```

### Add Item (Auto-Sync)
```
1. Scan/enter item details
2. Click "Add Item"
3. Item auto-syncs to cloud
4. Immediately available on other devices
```

### Manual Sync All
```
1. Click "Sync All Items Now"
2. Wait for confirmation
3. Data now in cloud
```

### Use on Second Device
```
1. Enable cloud sync
2. Enter SAME API key
3. Test connection
4. Sync all items
5. Access shared inventory
```

## 🆘 Need More Help?

### Check Status
1. Open browser console (F12)
2. Look for sync messages
3. Check network tab
4. Verify API responses

### Test API Manually
```bash
# Test server health
curl http://localhost:3000/api/health

# Test authentication
curl -H "X-API-Key: your_key" http://localhost:3000/api/users/me

# Get items
curl -H "X-API-Key: your_key" http://localhost:3000/api/items
```

### Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| Can't register | Check server is running |
| API key not working | Re-enter without spaces |
| Items not syncing | Check network connection |
| Server not found | Verify API base URL |
| Sync very slow | Check server performance |

---

**Remember**: Cloud sync is optional! The app works perfectly fine in local-only mode if you don't need multi-device access. 📱
