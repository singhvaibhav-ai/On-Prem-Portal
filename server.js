const express = require("express");
const path = require("path");
const app = express();
const PORT = 3000;

// --- 1. THE FIREWALL MIDDLEWARE (The Security Guard) ---
app.use((req, res, next) => {
  // Get the Visitor's IP
  let clientIp = req.socket.remoteAddress;

  // Fix for IP format (Node sometimes shows ::ffff:192.168...)
  if (clientIp.substr(0, 7) == "::ffff:") {
    clientIp = clientIp.substr(7);
  }

  console.log(`Connection attempt from IP: ${clientIp}`);

  // THE RULE: Allow only Localhost (You) or Local WiFi IPs
  const isLocalNetwork =
    clientIp === "127.0.0.1" ||
    clientIp === "::1" ||
    clientIp.startsWith("192.168.") ||
    clientIp.startsWith("172.") ||
    clientIp.startsWith("10.");

  if (isLocalNetwork) {
    next(); // ALLOW: Go to the next step
  } else {
    // BLOCK: Show Access Denied Page
    res.status(403).send(`
            <div style="font-family: sans-serif; text-align: center; padding-top: 50px;">
                <h1 style="color: red; font-size: 50px;">⛔ ACCESS DENIED</h1>
                <h2>Public Internet Access is Forbidden.</h2>
                <p>Your IP: <b>${clientIp}</b> is not part of the Intranet.</p>
                <p>Please connect to the Campus/Office WiFi to access CuraBuddy.</p>
            </div>
        `);
  }
});

// --- 2. STATIC FILES MIDDLEWARE ---
app.use(express.static(__dirname));

// --- 3. THE DASHBOARD ROUTE ---
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "dashboard.html"));
});

// --- START SERVER ---
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ CuraBuddy Secure Server Running!`);
  console.log(`👉 Access locally: http://localhost:${PORT}`);
  console.log(
    `👉 Access via WiFi: Find your IP (ipconfig/ifconfig) and use http://YOUR_IP:${PORT}`
  );
});
