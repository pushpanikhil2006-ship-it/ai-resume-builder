import PDFDocument from "pdfkit";

export const generatePdf = async (req, res) => {
  const { resume } = req.body;
  const doc = new PDFDocument({ margin: 48 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", 'attachment; filename="resume.pdf"');
  doc.pipe(res);
  doc.fontSize(20).text(resume?.personal?.fullName || "Resume");
  doc.fontSize(11).text([resume?.personal?.email, resume?.personal?.phone, resume?.personal?.location].filter(Boolean).join(" | "));
  doc.moveDown().fontSize(14).text("Summary").fontSize(11).text(resume?.personal?.summary || "");
  const section = (title, items = []) => {
    doc.moveDown().fontSize(14).text(title);
    items.forEach((i) => {
      doc.fontSize(11).text(`${i.title || ""} ${i.subtitle ? `- ${i.subtitle}` : ""} ${i.year || ""}`.trim());
      if (i.description) doc.fontSize(10).text(i.description);
      (i.bullets || []).forEach((b) => doc.text(`• ${b}`));
      doc.moveDown(0.5);
    });
  };
  section("Experience", resume?.experience);
  section("Education", resume?.education);
  section("Projects", resume?.projects);
  section("Certifications", resume?.certifications);
  doc.moveDown().fontSize(14).text("Skills").fontSize(11).text((resume?.skills || []).join(", "));
  doc.end();
};
