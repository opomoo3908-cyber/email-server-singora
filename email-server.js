// ═══════════════════════════════════════════════════════════════
//  email-server.js — SMTP Email Server สำหรับระบบใบสั่งซื้อ
//  deploy ฟรีบน Render
//  ตั้งค่า environment:
//    SMTP_USER=opomoo3908@gmail.com
//    SMTP_PASS=xqoh udmc iluk xjkm
// ═══════════════════════════════════════════════════════════════

const http = require('http');
const nodemailer = require('nodemailer');

const SMTP_USER = process.env.SMTP_USER || 'opomoo3908@gmail.com';
const SMTP_PASS = process.env.SMTP_PASS;

if (!SMTP_PASS) {
  console.error('ERROR: SMTP_PASS environment variable is required');
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: { user: SMTP_USER, pass: SMTP_PASS }
});

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }
  
  if (req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ready', time: new Date().toISOString() }));
  }
  
  if (req.method !== 'POST') {
    res.writeHead(405);
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }
  
  let body = '';
  req.on('data', chunk => body += chunk);
  
  req.on('end', async () => {
    try {
      const data = JSON.parse(body);
      
      if (data.action === 'ping') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ success: true, message: 'Email server ready', time: new Date().toISOString() }));
      }
      
      if (data.action === 'send_email') {
        const { to, subject, html } = data;
        
        if (!to || !subject || !html) {
          res.writeHead(400);
          return res.end(JSON.stringify({ success: false, error: 'Missing to, subject, or html' }));
        }
        
        console.log(`Sending email to ${to}: ${subject}`);
        
        const info = await transporter.sendMail({
          from: '"ระบบใบสั่งซื้อ ซิงโกรา" <opomoo3908@gmail.com>',
          to,
          subject,
          html
        });
        
        console.log(`✅ Sent: ${info.messageId}`);
        res.writeHead(200);
        return res.end(JSON.stringify({ success: true, messageId: info.messageId }));
      }
      
      res.writeHead(400);
      res.end(JSON.stringify({ success: false, error: 'Unknown action' }));
    } catch (err) {
      console.error('Error:', err.message);
      res.writeHead(500);
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
  });
});

const PORT = process.env.PORT || 3458;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Email server running on port ${PORT}`);
  console.log(`   SMTP: ${SMTP_USER}`);
});
