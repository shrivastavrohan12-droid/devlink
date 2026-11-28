const PDFDocument = require("pdfkit");

/**
 * Generate and stream a professional resume/profile PDF
 * @param {Object} user - User document
 * @param {Object} profile - Profile document
 * @param {Object} res - Express response object
 */
const generateResumePdf = (user, profile, res) => {
  const doc = new PDFDocument({
    size: "A4",
    margin: 50,
    info: {
      Title: `${user.name} - Resume`,
      Author: "Pro Connect",
    },
  });

  // Set response headers for PDF download
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${user.username || "profile"}_resume.pdf"`,
  );

  doc.pipe(res);

  // Primary brand colors
  const primaryBlue = "#1e6bb8";
  const textDark = "#111111";
  const textMuted = "#666666";
  const dividerColor = "#e0e0e0";

  // Header Section
  doc
    .fillColor(primaryBlue)
    .fontSize(26)
    .font("Helvetica-Bold")
    .text(user.name || "User Profile");
  doc.moveDown(0.2);

  doc
    .fillColor(textMuted)
    .fontSize(12)
    .font("Helvetica")
    .text(`@${user.username}  |  ${user.email}`);

  if (profile?.currentPost) {
    doc.moveDown(0.3);
    doc
      .fillColor(textDark)
      .fontSize(14)
      .font("Helvetica-Bold")
      .text(profile.currentPost);
  }

  doc.moveDown(0.5);
  // Divider
  doc
    .strokeColor(dividerColor)
    .lineWidth(1)
    .moveTo(50, doc.y)
    .lineTo(545, doc.y)
    .stroke();
  doc.moveDown(0.8);

  // Bio / Summary Section
  if (profile?.bio) {
    doc
      .fillColor(primaryBlue)
      .fontSize(16)
      .font("Helvetica-Bold")
      .text("Professional Summary");
    doc.moveDown(0.3);
    doc.fillColor(textDark).fontSize(11).font("Helvetica").text(profile.bio, {
      align: "left",
      lineGap: 4,
    });
    doc.moveDown(0.8);
  }

  // Work History Section
  if (profile?.pastWork && profile.pastWork.length > 0) {
    doc
      .fillColor(primaryBlue)
      .fontSize(16)
      .font("Helvetica-Bold")
      .text("Work Experience");
    doc.moveDown(0.4);

    profile.pastWork.forEach((work, index) => {
      doc
        .fillColor(textDark)
        .fontSize(13)
        .font("Helvetica-Bold")
        .text(`${work.position || "Position"} at ${work.company || "Company"}`);

      if (work.years) {
        doc
          .fillColor(textMuted)
          .fontSize(10)
          .font("Helvetica-Oblique")
          .text(`Duration: ${work.years}`);
      }

      doc.moveDown(0.5);
    });
    doc.moveDown(0.4);
  }

  // Education Section
  if (profile?.education && profile.education.length > 0) {
    doc
      .fillColor(primaryBlue)
      .fontSize(16)
      .font("Helvetica-Bold")
      .text("Education");
    doc.moveDown(0.4);

    profile.education.forEach((edu) => {
      const degreeStr = [edu.degree, edu.fieldOfStudy]
        .filter(Boolean)
        .join(" - ");
      doc
        .fillColor(textDark)
        .fontSize(13)
        .font("Helvetica-Bold")
        .text(edu.school || "School / University");

      if (degreeStr) {
        doc.fillColor(textMuted).fontSize(11).font("Helvetica").text(degreeStr);
      }

      doc.moveDown(0.5);
    });
  }

  // Footer
  doc.moveDown(1.5);
  doc
    .strokeColor(dividerColor)
    .lineWidth(0.5)
    .moveTo(50, doc.y)
    .lineTo(545, doc.y)
    .stroke();
  doc.moveDown(0.5);
  doc
    .fillColor(textMuted)
    .fontSize(9)
    .font("Helvetica")
    .text(`Generated via Pro Connect • ${new Date().toLocaleDateString()}`, {
      align: "center",
    });

  doc.end();
};

module.exports = generateResumePdf;
