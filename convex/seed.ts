import { mutation } from "./_generated/server";

export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existing = await ctx.db.query("services").first();
    if (existing) return "Already seeded";

    // ===== Services (prices in USD cents) =====
    const hairServices = [
      { nameEn: "Women's Haircut & Style", nameVi: "Cắt tóc nữ & Tạo kiểu", price: 4500, duration: 60, desc: "Precision cut with wash and blow-dry styling" },
      { nameEn: "Men's Haircut", nameVi: "Cắt tóc nam", price: 2500, duration: 30, desc: "Classic or modern cut with hot towel finish" },
      { nameEn: "Kids' Haircut", nameVi: "Cắt tóc trẻ em", price: 1800, duration: 30, desc: "Gentle cuts for children under 12" },
      { nameEn: "Full Color", nameVi: "Nhuộm toàn bộ", price: 9500, duration: 120, desc: "Full head single-process color" },
      { nameEn: "Highlights / Balayage", nameVi: "Nhuộm highlight / Balayage", price: 15000, duration: 180, desc: "Hand-painted or foil highlights for dimension" },
      { nameEn: "Keratin Treatment", nameVi: "Phục hồi Keratin", price: 20000, duration: 150, desc: "Smoothing treatment for frizz-free hair up to 3 months" },
      { nameEn: "Deep Conditioning", nameVi: "Dưỡng tóc chuyên sâu", price: 3500, duration: 30, desc: "Hydrating treatment for damaged or dry hair" },
      { nameEn: "Blowout", nameVi: "Sấy tạo kiểu", price: 3500, duration: 45, desc: "Wash and blow-dry with volume or smooth finish" },
      { nameEn: "Updo / Special Occasion", nameVi: "Bới tóc sự kiện", price: 7500, duration: 60, desc: "Elegant updo for weddings, prom, or events" },
    ];

    const makeupServices = [
      { nameEn: "Everyday Glam Makeup", nameVi: "Trang điểm hàng ngày", price: 5500, duration: 45, desc: "Natural-looking makeup for a polished everyday look" },
      { nameEn: "Bridal Makeup", nameVi: "Trang điểm cô dâu", price: 15000, duration: 90, desc: "Long-lasting bridal look with trial included" },
      { nameEn: "Special Event Makeup", nameVi: "Trang điểm sự kiện", price: 7500, duration: 60, desc: "Glamorous makeup for prom, gala, or photoshoots" },
      { nameEn: "Lash Extensions", nameVi: "Nối mi", price: 12000, duration: 90, desc: "Full set of classic or volume lash extensions" },
      { nameEn: "Lash Fill", nameVi: "Bổ sung mi", price: 6000, duration: 45, desc: "2-3 week fill for existing lash extensions" },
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
      { name: "Linh Nguyen", roleEn: "Owner & Lead Stylist", roleVi: "Chủ salon & Thợ chính", bioEn: "15+ years of experience specializing in color and balayage. Linh founded Xinh & Shine to bring Vietnamese-inspired beauty to Minnesota.", years: 15, specialties: ["Color", "Balayage", "Bridal"] },
      { name: "Mai Tran", roleEn: "Senior Stylist", roleVi: "Thợ cắt cao cấp", bioEn: "Expert in precision cuts and keratin treatments. Known for transformative hair makeovers.", years: 10, specialties: ["Precision Cuts", "Keratin", "Extensions"] },
      { name: "Trang Le", roleEn: "Makeup Artist", roleVi: "Chuyên gia trang điểm", bioEn: "Bridal and editorial makeup specialist. Certified by MAC and trained in Korean beauty techniques.", years: 8, specialties: ["Bridal", "Lashes", "Editorial"] },
      { name: "Ha Pham", roleEn: "Junior Stylist", roleVi: "Thợ cắt trẻ", bioEn: "Passionate about modern styles and trending looks. Great with kids and first-time salon visitors.", years: 3, specialties: ["Blowouts", "Updos", "Kids Cuts"] },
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
