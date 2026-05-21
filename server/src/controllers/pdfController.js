import PDFDocument from "pdfkit";

export const generatePdf = async (req, res) => {
  try {
    const { resume } = req.body;
    
    if (!resume) {
      return res.status(400).json({ message: "Resume data is required" });
    }

    const doc = new PDFDocument({ margin: 48 });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="resume.pdf"');
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Headers", "Origin, Content-Type, Accept, Authorization");
    
    doc.pipe(res);
    
    // Personal Information
    doc.fontSize(20).text(resume?.personal?.fullName || "Resume", { align: 'center' });
    doc.moveDown();
    doc.fontSize(11).text([resume?.personal?.email, resume?.personal?.phone, resume?.personal?.location].filter(Boolean).join(" | "), { align: 'center' });
    
    // Summary
    if (resume?.personal?.summary) {
      doc.moveDown().fontSize(14).text("Summary");
      doc.fontSize(11).text(resume.personal.summary);
    }
    
    // Helper function for sections
    const section = (title, items = []) => {
      if (!items || items.length === 0) return;
      
      doc.moveDown().fontSize(14).text(title);
      items.forEach((i) => {
        doc.fontSize(11).text(`${i.title || ""} ${i.subtitle ? `- ${i.subtitle}` : ""} ${i.year || ""}`.trim());
        if (i.description) {
          doc.fontSize(10).text(i.description);
        }
        if (i.bullets && i.bullets.length > 0) {
          i.bullets.forEach((b) => doc.text(`· ${b}`));
        }
        doc.moveDown(0.5);
      });
    };
    
    // Resume sections
    section("Experience", resume?.experience);
    section("Education", resume?.education);
    section("Projects", resume?.projects);
    section("Certifications", resume?.certifications);
    
    // Skills
    if (resume?.skills && resume.skills.length > 0) {
      doc.moveDown().fontSize(14).text("Skills");
      doc.fontSize(11).text(resume.skills.join(", "));
    }
    
    doc.end();
  } catch (error) {
    console.error("PDF generation error:", error);
    res.status(500).json({ message: "Failed to generate PDF" });
  }
};
