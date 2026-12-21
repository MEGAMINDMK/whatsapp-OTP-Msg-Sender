# whatsapp-OTP-Msg-Sender
whatsapp OTP / Msg Sender

# WhatsApp OTP Sender

Send OTP messages via WhatsApp Web using Selenium.

## Prerequisites

- Node.js (v22+ recommended, required by `selenium-webdriver` 4.48+)
- Google Chrome installed
- ChromeDriver matching your Chrome version (auto-downloaded on first failure, or place `chromedriver.exe` in the project root)
- A WhatsApp account to scan the QR code on first run

## Setup

```bash
npm install
npm start
```

The server runs on **http://localhost:5192**.

On first startup, a Chrome window opens WhatsApp Web — scan the QR code with your phone. The session is saved in `chrome-profile/` so subsequent runs skip the QR step.

## API

Base URL: `http://localhost:5192`

### 1. Send OTP — `POST /api/send-otp`

Send an OTP message to a Pakistani number. The `number` field accepts formats like `+923459065349`, `03459065349`, or `923459065349` (spaces are stripped; leading `+` and `0` are handled).

```bash
curl -X POST http://localhost:5192/api/send-otp \
  -H "Content-Type: application/json" \
  -d '{"number":"03459868329","otp":"123456"}'
```

**Response codes:**
- `200` — OTP sent
- `400` — Missing/invalid fields or invalid phone format
- `503` — WhatsApp not ready (QR not scanned)
- `500` — Send failure

**Example success response:**

```json
{
  "success": true,
  "data": {
    "success": true,
    "number": "03459868329",
    "otp": "123456",
    "message": "Your OTP is: 123456",
    "timestamp": "2025-01-01T00:00:00.000Z"
  }
}
```

### 2. Check WhatsApp Status — `GET /api/status`

Check whether WhatsApp Web is connected and ready.

```bash
curl http://localhost:5192/api/status
```

### 3. Get Message History — `GET /api/history`

Retrieve the last 50 messages sent through the API.

```bash
curl http://localhost:5192/api/history
```

### 4. Fetch the Web UI — `GET /`

Fetch the HTML interface served by the Express app.

```bash
curl http://localhost:5192/
```

### 5. Send OTP + Pretty Print with `jq`

Same as command #1, but pipes the response through `jq` for readable JSON output.

```bash
curl -s -X POST http://localhost:5192/api/send-otp \
  -H "Content-Type: application/json" \
  -d '{"number":"03459868329","otp":"123456"}' | jq
```

## Notes

- The server port is hardcoded to **5192** in `server.js`.
- `whatsapp-sender.js` tries to locate `chromedriver.exe` in several locations (project root, `extraResources/file`, `node_modules/chromedriver/lib/chromedriver`, or system `PATH`). If Chrome fails to start due to a version mismatch, it attempts to download the matching ChromeDriver automatically from the Chrome for Testing endpoints.
- Message history is stored in memory only (resets on server restart).
