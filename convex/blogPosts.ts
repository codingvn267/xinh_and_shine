import { query, mutation, action, internalMutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";
import { requireAdmin } from "./auth";

export const list = query({
  args: { publishedOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    if (args.publishedOnly !== false) {
      // Public blog shows only the 5 most recent published posts.
      return await ctx.db
        .query("blogPosts")
        .withIndex("by_published", (q) => q.eq("isPublished", true))
        .order("desc")
        .take(5);
    }
    return await ctx.db.query("blogPosts").order("desc").collect();
  },
});

export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const posts = await ctx.db
      .query("blogPosts")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .collect();
    const post = posts[0] ?? null;
    // Only return published posts to the public
    if (post && !post.isPublished) return null;
    return post;
  },
});

const blogArgs = {
  slug: v.string(),
  titleEn: v.string(),
  titleVi: v.string(),
  excerptEn: v.string(),
  excerptVi: v.string(),
  contentEn: v.string(),
  contentVi: v.string(),
  coverImageUrl: v.optional(v.string()),
  category: v.string(),
  isPublished: v.boolean(),
};

// ─── Auto stock cover images ─────────────────────────────────────────────────
// Curated, category-aware Unsplash covers used when a post is created without
// its own cover image. Every URL is a salon/beauty photo that features a real
// person (stylist or client) — never a flat-lay of products — so each blog card
// shows a human. The resolver guarantees a new post never reuses a photo that
// another post already uses.
const STOCK_COVERS: Record<string, string[]> = {
  hair: [
    "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&q=80",
    "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=800&q=80",
    "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80",
    "https://images.unsplash.com/photo-1562322140-8baeececf3df?w=800&q=80",
    "https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=800&q=80",
    "https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=800&q=80",
    "https://images.unsplash.com/photo-1599387737838-626d0c1a0b59?w=800&q=80",
    "https://images.unsplash.com/photo-1605980776566-0486c3ac7617?w=800&q=80",
  ],
  makeup: [
    "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=800&q=80",
    "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80",
    "https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=800&q=80",
    "https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=800&q=80",
    "https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=800&q=80",
    "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&q=80",
  ],
};

// Generic beauty/salon fallbacks (people-focused) for categories without a
// dedicated pool, or when a category pool is exhausted.
const GENERIC_COVERS: string[] = [
  "https://images.unsplash.com/photo-1470259078422-826894b933aa?w=800&q=80",
  "https://images.unsplash.com/photo-1503104834685-7205e8607eb9?w=800&q=80",
  "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=800&q=80",
  "https://images.unsplash.com/photo-1457972729786-0411a3b2b626?w=800&q=80",
];

/** Every curated cover across all categories (people-focused photos). */
function allCovers(): string[] {
  return [...Object.values(STOCK_COVERS).flat(), ...GENERIC_COVERS];
}

/** Set of cover URLs already used by existing posts. */
async function usedCovers(ctx: MutationCtx): Promise<Set<string>> {
  const all = await ctx.db.query("blogPosts").collect();
  return new Set(
    all.map((p) => p.coverImageUrl).filter((u): u is string => !!u),
  );
}

/** Returns a stock cover URL for the category, preferring one not already in use. */
async function pickStockCover(
  ctx: MutationCtx,
  category: string,
): Promise<string> {
  const used = await usedCovers(ctx);
  const pool = [
    ...(STOCK_COVERS[category.toLowerCase()] ?? []),
    ...GENERIC_COVERS,
  ];
  const unused = pool.filter((url) => !used.has(url));
  if (unused.length > 0) {
    return unused[Math.floor(Math.random() * unused.length)];
  }
  // Category pool exhausted — try any unused cover across all categories.
  const everythingUnused = allCovers().filter((url) => !used.has(url));
  if (everythingUnused.length > 0) {
    return everythingUnused[Math.floor(Math.random() * everythingUnused.length)];
  }
  // Everything is in use; fall back to a random category cover.
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Resolves the cover image for a new post. If the caller supplied an image that
 * no other post is using, keep it; otherwise (no image, or a duplicate) auto-pick
 * a unique, people-featuring stock cover so blog cards never repeat the same photo.
 */
async function resolveUniqueCover(
  ctx: MutationCtx,
  category: string,
  provided: string | undefined,
): Promise<string> {
  if (provided) {
    const used = await usedCovers(ctx);
    if (!used.has(provided)) return provided;
  }
  return pickStockCover(ctx, category);
}

export const create = mutation({
  args: blogArgs,
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const coverImageUrl = await resolveUniqueCover(
      ctx,
      args.category,
      args.coverImageUrl,
    );
    return await ctx.db.insert("blogPosts", {
      ...args,
      coverImageUrl,
      publishedAt: args.isPublished ? Date.now() : undefined,
      createdAt: Date.now(),
    });
  },
});

