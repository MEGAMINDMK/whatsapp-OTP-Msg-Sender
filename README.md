# whatsapp-OTP-Msg-Sender
whatsapp OTP / Msg Sender

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WhatsApp OTP Sender - API Curl Commands</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 40px 20px;
            color: #333;
        }

        .container {
            max-width: 900px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            padding: 40px;
        }

        h1 {
            font-size: 28px;
            margin-bottom: 10px;
            text-align: center;
            color: #333;
        }

        .subtitle {
            text-align: center;
            color: #666;
            margin-bottom: 30px;
            font-size: 14px;
        }

        .section {
            margin-bottom: 30px;
        }

        .section-title {
            font-size: 18px;
            font-weight: 600;
            color: #333;
            margin-bottom: 10px;
            padding-left: 12px;
            border-left: 4px solid #667eea;
        }

        .description {
            color: #666;
            font-size: 14px;
            margin-bottom: 12px;
            padding-left: 12px;
        }

        .code-block {
            background: #1e1e2e;
            color: #e0e0e0;
            border-radius: 10px;
            padding: 16px 20px;
            font-family: 'Courier New', Consolas, monospace;
            font-size: 14px;
            line-height: 1.6;
            overflow-x: auto;
            white-space: pre-wrap;
            word-break: break-word;
            position: relative;
        }

        .code-block .comment {
            color: #6a9955;
        }

        .code-block .cmd {
            color: #9cdcfe;
        }

        .code-block .url {
            color: #ce9178;
        }

        .code-block .header {
            color: #dcdcaa;
        }

        .code-block .data {
            color: #b5cea8;
        }

        .copy-btn {
            position: absolute;
            top: 10px;
            right: 10px;
            background: #667eea;
            color: white;
            border: none;
            border-radius: 6px;
            padding: 6px 12px;
            font-size: 12px;
            cursor: pointer;
            transition: background 0.2s;
        }

        .copy-btn:hover {
            background: #5568d3;
        }

        .note {
            background: #f8f9fa;
            border-left: 4px solid #f59e0b;
            padding: 12px 16px;
            border-radius: 6px;
            font-size: 13px;
            color: #555;
            margin-top: 10px;
        }

        .note strong {
            color: #333;
        }

        .response {
            background: #f8f9fa;
            border-left: 4px solid #10b981;
            padding: 12px 16px;
            border-radius: 6px;
            font-size: 13px;
            color: #555;
            margin-top: 10px;
            font-family: 'Courier New', Consolas, monospace;
            white-space: pre-wrap;
        }

        @media (max-width: 600px) {
            .container {
                padding: 20px;
            }

            h1 {
                font-size: 22px;
            }

            .code-block {
                font-size: 12px;
                padding: 12px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>💬 WhatsApp OTP Sender</h1>
        <p class="subtitle">API Curl Commands — Server runs on <strong>http://localhost:5192</strong></p>

        <!-- 1. Send OTP -->
        <div class="section">
            <div class="section-title">1. Send OTP (POST /api/send-otp)</div>
            <p class="description">
                Send an OTP message to a Pakistani number. The <code>number</code> field accepts formats like
                <code>+923459065349</code>, <code>03459065349</code>, or <code>923459065349</code>.
            </p>
            <div class="code-block">
                <button class="copy-btn" onclick="copyCode(this)">Copy</button>
<span class="cmd">curl -X POST</span> <span class="url">http://localhost:5192/api/send-otp</span> \
  <span class="header">-H</span> <span class="data">"Content-Type: application/json"</span> \
  <span class="header">-d</span> <span class="data">'{"number":"03459868329","otp":"123456"}'</span>
            </div>
            <div class="note">
                <strong>Notes:</strong> Returns <strong>503</strong> if WhatsApp isn't ready (QR not scanned),
                <strong>400</strong> for missing/invalid fields, and <strong>500</strong> on send failure.
            </div>
        </div>

        <!-- 2. Check Status -->
        <div class="section">
            <div class="section-title">2. Check WhatsApp Status (GET /api/status)</div>
            <p class="description">
                Check whether WhatsApp Web is connected and ready to send messages.
            </p>
            <div class="code-block">
                <button class="copy-btn" onclick="copyCode(this)">Copy</button>
<span class="cmd">curl</span> <span class="url">http://localhost:5192/api/status</span>
            </div>
        </div>

        <!-- 3. Get History -->
        <div class="section">
            <div class="section-title">3. Get Message History (GET /api/history)</div>
            <p class="description">
                Retrieve the last 50 messages sent through the API.
            </p>
            <div class="code-block">
                <button class="copy-btn" onclick="copyCode(this)">Copy</button>
<span class="cmd">curl</span> <span class="url">http://localhost:5192/api/history</span>
            </div>
        </div>

        <!-- 4. Fetch UI -->
        <div class="section">
            <div class="section-title">4. Fetch the Web UI (GET /)</div>
            <p class="description">
                Fetch the HTML interface served by the Express app.
            </p>
            <div class="code-block">
                <button class="copy-btn" onclick="copyCode(this)">Copy</button>
<span class="cmd">curl</span> <span class="url">http://localhost:5192/</span>
            </div>
        </div>

        <!-- 5. Pretty print with jq -->
        <div class="section">
            <div class="section-title">5. Send OTP + Pretty Print with jq</div>
            <p class="description">
                Same as command #1, but pipe the response through <code>jq</code> for readable JSON output.
            </p>
            <div class="code-block">
                <button class="copy-btn" onclick="copyCode(this)">Copy</button>
<span class="cmd">curl -s -X POST</span> <span class="url">http://localhost:5192/api/send-otp</span> \
  <span class="header">-H</span> <span class="data">"Content-Type: application/json"</span> \
  <span class="header">-d</span> <span class="data">'{"number":"03459868329","otp":"123456"}'</span> | jq
            </div>
        </div>

        <!-- Example Response -->
        <div class="section">
            <div class="section-title">Example Success Response</div>
            <div class="response">{
  "success": true,
  "data": {
    "success": true,
    "number": "03459868329",
    "otp": "123456",
    "message": "Your OTP is: 123456",
    "timestamp": "2025-01-01T00:00:00.000Z"
  }
}</div>
        </div>
    </div>

    <script>
        function copyCode(btn) {
            const codeBlock = btn.parentElement;
            // Clone and strip the button so we only copy the command text
            const clone = codeBlock.cloneNode(true);
            const btnClone = clone.querySelector('.copy-btn');
            if (btnClone) btnClone.remove();
            const text = clone.innerText.trim();

            navigator.clipboard.writeText(text).then(() => {
                const original = btn.textContent;
                btn.textContent = 'Copied!';
                setTimeout(() => { btn.textContent = original; }, 1500);
            }).catch(() => {
                // Fallback for older browsers
                const textarea = document.createElement('textarea');
                textarea.value = text;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                btn.textContent = 'Copied!';
                setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
            });
        }
    </script>
</body>
</html>
