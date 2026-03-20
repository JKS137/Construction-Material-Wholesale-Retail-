const PDFDocument = require('pdfkit');

/**
 * Generate a PDF invoice for an order.
 * @param {Object} order  - Populated order document
 * @param {Object} customer - Populated user document
 * @returns {Promise<Buffer>} PDF buffer
 */
const generateInvoice = (order, customer) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];

      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));
      doc.on('error', reject);

      // ── Company Header ────────────────────────────────────────────
      doc
        .fontSize(24)
        .font('Helvetica-Bold')
        .fillColor('#1a1a2e')
        .text('BuildMart Pro', 50, 50);

      doc
        .fontSize(10)
        .font('Helvetica')
        .fillColor('#555555')
        .text('Construction Material Wholesale & Retail', 50, 80)
        .text('123 Builder Street, Industrial Area', 50, 93)
        .text('Mumbai, Maharashtra - 400001', 50, 106)
        .text('Phone: +91 98765 43210  |  Email: support@buildmartpro.com', 50, 119);

      // Horizontal rule
      doc
        .moveTo(50, 140)
        .lineTo(545, 140)
        .strokeColor('#cccccc')
        .lineWidth(1)
        .stroke();

      // ── Invoice Label & Meta ──────────────────────────────────────
      doc
        .fontSize(18)
        .font('Helvetica-Bold')
        .fillColor('#1a1a2e')
        .text('INVOICE', 50, 155);

      const invoiceNumber =
        order.invoice && order.invoice.number
          ? order.invoice.number
          : `INV-${order.orderNumber}`;

      doc
        .fontSize(10)
        .font('Helvetica')
        .fillColor('#333333')
        .text(`Invoice No: ${invoiceNumber}`, 350, 155)
        .text(`Order No: ${order.orderNumber}`, 350, 168)
        .text(
          `Date: ${new Date(order.createdAt).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}`,
          350,
          181
        )
        .text(`Payment Status: ${order.paymentStatus.toUpperCase()}`, 350, 194)
        .text(`Order Status: ${order.orderStatus.toUpperCase()}`, 350, 207);

      // ── Bill To ───────────────────────────────────────────────────
      doc
        .fontSize(11)
        .font('Helvetica-Bold')
        .fillColor('#1a1a2e')
        .text('Bill To:', 50, 230);

      const addr = order.shippingAddress || {};
      const custName =
        customer && customer.name ? customer.name : 'N/A';
      const custEmail =
        customer && customer.email ? customer.email : '';
      const custPhone =
        customer && customer.phone ? customer.phone : '';

      doc
        .fontSize(10)
        .font('Helvetica')
        .fillColor('#333333')
        .text(custName, 50, 245)
        .text(custEmail, 50, 258)
        .text(custPhone, 50, 271)
        .text(addr.street || '', 50, 284)
        .text(
          `${addr.city || ''}${addr.city && addr.state ? ', ' : ''}${addr.state || ''} - ${addr.zipCode || ''}`,
          50,
          297
        );

      // ── Payment Method ────────────────────────────────────────────
      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .fillColor('#1a1a2e')
        .text('Payment Method:', 350, 245);

      doc
        .fontSize(10)
        .font('Helvetica')
        .fillColor('#333333')
        .text(
          order.paymentMethod
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (c) => c.toUpperCase()),
          350,
          258
        );

      if (order.trackingNumber) {
        doc
          .text('Tracking Number:', 350, 271)
          .font('Helvetica')
          .text(order.trackingNumber, 350, 284);
      }

      // Horizontal rule
      doc
        .moveTo(50, 320)
        .lineTo(545, 320)
        .strokeColor('#cccccc')
        .lineWidth(1)
        .stroke();

      // ── Items Table Header ─────────────────────────────────────────
      const tableTop = 335;
      const colX = { no: 50, name: 80, qty: 310, price: 370, total: 460 };

      doc
        .rect(50, tableTop, 495, 20)
        .fillColor('#1a1a2e')
        .fill();

      doc
        .fontSize(10)
        .font('Helvetica-Bold')
        .fillColor('#ffffff')
        .text('#', colX.no, tableTop + 5)
        .text('Product', colX.name, tableTop + 5)
        .text('Qty', colX.qty, tableTop + 5)
        .text('Unit Price', colX.price, tableTop + 5)
        .text('Total', colX.total, tableTop + 5);

      // ── Items Rows ─────────────────────────────────────────────────
      let rowY = tableTop + 25;
      let rowIndex = 0;

      for (const item of order.items) {
        const bg = rowIndex % 2 === 0 ? '#f8f9fa' : '#ffffff';
        doc.rect(50, rowY, 495, 20).fillColor(bg).fill();

        doc
          .fontSize(9)
          .font('Helvetica')
          .fillColor('#333333')
          .text(String(rowIndex + 1), colX.no, rowY + 5)
          .text(item.name, colX.name, rowY + 5, { width: 220, ellipsis: true })
          .text(String(item.quantity), colX.qty, rowY + 5)
          .text(`₹${Number(item.price).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, colX.price, rowY + 5)
          .text(`₹${Number(item.total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, colX.total, rowY + 5);

        rowY += 22;
        rowIndex++;
      }

      // Table bottom border
      doc
        .moveTo(50, rowY)
        .lineTo(545, rowY)
        .strokeColor('#cccccc')
        .lineWidth(0.5)
        .stroke();

      rowY += 15;

      // ── Totals Section ─────────────────────────────────────────────
      const labelX = 370;
      const valueX = 460;

      const drawTotalRow = (label, value, bold = false, color = '#333333') => {
        if (bold) {
          doc.font('Helvetica-Bold');
        } else {
          doc.font('Helvetica');
        }
        doc
          .fontSize(10)
          .fillColor(color)
          .text(label, labelX, rowY)
          .text(value, valueX, rowY);
        rowY += 18;
      };

      drawTotalRow(
        'Subtotal:',
        `₹${Number(order.subtotal).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
      );

      if (order.discount > 0) {
        drawTotalRow(
          'Discount:',
          `-₹${Number(order.discount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
          false,
          '#e74c3c'
        );
      }

      if (order.tax > 0) {
        drawTotalRow(
          'Tax (GST):',
          `₹${Number(order.tax).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
        );
      }

      // Total rule
      doc
        .moveTo(labelX, rowY)
        .lineTo(545, rowY)
        .strokeColor('#1a1a2e')
        .lineWidth(1)
        .stroke();
      rowY += 5;

      drawTotalRow(
        'TOTAL:',
        `₹${Number(order.totalAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
        true,
        '#1a1a2e'
      );

      // ── Notes ──────────────────────────────────────────────────────
      if (order.notes) {
        rowY += 10;
        doc
          .fontSize(10)
          .font('Helvetica-Bold')
          .fillColor('#1a1a2e')
          .text('Notes:', 50, rowY);
        rowY += 14;
        doc
          .fontSize(9)
          .font('Helvetica')
          .fillColor('#555555')
          .text(order.notes, 50, rowY, { width: 300 });
      }

      // ── Footer ─────────────────────────────────────────────────────
      const footerY = doc.page.height - 80;
      doc
        .moveTo(50, footerY)
        .lineTo(545, footerY)
        .strokeColor('#cccccc')
        .lineWidth(0.5)
        .stroke();

      doc
        .fontSize(9)
        .font('Helvetica')
        .fillColor('#888888')
        .text(
          'Thank you for your business! For queries, contact support@buildmartpro.com',
          50,
          footerY + 10,
          { align: 'center', width: 495 }
        )
        .text(
          'This is a computer-generated invoice and does not require a signature.',
          50,
          footerY + 23,
          { align: 'center', width: 495 }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = generateInvoice;
