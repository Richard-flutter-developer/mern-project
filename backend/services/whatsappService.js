/**
 * WhatsApp Business Message Generator & Automation Service
 * Formats structured WhatsApp messages for quotations, daily progress photo logs,
 * invoice reminders with UPI payment links, and site assignments.
 */

const cleanPhone = (phone) => {
  if (!phone) return '';
  let cleaned = String(phone).replace(/[^\d]/g, '');
  if (cleaned.length === 10) {
    cleaned = '91' + cleaned;
  }
  return cleaned;
};

const formatINRString = (val) => {
  return '₹' + Number(val || 0).toLocaleString('en-IN');
};

/**
 * 1. Quotation Message Generator
 */
const formatQuotationWhatsApp = ({ quotation, customer, companyName = 'Trichy Royal Painting Contractors' }) => {
  const customerName = customer?.name || 'Valued Homeowner';
  const phone = cleanPhone(customer?.phone);
  const quoteNum = quotation?.quotationNumber || 'QUOTATION';
  const total = formatINRString(quotation?.grandTotal || quotation?.subtotal);
  const subtotal = formatINRString(quotation?.subtotal);
  const gst = formatINRString(quotation?.taxAmount || 0);

  let itemsSummary = '';
  if (quotation?.lineItems && quotation.lineItems.length > 0) {
    itemsSummary = quotation.lineItems
      .slice(0, 4)
      .map((it) => `• *${it.description}* (${it.quantity} ${it.unit || 'sq ft'}) - ${formatINRString(it.amount)}`)
      .join('\n');
  }

  const text = `🎨 *${companyName}*
*Quotation Ref:* ${quoteNum}

Vanakkam ${customerName},
Thank you for consulting with us for your painting project in Trichy!

📋 *Scope & Estimate Summary:*
${itemsSummary || '• Multi-surface interior & exterior painting'}
${quotation?.lineItems?.length > 4 ? `_(and ${quotation.lineItems.length - 4} more items...)_\n` : ''}
───────────────
*Total Estimate:* ${total}
───────────────

✅ *What's Included:*
• Genuine Asian Paints / Berger products
• 2-Coat wall putty & machine sanding
• Floor protective masking
• Post-work cleanup guarantee

Please let us know if you'd like us to lock in the schedule or schedule a shade card visit.

📞 *Direct Helpline:* +91 98424 56789
📍 Thillai Nagar, Tiruchirappalli`;

  const webUrl = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  return { text, phone, webUrl };
};

/**
 * 2. Daily Work Report Progress Message
 */
const formatDailyReportWhatsApp = ({ report, project, customer, companyName = 'Trichy Royal Painting Contractors' }) => {
  const customerName = customer?.name || 'Homeowner';
  const phone = cleanPhone(customer?.phone);
  const siteTitle = project?.title || 'Painting Site';
  const progress = project?.progressPercentage || 0;
  const dateStr = report?.workDate ? new Date(report.workDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Today';

  const text = `🏡 *${companyName} — Daily Site Progress*
*Date:* ${dateStr}
*Site:* ${siteTitle}

Vanakkam ${customerName},
Here is today's progress update from our site supervisor:

🔨 *Work Completed Today:*
${report?.workCompletedSummary || 'Application of primer & first coat completed.'}

📊 *Overall Project Progress:* ${progress}%
${report?.sqFtPainted ? `📐 *Coverage Today:* ${report.sqFtPainted} sq ft\n` : ''}
${report?.photos && report.photos.length > 0 ? `📸 *Photos Attached:* ${report.photos.length} site photos available in your Client Portal.\n` : ''}
${project?.clientPortalToken ? `🌐 *Live Client Portal:* https://trichypainting.in/portal/${project.clientPortalToken}\n` : ''}
Our crew will resume tomorrow at 8:30 AM.

Thank you!
*Supervisor Phone:* ${project?.supervisorId?.phone || '+91 98424 56789'}`;

  const webUrl = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  return { text, phone, webUrl };
};

/**
 * 3. Milestone Invoice & Payment Reminder Message
 */
const formatInvoiceWhatsApp = ({ invoice, project, customer, companyName = 'Trichy Royal Painting Contractors' }) => {
  const customerName = customer?.name || 'Homeowner';
  const phone = cleanPhone(customer?.phone);
  const invNumber = invoice?.invoiceNumber || 'INV';
  const balanceDue = formatINRString(invoice?.balanceDue || invoice?.amount);
  const totalAmount = formatINRString(invoice?.amount);
  const milestone = invoice?.paymentMilestone || invoice?.title || 'Stage Milestone';
  const dueDate = invoice?.dueDate ? new Date(invoice.dueDate).toLocaleDateString('en-IN') : 'Immediate';

  const text = `🧾 *${companyName} — Tax Invoice ${invNumber}*

Vanakkam ${customerName},
Hope the painting work at *${project?.title || 'your residence'}* is coming along to your satisfaction!

📌 *Milestone Stage:* ${milestone}
*Total Invoice Amount:* ${totalAmount}
*Balance Due:* ${balanceDue}
*Due Date:* ${dueDate}

💳 *Quick UPI Payment (GPay / PhonePe / Paytm):*
*UPI ID:* trichypainting@okhdfcbank
*Payee Name:* Trichy Royal Painting Contractors

${project?.clientPortalToken ? `🔗 *View Invoice & Pay Online:* https://trichypainting.in/portal/${project.clientPortalToken}\n` : ''}
Once transferred, kindly reply with the screenshot or transaction reference number.

Thank you for your partnership!`;

  const webUrl = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  return { text, phone, webUrl };
};

/**
 * 4. Surface Area & Paint Estimate Quick WhatsApp
 */
const formatQuickEstimateWhatsApp = ({ estimate, customerName = 'Homeowner', phone = '' }) => {
  const clean = cleanPhone(phone);
  const totalCost = formatINRString(estimate?.grandTotal || 0);

  const text = `🎨 *Trichy Royal Painting — Quick Surface Area Estimate*

Vanakkam ${customerName},
Here is the automated paint & material estimate for your site:

📐 *Total Net Wall Area:* ${estimate?.netAreaSqFt || 0} sq ft
🏠 *Surface System:* ${estimate?.surfaceSystem || 'Standard Interior Emulsion'}

📦 *Recommended Materials:*
• *Wall Putty:* ${estimate?.puttyBags || 0} bags (40kg)
• *Primer Undercoat:* ${estimate?.primerLiters || 0} Liters
• *Finish Paint:* ${estimate?.paintLiters || 0} Liters (${estimate?.brand || 'Asian Paints Royale'})

💰 *Estimated Investment:*
• Material Cost: ${formatINRString(estimate?.materialCost || 0)}
• Labor & Prep: ${formatINRString(estimate?.laborCost || 0)}
───────────────
*Approximate Total:* ${totalCost}
───────────────

Call us at +91 98424 56789 for on-site laser measurements and color consultation!`;

  const webUrl = `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
  return { text, phone: clean, webUrl };
};

module.exports = {
  cleanPhone,
  formatQuotationWhatsApp,
  formatDailyReportWhatsApp,
  formatInvoiceWhatsApp,
  formatQuickEstimateWhatsApp,
};
