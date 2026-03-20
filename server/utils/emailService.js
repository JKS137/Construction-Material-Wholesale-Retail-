const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT, 10),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

/**
 * Send order confirmation email to the customer.
 * @param {Object} order - Populated order document
 * @param {Object} customer - User document with name and email
 */
const sendOrderConfirmation = async (order, customer) => {
  try {
    const transporter = createTransporter();

    const itemsHtml = order.items
      .map(
        (item) =>
          `<tr>
            <td style="padding:8px;border-bottom:1px solid #eee;">${item.name}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">₹${Number(item.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right;">₹${Number(item.total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
          </tr>`
      )
      .join('');

    const mailOptions = {
      from: `"BuildMart Pro" <${process.env.EMAIL_USER}>`,
      to: customer.email,
      subject: `Order Confirmed - ${order.orderNumber}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="UTF-8"><title>Order Confirmation</title></head>
        <body style="font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:20px;">
          <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,0.1);">
            <!-- Header -->
            <div style="background:#1a1a2e;padding:30px;text-align:center;">
              <h1 style="color:#fff;margin:0;font-size:24px;">BuildMart Pro</h1>
              <p style="color:#aaa;margin:5px 0 0;">Construction Material Wholesale & Retail</p>
            </div>
            <!-- Body -->
            <div style="padding:30px;">
              <h2 style="color:#1a1a2e;">Order Confirmed!</h2>
              <p>Hi <strong>${customer.name}</strong>,</p>
              <p>Thank you for your order. We've received your order and it's being processed.</p>
              <div style="background:#f8f9fa;border-radius:6px;padding:15px;margin:20px 0;">
                <table style="width:100%;border-collapse:collapse;">
                  <tr>
                    <td style="padding:5px;color:#666;">Order Number:</td>
                    <td style="padding:5px;font-weight:bold;color:#1a1a2e;">${order.orderNumber}</td>
                  </tr>
                  <tr>
                    <td style="padding:5px;color:#666;">Order Date:</td>
                    <td style="padding:5px;">${new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                  </tr>
                  <tr>
                    <td style="padding:5px;color:#666;">Payment Method:</td>
                    <td style="padding:5px;">${order.paymentMethod.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</td>
                  </tr>
                  <tr>
                    <td style="padding:5px;color:#666;">Status:</td>
                    <td style="padding:5px;"><span style="background:#28a745;color:#fff;padding:2px 8px;border-radius:12px;font-size:12px;">${order.orderStatus.toUpperCase()}</span></td>
                  </tr>
                </table>
              </div>
              <h3 style="color:#1a1a2e;">Order Items</h3>
              <table style="width:100%;border-collapse:collapse;">
                <thead>
                  <tr style="background:#1a1a2e;color:#fff;">
                    <th style="padding:10px;text-align:left;">Product</th>
                    <th style="padding:10px;text-align:center;">Qty</th>
                    <th style="padding:10px;text-align:right;">Price</th>
                    <th style="padding:10px;text-align:right;">Total</th>
                  </tr>
                </thead>
                <tbody>${itemsHtml}</tbody>
              </table>
              <div style="text-align:right;margin-top:15px;padding-top:15px;border-top:2px solid #1a1a2e;">
                ${order.discount > 0 ? `<p style="color:#666;margin:3px 0;">Discount: -₹${Number(order.discount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>` : ''}
                ${order.tax > 0 ? `<p style="color:#666;margin:3px 0;">Tax: ₹${Number(order.tax).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>` : ''}
                <p style="font-size:18px;font-weight:bold;color:#1a1a2e;margin:5px 0;">Total: ₹${Number(order.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
              </div>
              <div style="margin-top:25px;padding:15px;background:#e8f4f8;border-radius:6px;">
                <h4 style="margin:0 0 8px;color:#1a1a2e;">Shipping Address</h4>
                <p style="margin:0;color:#555;">${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.zipCode}</p>
              </div>
            </div>
            <!-- Footer -->
            <div style="background:#f4f4f4;padding:20px;text-align:center;font-size:12px;color:#888;">
              <p>For support: support@buildmartpro.com | +91 98765 43210</p>
              <p style="margin:0;">&copy; ${new Date().getFullYear()} BuildMart Pro. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Order confirmation email sent to ${customer.email}`);
  } catch (error) {
    console.error('Error sending order confirmation email:', error.message);
    // Don't throw — email failure should not break the order flow
  }
};

/**
 * Send a general notification email to a user.
 * @param {Object} options - { to, subject, title, message, link }
 */
const sendNotification = async ({ to, subject, title, message, link }) => {
  try {
    const transporter = createTransporter();

    const mailOptions = {
      from: `"BuildMart Pro" <${process.env.EMAIL_USER}>`,
      to,
      subject: subject || 'Notification from BuildMart Pro',
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="UTF-8"><title>${title || 'Notification'}</title></head>
        <body style="font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:20px;">
          <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,0.1);">
            <div style="background:#1a1a2e;padding:30px;text-align:center;">
              <h1 style="color:#fff;margin:0;font-size:24px;">BuildMart Pro</h1>
            </div>
            <div style="padding:30px;">
              <h2 style="color:#1a1a2e;">${title || 'Notification'}</h2>
              <p style="color:#555;line-height:1.6;">${message}</p>
              ${
                link
                  ? `<div style="text-align:center;margin-top:25px;">
                      <a href="${link}" style="background:#1a1a2e;color:#fff;padding:12px 25px;border-radius:6px;text-decoration:none;font-weight:bold;">View Details</a>
                    </div>`
                  : ''
              }
            </div>
            <div style="background:#f4f4f4;padding:20px;text-align:center;font-size:12px;color:#888;">
              <p>For support: support@buildmartpro.com</p>
              <p style="margin:0;">&copy; ${new Date().getFullYear()} BuildMart Pro. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Notification email sent to ${to}`);
  } catch (error) {
    console.error('Error sending notification email:', error.message);
  }
};

module.exports = { sendOrderConfirmation, sendNotification };