/** Validates cover image URL (HEAD request) and then inserts the blog post.
 *  If the image returns non-2xx, it's stripped so the post still publishes. */
export const createWithImageCheck = action({
  args: blogArgs,
  handler: async (ctx, args): Promise<Id<"blogPosts">> => {
    let coverImageUrl = args.coverImageUrl;
    if (coverImageUrl) {
      try {
        const res = await fetch(coverImageUrl, { method: "HEAD" });
        if (!res.ok) {
          console.warn(`Image URL returned ${res.status}, stripping: ${coverImageUrl}`);
          coverImageUrl = undefined;
        }
      } catch {
        console.warn(`Image URL unreachable, stripping: ${coverImageUrl}`);
        coverImageUrl = undefined;
      }
    }
    const id: Id<"blogPosts"> = await ctx.runMutation(internal.blogPosts.internalCreate, {
      ...args,
      coverImageUrl,
    });
    return id;
  },
});

export const internalCreate = internalMutation({
  args: blogArgs,
  handler: async (ctx, args) => {
    const coverImageUrl = await resolveUniqueCover(
      ctx,
      args.category,
      args.coverImageUrl,
    );
    return await ctx.db.insert("blogPosts", {
      ...args,
      coverImageUrl,
      publishedAt: args.isPublished ? Date.now() : undefined,
      createdAt: Date.now(),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("blogPosts"),
    titleEn: v.optional(v.string()),
    titleVi: v.optional(v.string()),
    excerptEn: v.optional(v.string()),
    excerptVi: v.optional(v.string()),
    contentEn: v.optional(v.string()),
    contentVi: v.optional(v.string()),
    coverImageUrl: v.optional(v.string()),
    category: v.optional(v.string()),
    isPublished: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { id, ...fields } = args;
    const updates: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) updates[key] = value;
    }
    if (args.isPublished) updates.publishedAt = Date.now();
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("blogPosts") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    await ctx.db.delete(args.id);
  },
});

// ─── Pre-seeded blog posts ─────────────────────────────────────────────────
export const clearBlogs = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const all = await ctx.db.query("blogPosts").collect();
    for (const p of all) await ctx.db.delete(p._id);
    return `Deleted ${all.length} blog posts`;
  },
});

