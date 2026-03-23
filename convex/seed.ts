import { mutation } from "./_generated/server";
import { requireAdmin } from "./auth";

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    // Check if already seeded
    const existing = await ctx.db.query("services").first();
    if (existing) return "Already seeded";

    // ===== Services (prices in USD cents) =====
    const hairServices = [
      // Cut & Finish
      { nameEn: "Women's Cut", nameVi: "Cắt tóc nữ", price: 4000, duration: 60, desc: "Precision cut with wash and blow-dry styling" },
      { nameEn: "Men's Cut", nameVi: "Cắt tóc nam", price: 3000, duration: 30, desc: "Classic or modern cut with hot towel finish" },
      // Color Services
      { nameEn: "Partial Highlights", nameVi: "Nhuộm highlight một phần", price: 18000, duration: 120, desc: "Foil highlights on top and crown for a sun-kissed look" },
      { nameEn: "Full Highlights", nameVi: "Nhuộm highlight toàn bộ", price: 25000, duration: 180, desc: "Full head foil highlights for maximum dimension" },
      { nameEn: "Balayage", nameVi: "Nhuộm Balayage", price: 25000, duration: 180, desc: "Hand-painted color for a natural, seamless gradient" },
      { nameEn: "Solid Color (No Bleach)", nameVi: "Nhuộm một màu (không tẩy)", price: 12000, duration: 90, desc: "Full head single-process color, no bleach required" },
      { nameEn: "Touch Up Root (Color)", nameVi: "Nhuộm chân tóc", price: 8000, duration: 60, desc: "Root touch-up to blend regrowth with existing color" },
      { nameEn: "Color Correction", nameVi: "Sửa màu tóc", price: 5000, duration: 30, desc: "Add-on service to correct uneven or unwanted color" },
      // Perm Services
      { nameEn: "Permanent Straight", nameVi: "Duỗi thẳng vĩnh viễn", price: 25000, duration: 180, desc: "Long-lasting chemical straightening treatment" },
      { nameEn: "Touch Up Root (Perm Straight)", nameVi: "Duỗi chân tóc", price: 20000, duration: 120, desc: "Root touch-up for previously straightened hair" },
      { nameEn: "Women's Perm", nameVi: "Uốn tóc nữ", price: 10000, duration: 120, desc: "Classic or beach-wave perm for lasting curls" },
      { nameEn: "Men's Perm", nameVi: "Uốn tóc nam", price: 6000, duration: 60, desc: "Textured perm for volume and natural-looking waves" },
      { nameEn: "Keratin Treatment", nameVi: "Phục hồi Keratin", price: 15000, duration: 120, desc: "Smoothing treatment for frizz-free hair up to 3 months" },
    ];

    const makeupServices = [
      { nameEn: "Bridal Makeup", nameVi: "Trang điểm cô dâu", price: 15000, duration: 90, desc: "Long-lasting bridal look with trial included" },
      { nameEn: "Special Event Makeup", nameVi: "Trang điểm sự kiện", price: 7500, duration: 60, desc: "Glamorous makeup for prom, gala, or photoshoots" },
    ];

    for (let i = 0; i < hairServices.length; i++) {
      const s = hairServices[i];
      await ctx.db.insert("services", {
        category: "hair",
        nameEn: s.nameEn,
        nameVi: s.nameVi,
        descriptionEn: s.desc,
        descriptionVi: undefined,
        price: s.price,
        durationMinutes: s.duration,
        imageUrl: undefined,
        isActive: true,
        sortOrder: i + 1,
      });
    }

    for (let i = 0; i < makeupServices.length; i++) {
      const s = makeupServices[i];
      await ctx.db.insert("services", {
        category: "makeup",
        nameEn: s.nameEn,
        nameVi: s.nameVi,
        descriptionEn: s.desc,
        descriptionVi: undefined,
        price: s.price,
        durationMinutes: s.duration,
        imageUrl: undefined,
        isActive: true,
        sortOrder: i + 10,
      });
    }

    // ===== Team =====
    const teamMembers = [
      { name: "Vannessa Luong", roleEn: "Owner & Lead Stylist", roleVi: "Chủ salon & Thợ chính", bioEn: "15+ years of experience specializing in color and balayage. Linh founded Xinh & Shine Hair Lab to bring Vietnamese-inspired beauty to Minnesota.", years: 15, specialties: ["Color", "Balayage", "Bridal"] },
      { name: "Thy Truong", roleEn: "Senior Stylist", roleVi: "Thợ cắt cao cấp", bioEn: "Expert in precision cuts and keratin treatments. Known for transformative hair makeovers.", years: 10, specialties: ["Precision Cuts", "Keratin", "Extensions"] },
    ];

    for (let i = 0; i < teamMembers.length; i++) {
      const m = teamMembers[i];
      await ctx.db.insert("team", {
        name: m.name,
        roleEn: m.roleEn,
        roleVi: m.roleVi,
        bioEn: m.bioEn,
        bioVi: undefined,
        photoUrl: undefined,
        yearsExperience: m.years,
        specialties: m.specialties,
        isActive: true,
        sortOrder: i + 1,
      });
    }

    // ===== Testimonials =====
    const reviews = [
      { name: "Sarah M.", rating: 5, text: "Linh did the most amazing balayage on my hair! I've been going here for a year and every visit is perfect. The salon is so welcoming." },
      { name: "Jennifer K.", rating: 5, text: "Best bridal makeup experience! Trang made me feel so beautiful on my wedding day. The trial was thorough and the final look was exactly what I wanted." },
      { name: "Amy L.", rating: 5, text: "Finally found a salon in New Hope that understands Asian hair! Mai's keratin treatment changed my life. My hair has never been this smooth." },
      { name: "David T.", rating: 5, text: "Great barbershop-quality men's cuts at fair prices. The hot towel finish is a nice touch. Very friendly staff." },
    ];

    for (const r of reviews) {
      await ctx.db.insert("testimonials", {
        customerName: r.name,
        rating: r.rating,
        textEn: r.text,
        textVi: undefined,
        source: "manual",
        isApproved: true,
        createdAt: Date.now(),
      });
    }

    return "Seeded successfully";
  },
});