export const seedBlogs = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const posts = [
      {
        slug: "2026-hair-color-trends-balayage-copper",
        titleEn: "2026 Hair Color Trends: Copper, Caramel & Lived-In Looks",
        titleVi: "Xu Hướng Nhuộm Tóc 2026: Đồng, Caramel & Màu Tự Nhiên",
        excerptEn: "From rich copper balayage to soft caramel highlights, 2026 is all about warm, dimensional color that looks effortlessly natural. Here's what's trending at the salon.",
        excerptVi: "Từ balayage đồng nâu đến highlight caramel mềm mại, 2026 là năm của những tông màu ấm, tự nhiên và đa chiều. Hãy cùng khám phá xu hướng tại salon.",
        contentEn: `The hair color landscape in 2026 is beautifully warm. After years of icy blondes and cool ash tones dominating, stylists everywhere are seeing a massive shift toward earthy, sun-kissed hues that feel organic and low-maintenance.

**Copper Balayage: The Hottest Trend of the Year**

Copper has taken over — and we're not talking the harsh, brassy orange of the past. Modern copper is soft, blended, and luminous. Whether you have dark brown or light brown hair, copper balayage adds incredible warmth and dimension without looking overdone.

At Xinh & Shine Hair Lab, our colorists use hand-painting techniques to create copper balayage that mimics the way sunlight naturally hits your hair. The result is a color that looks like you've spent the summer outdoors.

**Caramel Highlights: Timeless with a 2026 Twist**

Caramel highlights continue to be one of the most requested colors, but the 2026 version is softer and more seamless. Instead of chunky pieces, think melted caramel woven through your natural base — visible movement but nothing harsh.

This look works beautifully on Vietnamese and Asian hair, adding warmth and dimension without fighting against the natural pigment.

**Lived-In Color: The Low-Maintenance Revolution**

The biggest trend isn't a specific color — it's a technique. Lived-in color means your roots blend seamlessly with your ends, so as your hair grows out, it still looks intentional. The days of obvious roots every 6 weeks are over.

**Maintenance Tips**
- Use a color-safe, sulfate-free shampoo
- Deep condition weekly — Minnesota winters are harsh on color-treated hair
- Gloss treatments every 6-8 weeks keep color vibrant
- Protect with UV spray in summer

Ready to try a warm color transformation? Book a consultation at Xinh & Shine Hair Lab and let our colorists design the perfect custom shade for your skin tone and lifestyle.`,
        contentVi: `Bức tranh màu tóc năm 2026 tràn ngập sự ấm áp. Sau nhiều năm blonde lạnh và tông màu tro thống trị thị trường, các stylist khắp nơi đang chứng kiến sự chuyển dịch mạnh mẽ sang những tông màu đất, rám nắng tự nhiên và ít cần bảo dưỡng.

**Balayage Đồng: Xu Hướng Nóng Nhất Năm**

Màu đồng đang làm mưa làm gió — và đây không phải màu cam nâu chói lóa của quá khứ. Màu đồng hiện đại mềm mại, hòa quyện và rực rỡ. Dù bạn có tóc nâu đen hay nâu sáng, balayage đồng mang đến độ ấm và chiều sâu tuyệt vời mà không hề lòe loẹt.

Tại Xinh & Shine Hair Lab, các colorist sử dụng kỹ thuật tô tay để tạo balayage đồng tự nhiên như ánh nắng mặt trời chiếu lên tóc bạn.

**Highlight Caramel: Vượt Thời Gian Theo Phong Cách 2026**

Highlight caramel vẫn là màu được yêu cầu nhiều nhất, nhưng phiên bản 2026 mềm mại và liền mạch hơn. Thay vì những lọn tóc nổi bật, hãy nghĩ đến caramel tan chảy qua nền tóc tự nhiên của bạn.

Kiểu tóc này rất đẹp trên tóc người Việt và châu Á, thêm sự ấm áp mà không cần "chiến đấu" với sắc tố tự nhiên.

**Màu "Lived-In": Cuộc Cách Mạng Ít Bảo Dưỡng**

Xu hướng lớn nhất không phải là một màu cụ thể mà là một kỹ thuật. Màu "lived-in" có nghĩa là chân tóc hòa quyện liền mạch với phần ngọn, khi tóc mọc ra vẫn trông có chủ ý.

**Mẹo Bảo Dưỡng**
- Dùng dầu gội an toàn cho tóc nhuộm, không sulfate
- Dưỡng tóc sâu hàng tuần — mùa đông Minnesota rất khắc nghiệt với tóc nhuộm
- Dưỡng gloss mỗi 6-8 tuần để giữ màu tươi sáng
- Xịt bảo vệ UV vào mùa hè`,
        coverImageUrl: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&q=80",
        category: "hair",
        isPublished: true,
        createdAt: Date.now() - 14 * 24 * 60 * 60 * 1000,
        publishedAt: Date.now() - 14 * 24 * 60 * 60 * 1000,
      },
      {
        slug: "keratin-treatment-complete-guide",
        titleEn: "Keratin Treatment: Everything You Need to Know Before You Book",
        titleVi: "Phục Hồi Keratin: Mọi Điều Cần Biết Trước Khi Đặt Lịch",
        excerptEn: "If you're tired of fighting frizz, a keratin treatment could change your life. Here's an honest breakdown of what keratin is, how long it lasts, and whether it's right for you.",
        excerptVi: "Nếu bạn mệt mỏi với tóc xơ xù, phục hồi keratin có thể thay đổi cuộc sống của bạn. Đây là phân tích trung thực về keratin là gì, thời gian hiệu quả và liệu nó có phù hợp với bạn không.",
        contentEn: `Keratin treatment is one of the most transformative services we offer at Xinh & Shine Hair Lab — and also one of the most misunderstood. Clients come in with lots of questions, so let's answer them all.

**What Is Keratin, Actually?**

Keratin is the protein your hair is naturally made of. Over time, heat styling, chemical processing, and environmental damage break down your hair's natural keratin, leaving it weak, frizzy, and unmanageable.

A professional keratin treatment replenishes this protein deep in the hair shaft, smoothing the cuticle and dramatically reducing frizz. The result: silky, smooth hair that's easy to style and incredibly healthy-looking.

**How Long Does It Last?**

A properly applied keratin treatment lasts 3–5 months, depending on:
- Your hair type (coarser hair holds it longer)
- How often you wash (more washes = faster fade)
- Whether you use keratin-safe products after

**The Keratin Process at Xinh & Shine Hair Lab**

1. **Clarifying wash** — removes buildup and opens the cuticle
2. **Application** — the keratin formula is applied section by section
3. **Processing time** — 20–30 minutes for the protein to bond
4. **Blow-dry** — the hair is dried completely
5. **Flat-iron sealing** — high heat locks the protein in
6. **Post-care briefing** — we walk you through exactly what to avoid for 72 hours

**Who Is Keratin For?**

Keratin works on all hair types, but it's especially life-changing for:
- Naturally curly or wavy hair that you wear straight
- Chemically damaged or over-processed hair
- Anyone spending 30+ minutes blow-drying daily
- Vietnamese and Asian hair that resists smoothing

**What to Avoid After Treatment**
- No washing for 72 hours
- No ponytails or clips (they'll leave dents)
- Switch to a sulfate-free shampoo permanently
- Avoid saltwater and chlorine pools

A keratin treatment at Xinh & Shine Hair Lab typically takes 2–2.5 hours. Book a consultation and we'll assess your hair to see if keratin is the right move.`,
        contentVi: `Phục hồi keratin là một trong những dịch vụ biến đổi nhất tại Xinh & Shine Hair Lab — và cũng là một trong những dịch vụ bị hiểu nhầm nhiều nhất.

**Keratin Thực Sự Là Gì?**

Keratin là protein mà tóc của bạn được tạo ra tự nhiên. Theo thời gian, sấy nhiệt, xử lý hóa học và tác hại môi trường phá vỡ keratin tự nhiên của tóc, khiến tóc yếu, xơ xù và khó kiểm soát.

Phục hồi keratin chuyên nghiệp bổ sung lại protein này sâu trong sợi tóc, làm phẳng cuticle và giảm đáng kể độ xơ. Kết quả: tóc mềm mượt, dễ tạo kiểu và trông cực kỳ khỏe mạnh.

**Thời Gian Hiệu Quả Bao Lâu?**

Phục hồi keratin đúng cách kéo dài 3–5 tháng, tùy thuộc vào:
- Loại tóc của bạn (tóc thô giữ lâu hơn)
- Tần suất gội (gội nhiều = phai nhanh hơn)
- Bạn có dùng sản phẩm an toàn cho keratin sau khi làm không

**Quy Trình Keratin Tại Xinh & Shine Hair Lab**

1. Gội đầu làm sạch sâu
2. Thoa công thức keratin từng lớp
3. Thời gian chờ 20-30 phút để protein kết dính
4. Sấy khô hoàn toàn
5. Ép thẳng để khóa protein
6. Hướng dẫn chăm sóc sau

**Những Điều Cần Tránh Sau Khi Làm**
- Không gội trong 72 giờ
- Không buộc tóc hay dùng kẹp tóc
- Chuyển sang dầu gội không sulfate vĩnh viễn
- Tránh nước biển và bể bơi có clo`,
        coverImageUrl: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=800&q=80",
        category: "hair",
        isPublished: true,
        createdAt: Date.now() - 28 * 24 * 60 * 60 * 1000,
        publishedAt: Date.now() - 28 * 24 * 60 * 60 * 1000,
      },
      {
        slug: "bridal-hair-makeup-guide-minnesota",
        titleEn: "Your Complete Bridal Hair & Makeup Guide (For Minnesota Brides)",
        titleVi: "Hướng Dẫn Toàn Diện Về Tóc & Makeup Cô Dâu (Cho Các Cô Dâu Minnesota)",
        excerptEn: "Wedding day beauty planning doesn't have to be stressful. Here's our step-by-step guide for Minnesota brides — from timeline to trial tips to what to ask your stylist.",
        excerptVi: "Lên kế hoạch làm đẹp cho ngày cưới không nhất thiết phải căng thẳng. Đây là hướng dẫn từng bước cho các cô dâu Minnesota — từ lịch trình đến mẹo thử kiểu.",
        contentEn: `Your wedding day is one of the most photographed days of your life. Getting your hair and makeup right is not just about looking beautiful — it's about feeling confident and comfortable for 12+ hours straight.

At Xinh & Shine Hair Lab in New Hope, we've worked with dozens of brides across the Twin Cities area. Here's everything we've learned.

**Book Your Stylist Early (Seriously)**

The best stylists book up 6–12 months in advance for wedding season. In Minnesota, peak wedding season is May–October. If your wedding falls on a Saturday or Sunday in summer, book as early as possible.

**The Trial Is Non-Negotiable**

A trial session is when we test everything — your updo or half-up, your veil placement, your makeup. It usually happens 4–8 weeks before the wedding so there's time to adjust.

During your trial, bring:
- Reference photos (but stay open to adaptation)
- Your veil or hair accessories
- A top similar to your wedding dress neckline
- Your makeup preferences written down

**Choosing Your Bridal Look**

Consider these factors:
- **Wedding style**: Outdoor garden wedding calls for soft, romantic looks. Black-tie gala means you can go bolder.
- **Dress neckline**: A high neckline pairs well with an updo; off-shoulder suits flowing curls.
- **Weather**: Minnesota August = heat and humidity. We'll use humidity-resistant products to make your look last.
- **Your personality**: Classic versus trendy. Your wedding photos represent you forever.

**Day-of Timeline (8-Person Wedding Party)**

- 10:00 AM — Bride's makeup begins
- 10:45 — Bridesmaids' makeup begins (rotating)
- 11:30 — Bride's hair begins
- 12:30 — Bridesmaids' hair
- 2:00 PM — Final touch-ups
- 3:00 — Done and relaxed before ceremony

**What We Use for All-Day Hold**

We exclusively use long-wear, photo-friendly foundations and setting sprays that won't photograph flashy. For Minnesota's variable weather, we add humidity-lock hairspray on every style.

Ready to start planning? Book a bridal consultation and let us walk you through exactly what your day will look like.`,
        contentVi: `Ngày cưới của bạn là một trong những ngày được chụp ảnh nhiều nhất trong cuộc đời. Chuẩn bị tóc và makeup không chỉ là trông đẹp mà còn là cảm thấy tự tin suốt 12+ giờ liên tục.

**Đặt Lịch Sớm (Nghiêm Túc Đấy)**

Những stylist giỏi nhất được đặt lịch trước 6–12 tháng vào mùa cưới. Tại Minnesota, mùa cưới đỉnh cao là tháng 5–10.

**Buổi Thử Không Thể Bỏ Qua**

Buổi thử là khi chúng tôi kiểm tra tất cả — kiểu tóc xếp lên, kiểu bán buộc, makeup. Thường diễn ra 4–8 tuần trước đám cưới.

Trong buổi thử, mang theo:
- Ảnh tham khảo
- Khăn voan hoặc phụ kiện tóc
- Áo tương tự cổ váy cưới
- Sở thích makeup viết ra giấy

**Chọn Phong Cách Cô Dâu**

Hãy xem xét:
- Phong cách đám cưới: Ngoài trời → nhẹ nhàng, lãng mạn. Dạ tiệc sang trọng → có thể táo bạo hơn
- Cổ áo: Cổ cao phù hợp với tóc bới; vai trần phù hợp với xoăn thả
- Thời tiết: Tháng 8 Minnesota = nóng và ẩm. Chúng tôi dùng sản phẩm chống ẩm

**Lịch Trình Ngày Cưới**

- 10:00 SA — Cô dâu bắt đầu makeup
- 10:45 — Phù dâu bắt đầu makeup
- 11:30 — Cô dâu làm tóc
- 12:30 — Phù dâu làm tóc
- 2:00 CH — Chạm thêm lần cuối
- 3:00 — Hoàn thành, thư giãn trước lễ`,
        coverImageUrl: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=800&q=80",
        category: "makeup",
        isPublished: true,
        createdAt: Date.now() - 42 * 24 * 60 * 60 * 1000,
        publishedAt: Date.now() - 42 * 24 * 60 * 60 * 1000,
      },
      {
        slug: "balayage-vs-highlights-difference",
        titleEn: "Balayage vs. Highlights: What's the Difference and Which One Is Right for You?",
        titleVi: "Balayage vs. Highlight: Sự Khác Biệt Là Gì và Cái Nào Phù Hợp Với Bạn?",
        excerptEn: "Balayage and highlights both add dimension to your hair, but they're very different techniques with different results, maintenance levels, and price points. We break it down.",
        excerptVi: "Balayage và highlight đều thêm chiều sâu cho tóc, nhưng đây là hai kỹ thuật rất khác nhau về kết quả, mức độ bảo dưỡng và giá cả. Chúng tôi phân tích chi tiết.",
        contentEn: `"Can I get some highlights?" is something we hear every day at Xinh & Shine Hair Lab. But what most people mean is actually balayage — and the difference matters more than you think.

**Traditional Highlights: Precision and Uniformity**

Traditional foil highlights involve weaving sections of hair and wrapping them in aluminum foil with lightener or color. The result is very precise, evenly-distributed color throughout the hair.

*Best for:*
- People who want consistent, all-over lightening
- Those who want bright, noticeable color pops
- Blondes maintaining their color
- People who don't mind returning every 6–8 weeks

*Pros:* Very controlled result, consistent lift, great for cool blonde tones
*Cons:* Higher maintenance, more obvious regrowth lines

**Balayage: The Art of Hand-Painting**

Balayage (from the French "to sweep") is a freehand technique where color is painted directly onto the hair surface without foils. This creates soft, blended, natural-looking color that concentrates at the ends and mid-lengths — mimicking how the sun naturally lightens hair.

*Best for:*
- People wanting a "natural" low-maintenance color
- Brunettes adding warmth and dimension (caramel, copper)
- Anyone wanting to grow out color gradually
- People who go 3–4+ months between salon visits

*Pros:* Looks natural, less root maintenance, beautiful grow-out
*Cons:* Less lift than foils, not ideal for very bright blondes

**Which Is Right for You?**

| Goal | Recommendation |
|------|---------------|
| Go platinum or very light blonde | Foil highlights |
| Add warmth and dimension to brown hair | Balayage |
| Want dramatic color change fast | Foil highlights |
| Low-maintenance, natural results | Balayage |
| Already have balayage, want refresh | Glossing service |

**The Combination Approach**

Many of our clients love the "balay-foilage" technique — a blend of both. Foils at the face frame for brightness, balayage through the rest for softness and dimension. It's the best of both worlds.

Not sure which direction to go? Our colorists offer free 15-minute color consultations at Xinh & Shine Hair Lab. Let's look at your hair together and map out a plan.`,
        contentVi: `"Tôi muốn làm highlight" là điều chúng tôi nghe hàng ngày tại Xinh & Shine Hair Lab. Nhưng điều đa số mọi người thực sự muốn là balayage — và sự khác biệt quan trọng hơn bạn nghĩ.

**Highlight Truyền Thống: Chính Xác và Đồng Đều**

Highlight bằng giấy bạc truyền thống bao gồm việc tách các lọn tóc và bọc trong giấy nhôm với thuốc tẩy hoặc thuốc nhuộm. Kết quả là màu sắc rất chính xác, phân phối đều khắp tóc.

*Phù hợp nhất cho:*
- Người muốn làm sáng đồng đều toàn bộ
- Muốn màu nổi bật, bắt mắt
- Không ngại quay lại salon mỗi 6–8 tuần

**Balayage: Nghệ Thuật Tô Tay**

Balayage (từ tiếng Pháp "quét") là kỹ thuật tô tự do, trong đó màu được tô trực tiếp lên bề mặt tóc mà không dùng giấy bạc. Tạo ra màu mềm mại, hòa quyện, tự nhiên.

*Phù hợp nhất cho:*
- Muốn màu trông "tự nhiên" và ít bảo dưỡng
- Nâu tóc thêm sự ấm áp và chiều sâu
- Muốn để tóc mọc ra từ từ một cách duyên dáng
- Đi salon 3–4+ tháng một lần

**Bạn Nên Chọn Cái Nào?**

| Mục tiêu | Đề xuất |
|----------|---------|
| Tóc vàng platinum | Highlight giấy bạc |
| Thêm sắc ấm cho tóc nâu | Balayage |
| Thay đổi màu dramatique nhanh | Highlight giấy bạc |
| Ít bảo dưỡng, kết quả tự nhiên | Balayage |

**Kỹ Thuật Kết Hợp**

Nhiều khách hàng của chúng tôi thích kỹ thuật "balay-foilage" — kết hợp cả hai. Foil ở phần khung mặt để sáng, balayage xuyên suốt phần còn lại.`,
        coverImageUrl: "https://images.unsplash.com/photo-1560869713-7d0a29430803?w=800&q=80",
        category: "hair",
        isPublished: true,
        createdAt: Date.now() - 56 * 24 * 60 * 60 * 1000,
        publishedAt: Date.now() - 56 * 24 * 60 * 60 * 1000,
      },
      {
        slug: "spring-2026-makeup-trends-clean-dewy",
        titleEn: "Spring 2026 Makeup Trends: Clean Skin, Glossy Lips & Effortless Glow",
        titleVi: "Xu Hướng Trang Điểm Xuân 2026: Da Sạch, Môi Bóng & Vẻ Sáng Tự Nhiên",
        excerptEn: "Spring 2026 is all about skin that looks like skin — but better. Forget heavy foundations. This season's makeup is about enhancing what you have with lightweight products and a radiant finish.",
        excerptVi: "Xuân 2026 đề cao làn da trông như da — nhưng đẹp hơn. Quên foundation nặng đi. Mùa này là về việc tôn vinh những gì bạn có với sản phẩm nhẹ và độ hoàn thiện rạng rỡ.",
        contentEn: `Spring is here in Minnesota and the beauty world has spoken: 2026 is the year of effortless radiance. After years of full-glam, heavy contour, and baked powder, the pendulum has swung back to skin-forward beauty that celebrates natural features.

Here's what we're seeing on the runway and booking at Xinh & Shine Hair Lab:

**1. Glazed Donut Skin (Elevated)**

The glazed skin trend continues to evolve. The 2026 version is less about blinding highlight and more about a subtle, natural sheen — like you've had the best sleep of your life and drank 3 liters of water.

*How to achieve it:*
- Start with a hydrating primer
- Use a skin tint or light foundation (not full coverage)
- Apply a liquid highlighter mixed with your moisturizer
- Finish with a dewy-finish setting spray, not powder

**2. Glossy Lips Are Back**

High-shine, glossy lips dominated spring runways and we're obsessed. Not the sticky glosses of the early 2000s — these are comfortable, plumping formulas with a mirror-like finish.

*Top pairings:*
- Glossy lip + minimal eye = day look
- Glossy lip + smudged liner + defined brow = evening look
- For Vietnamese clients: warm coral-pink and terracotta shades photograph beautifully

**3. Lifted, Feathered Brows**

The "soap brow" look is evolving into a softer, more feathered shape. Full brows that follow your natural arch are the goal — not Instagram-drawn arcs.

*Pro tip:* Castor oil nightly + a clear brow gel daily grows and grooms brows in 4–6 weeks.

**4. Monochromatic Color Stories**

Pick one color family and use it across eyes, lips, and cheeks for a cohesive, effortless look. Terracotta is huge for spring — a terracotta blush, warm matte eye, and nude-brown lip is a foolproof combination for any skin tone.

**5. No-Makeup Makeup for Daily Life**

The most requested look at Xinh & Shine Hair Lab this spring is the "I'm not wearing makeup but I look great" look. It requires more technique than full glam but feels completely modern and wearable.

*The kit:*
- Tinted SPF moisturizer
- Concealer only where needed
- Cream blush in a soft pink or peach
- Mascara
- Tinted lip balm

Spring is the perfect time for a makeup lesson or refresh. Book a special event makeup session with us and we'll teach you how to recreate any of these looks at home.`,
        contentVi: `Mùa xuân đã về tại Minnesota và thế giới làm đẹp đã lên tiếng: 2026 là năm của vẻ rạng rỡ tự nhiên. Sau nhiều năm full-glam và contour nặng, làn sóng đã quay trở lại với vẻ đẹp tôn vinh da thật.

**1. Da Bánh Donut Bóng (Nâng Cấp)**

Xu hướng da bóng tiếp tục phát triển. Phiên bản 2026 ít chói hơn, tự nhiên hơn — như bạn vừa ngủ ngon nhất và uống 3 lít nước.

*Cách thực hiện:*
- Bắt đầu với primer dưỡng ẩm
- Dùng skin tint hoặc foundation nhẹ
- Thoa highlighter dạng lỏng trộn với kem dưỡng
- Xịt setting spray dạng dewy, không dùng phấn

**2. Môi Bóng Đã Trở Lại**

Môi bóng cao sáng thống trị các buổi trình diễn thời trang mùa xuân. Không phải gloss dính của đầu những năm 2000 — đây là công thức thoải mái với lớp hoàn thiện như gương.

*Kết hợp:*
- Môi bóng + mắt tối giản = look ban ngày
- Môi bóng + liner mờ + lông mày đậm = look buổi tối
- Cho khách hàng Việt: tông coral-hồng ấm và terracotta rất đẹp trong ảnh

**3. Lông Mày Nâng Lên, Mềm Tự Nhiên**

Hình dạng lông mày tự nhiên đầy đặn theo đường cung tự nhiên của bạn là mục tiêu.

**4. Câu Chuyện Màu Đơn Sắc**

Chọn một họ màu và dùng cho mắt, môi và má. Terracotta rất hot mùa xuân này — má terracotta, mắt matte ấm, môi nude-nâu là sự kết hợp hoàn hảo.

**5. Makeup "Không Makeup"**

Look được yêu cầu nhiều nhất tại Xinh & Shine Hair Lab mùa xuân này là "tôi không đang trang điểm nhưng tôi trông tuyệt." Cần kỹ thuật hơn full glam nhưng cảm giác hoàn toàn hiện đại.`,
        coverImageUrl: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=800&q=80",
        category: "makeup",
        isPublished: true,
        createdAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
        publishedAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
      },
    ];

    let count = 0;
    for (const post of posts) {
      // Upsert by slug so re-running the seed never creates duplicates.
      const existing = await ctx.db
        .query("blogPosts")
        .withIndex("by_slug", (q) => q.eq("slug", post.slug))
        .collect();
      if (existing.length > 0) {
        // Patch the first match, delete any stray duplicates of this slug.
        await ctx.db.patch(existing[0]._id, post);
        for (const dupe of existing.slice(1)) await ctx.db.delete(dupe._id);
      } else {
        await ctx.db.insert("blogPosts", post);
      }
      count++;
    }
    return `Seeded ${count} blog posts`;
  },
});

// ─── Dedupe & prune: keep one copy of each slug, cap at 5 most-recent ─────────
export const dedupeAndPrune = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const all = await ctx.db.query("blogPosts").order("desc").collect();

    // 1. Remove duplicate slugs (keep the newest of each).
    const seenSlugs = new Set<string>();
    let deletedDupes = 0;
    const survivors: typeof all = [];
    for (const post of all) {
      if (seenSlugs.has(post.slug)) {
        await ctx.db.delete(post._id);
        deletedDupes++;
      } else {
        seenSlugs.add(post.slug);
        survivors.push(post);
      }
    }

    // 2. Keep only the 5 most-recent remaining posts (by publishedAt/createdAt).
    survivors.sort(
      (a, b) => (b.publishedAt ?? b.createdAt) - (a.publishedAt ?? a.createdAt),
    );
    let deletedOld = 0;
    for (const post of survivors.slice(5)) {
      await ctx.db.delete(post._id);
      deletedOld++;
    }

    return `Removed ${deletedDupes} duplicate(s) and ${deletedOld} old post(s); ${Math.min(survivors.length, 5)} remain`;
  },
});

// ─── Backfill: give every post a unique, people-featuring cover image ─────────
// Walks all posts (oldest first) and assigns each a distinct curated cover so no
// two blog cards share the same photo. Dashboard/CLI-safe (internalMutation).
// Run with: npx convex run blogPosts:reassignUniqueCovers
export const reassignUniqueCovers = internalMutation({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("blogPosts").collect();
    all.sort((a, b) => a._creationTime - b._creationTime);

    const usedGlobal = new Set<string>();
    const results: string[] = [];
    for (const post of all) {
      const categoryPool = [
        ...(STOCK_COVERS[(post.category ?? "").toLowerCase()] ?? []),
        ...GENERIC_COVERS,
      ];
      // Prefer an unused cover from the post's own category, then any unused
      // cover across all categories, then fall back to the current/first.
      const pick =
        categoryPool.find((u) => !usedGlobal.has(u)) ??
        allCovers().find((u) => !usedGlobal.has(u)) ??
        post.coverImageUrl ??
        categoryPool[0];

      usedGlobal.add(pick);
      if (pick !== post.coverImageUrl) {
        await ctx.db.patch(post._id, { coverImageUrl: pick });
      }
      results.push(`${post.slug} -> ${pick}`);
    }
    return results;
  },
});
export const dedupeAndPruneInternal = internalMutation({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("blogPosts").order("desc").collect();

    // 1. Remove duplicate slugs (keep the newest of each).
    const seenSlugs = new Set<string>();
    let deletedDupes = 0;
    const survivors: typeof all = [];
    for (const post of all) {
      if (seenSlugs.has(post.slug)) {
        await ctx.db.delete(post._id);
        deletedDupes++;
      } else {
        seenSlugs.add(post.slug);
        survivors.push(post);
      }
    }

    // 2. Keep only the 5 most-recent remaining posts (by publishedAt/createdAt).
    survivors.sort(
      (a, b) => (b.publishedAt ?? b.createdAt) - (a.publishedAt ?? a.createdAt),
    );
    let deletedOld = 0;
    for (const post of survivors.slice(5)) {
      await ctx.db.delete(post._id);
      deletedOld++;
    }

    return `Removed ${deletedDupes} duplicate(s) and ${deletedOld} old post(s); ${Math.min(survivors.length, 5)} remain`;
  },
});
