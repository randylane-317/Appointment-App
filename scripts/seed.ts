/**
 * Appointly — Demo Seed Script
 * Run: npx tsx scripts/seed.ts
 *
 * Creates 5 businesses with services, staff, hours, past bookings, and reviews.
 */
import { createClient } from "@supabase/supabase-js";
import * as dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ─── Helpers ────────────────────────────────────────────────────────────────

function daysAgo(n: number, hour = 10, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function hoursLater(iso: string, minutes: number) {
  return new Date(new Date(iso).getTime() + minutes * 60_000).toISOString();
}

async function createUser(email: string, name: string, role: "client" | "business_owner") {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password: "Appointly2024!",
    email_confirm: true,
    user_metadata: { full_name: name, role },
  });
  if (error) throw new Error(`createUser ${email}: ${error.message}`);
  return data.user!;
}

async function insert<T extends object>(table: string, rows: T | T[]) {
  const arr = Array.isArray(rows) ? rows : [rows];
  const { data, error } = await supabase.from(table).insert(arr).select();
  if (error) throw new Error(`insert ${table}: ${error.message}`);
  return data as any[];
}

// ─── Main ────────────────────────────────────────────────────────────────────

async function seed() {
  console.log("Seeding demo data…\n");

  // ── 1. Users ──────────────────────────────────────────────────────────────
  console.log("Creating users…");

  const owner1 = await createUser("marcus@demo.appointly.app", "Marcus Reed", "business_owner");
  const owner2 = await createUser("sophie@demo.appointly.app", "Sophie Laurent", "business_owner");
  const owner3 = await createUser("ray@demo.appointly.app", "Ray Ortega", "business_owner");
  const owner4 = await createUser("diana@demo.appointly.app", "Diana Wells", "business_owner");
  const owner5 = await createUser("lily@demo.appointly.app", "Lily Nguyen", "business_owner");
  const client1 = await createUser("jordan@demo.appointly.app", "Jordan Hayes", "client");
  const client2 = await createUser("alex@demo.appointly.app", "Alex Monroe", "client");
  const client3 = await createUser("priya@demo.appointly.app", "Priya Sharma", "client");
  const client4 = await createUser("tyler@demo.appointly.app", "Tyler Brooks", "client");
  const client5 = await createUser("naomi@demo.appointly.app", "Naomi Chen", "client");
  const client6 = await createUser("sam@demo.appointly.app", "Sam Castillo", "client");

  console.log("  ✓ 11 users created\n");

  // ── 2. Businesses ─────────────────────────────────────────────────────────
  console.log("Creating businesses…");

  const businesses = await insert("businesses", [
    {
      owner_id: owner1.id,
      name: "The Modern Barber",
      slug: "the-modern-barber",
      description: "Brooklyn's premier barbershop delivering precision cuts, classic fades, and hot towel shaves. Walk-ins welcome, appointments preferred.",
      category: "barbershop",
      address: "142 Bedford Ave",
      city: "Brooklyn",
      state: "NY",
      zip: "11211",
      phone: "(718) 555-0142",
      website: "https://modernbarber.demo",
      instagram: "modernbarber_bk",
      is_active: true,
      requires_deposit: false,
      deposit_percentage: 0,
      average_rating: 4.8,
      total_reviews: 0,
    },
    {
      owner_id: owner2.id,
      name: "Lumière Salon",
      slug: "lumiere-salon",
      description: "A luxury hair salon in the heart of Manhattan. Specializing in color, cuts, and transformative blowouts. Book your next look with our award-winning team.",
      category: "salon",
      address: "350 W 57th St",
      city: "New York",
      state: "NY",
      zip: "10019",
      phone: "(212) 555-0350",
      website: "https://lumieresalon.demo",
      instagram: "lumiere_salon_nyc",
      is_active: true,
      requires_deposit: true,
      deposit_percentage: 25,
      average_rating: 4.9,
      total_reviews: 0,
    },
    {
      owner_id: owner3.id,
      name: "Ink Society",
      slug: "ink-society",
      description: "Fine line, traditional, and custom tattoo studio. Each piece is a collaboration — we work with you to bring your vision to life. Consultations always free.",
      category: "tattoo",
      address: "87 N 3rd St",
      city: "Brooklyn",
      state: "NY",
      zip: "11249",
      phone: "(718) 555-0087",
      instagram: "ink_society_bk",
      is_active: true,
      requires_deposit: true,
      deposit_percentage: 30,
      average_rating: 4.7,
      total_reviews: 0,
    },
    {
      owner_id: owner4.id,
      name: "Serenity Spa",
      slug: "serenity-spa",
      description: "An urban sanctuary offering therapeutic massage, facials, and body treatments. Step away from the city and into deep relaxation.",
      category: "spa",
      address: "20 E 76th St",
      city: "New York",
      state: "NY",
      zip: "10021",
      phone: "(212) 555-0020",
      website: "https://serenityspa.demo",
      instagram: "serenity_spa_nyc",
      is_active: true,
      requires_deposit: false,
      deposit_percentage: 0,
      average_rating: 4.9,
      total_reviews: 0,
    },
    {
      owner_id: owner5.id,
      name: "Glow Nail Studio",
      slug: "glow-nail-studio",
      description: "Queens' most creative nail studio. From minimalist to maximalist — gel, acrylics, nail art, and everything in between. Non-toxic products only.",
      category: "nail_salon",
      address: "35-12 Ditmars Blvd",
      city: "Astoria",
      state: "NY",
      zip: "11105",
      phone: "(718) 555-0312",
      instagram: "glownailstudio",
      is_active: true,
      requires_deposit: false,
      deposit_percentage: 0,
      average_rating: 4.6,
      total_reviews: 0,
    },
  ]);

  const [biz1, biz2, biz3, biz4, biz5] = businesses;
  console.log(`  ✓ ${businesses.length} businesses created\n`);

  // ── 3. Business Hours ─────────────────────────────────────────────────────
  console.log("Creating business hours…");

  const hoursRows: object[] = [];
  for (const biz of businesses) {
    // Mon=1..Fri=5: open 9–7, Sat=6: 10–6, Sun=0: closed
    hoursRows.push(
      { business_id: biz.id, day_of_week: 0, open_time: "10:00", close_time: "17:00", is_closed: biz.id === biz3.id },
      { business_id: biz.id, day_of_week: 1, open_time: "09:00", close_time: "19:00", is_closed: false },
      { business_id: biz.id, day_of_week: 2, open_time: "09:00", close_time: "19:00", is_closed: false },
      { business_id: biz.id, day_of_week: 3, open_time: "09:00", close_time: "19:00", is_closed: false },
      { business_id: biz.id, day_of_week: 4, open_time: "09:00", close_time: "19:00", is_closed: false },
      { business_id: biz.id, day_of_week: 5, open_time: "09:00", close_time: "20:00", is_closed: false },
      { business_id: biz.id, day_of_week: 6, open_time: "10:00", close_time: "18:00", is_closed: false }
    );
  }
  await insert("business_hours", hoursRows);
  console.log(`  ✓ Hours set for all businesses\n`);

  // ── 4. Services ───────────────────────────────────────────────────────────
  console.log("Creating services…");

  const allServices = await insert("services", [
    // The Modern Barber
    { business_id: biz1.id, name: "Classic Cut", description: "A timeless haircut tailored to your face shape and style preference.", price: 3500, duration: 30, is_active: true },
    { business_id: biz1.id, name: "Fade & Design", description: "High fade with precision line work and custom designs.", price: 5000, duration: 45, is_active: true },
    { business_id: biz1.id, name: "Beard Trim & Shape", description: "Expert beard sculpting and trimming for a clean, defined look.", price: 2500, duration: 20, is_active: true },
    { business_id: biz1.id, name: "Hot Towel Shave", description: "Traditional straight-razor shave with hot towel treatment.", price: 4500, duration: 40, is_active: true },

    // Lumière Salon
    { business_id: biz2.id, name: "Cut & Style", description: "A personalized haircut with blow-dry and styling.", price: 12000, duration: 75, is_active: true },
    { business_id: biz2.id, name: "Blowout", description: "Salon-quality blowout for volume, smoothness, or waves.", price: 8500, duration: 60, is_active: true },
    { business_id: biz2.id, name: "Full Color", description: "Single-process color from root to tip using premium ammonia-free dyes.", price: 18000, duration: 150, is_active: true },
    { business_id: biz2.id, name: "Balayage & Highlights", description: "Hand-painted highlights for a natural, sun-kissed finish.", price: 28000, duration: 210, is_active: true },
    { business_id: biz2.id, name: "Deep Conditioning Treatment", description: "Intensive moisture repair for damaged or color-treated hair.", price: 6500, duration: 45, is_active: true },

    // Ink Society
    { business_id: biz3.id, name: "Small Tattoo", description: "Up to 2 inches. Fine line or traditional. Simple designs.", price: 15000, duration: 60, is_active: true },
    { business_id: biz3.id, name: "Medium Piece", description: "2–5 inch design. Custom artwork, full shading included.", price: 30000, duration: 120, is_active: true },
    { business_id: biz3.id, name: "Half-Day Session", description: "4 hours of tattooing for larger, more complex pieces.", price: 60000, duration: 240, is_active: true },
    { business_id: biz3.id, name: "Touch-Up", description: "Free-ink touch-ups on work done at Ink Society within 1 year.", price: 0, duration: 45, is_active: true },

    // Serenity Spa
    { business_id: biz4.id, name: "Swedish Massage", description: "Classic full-body massage to relieve tension and improve circulation.", price: 11000, duration: 60, is_active: true },
    { business_id: biz4.id, name: "Deep Tissue Massage", description: "Targeted pressure work for chronic muscle tension and recovery.", price: 13000, duration: 60, is_active: true },
    { business_id: biz4.id, name: "Couples Massage", description: "Side-by-side Swedish massage for two. Perfect for any occasion.", price: 22000, duration: 90, is_active: true },
    { business_id: biz4.id, name: "Aromatherapy Facial", description: "Customized facial using botanical oils and steam treatment.", price: 9500, duration: 60, is_active: true },

    // Glow Nail Studio
    { business_id: biz5.id, name: "Gel Manicure", description: "Long-lasting gel polish with cuticle care and hand massage.", price: 4500, duration: 60, is_active: true },
    { business_id: biz5.id, name: "Classic Pedicure", description: "Foot soak, exfoliation, shape, and regular polish.", price: 5500, duration: 60, is_active: true },
    { business_id: biz5.id, name: "Gel Pedicure", description: "Full pedicure service with gel polish for lasting color.", price: 6500, duration: 75, is_active: true },
    { business_id: biz5.id, name: "Nail Art", description: "Freehand nail art added to any service. Pricing per nail.", price: 1500, duration: 30, is_active: true },
    { business_id: biz5.id, name: "Acrylic Full Set", description: "Full set of sculpted acrylic nails in your chosen shape and length.", price: 7000, duration: 90, is_active: true },
  ]);

  console.log(`  ✓ ${allServices.length} services created\n`);

  // Index services by business
  const svcByBiz: Record<string, any[]> = {};
  for (const s of allServices) {
    if (!svcByBiz[s.business_id]) svcByBiz[s.business_id] = [];
    svcByBiz[s.business_id].push(s);
  }

  // ── 5. Staff ──────────────────────────────────────────────────────────────
  console.log("Creating staff…");

  const allStaff = await insert("staff", [
    // The Modern Barber
    { business_id: biz1.id, name: "James Carter", title: "Master Barber", bio: "15 years behind the chair. Specializes in classic cuts and skin fades.", is_active: true },
    { business_id: biz1.id, name: "Miguel Santos", title: "Senior Barber", bio: "Known for intricate designs and the sharpest fades in Brooklyn.", is_active: true },
    { business_id: biz1.id, name: "Devon Williams", title: "Barber", bio: "Fresh talent with a keen eye for detail. Loves beards and razor work.", is_active: true },

    // Lumière Salon
    { business_id: biz2.id, name: "Sophie Laurent", title: "Creative Director", bio: "Paris-trained colorist with 12 years of experience at top NYC salons.", is_active: true },
    { business_id: biz2.id, name: "Naomi Chen", title: "Color Specialist", bio: "Balayage and highlight expert. Creates effortless, natural-looking color.", is_active: true },
    { business_id: biz2.id, name: "Alex Rivera", title: "Stylist", bio: "Master of the blowout and precision cuts for all hair textures.", is_active: true },

    // Ink Society
    { business_id: biz3.id, name: "Ray Ortega", title: "Lead Artist", bio: "Specializes in fine-line, geometric, and Japanese-inspired work.", is_active: true },
    { business_id: biz3.id, name: "Zara Kim", title: "Tattoo Artist", bio: "Known for delicate botanical illustrations and custom script.", is_active: true },

    // Serenity Spa
    { business_id: biz4.id, name: "Diana Wells", title: "Lead Therapist", bio: "Licensed massage therapist with 10 years of clinical experience.", is_active: true },
    { business_id: biz4.id, name: "Marcus Lee", title: "Aesthetician", bio: "Expert in customized facials and skin health consultations.", is_active: true },

    // Glow Nail Studio
    { business_id: biz5.id, name: "Lily Nguyen", title: "Senior Nail Tech", bio: "Nail art specialist with a following for her intricate hand-painted designs.", is_active: true },
    { business_id: biz5.id, name: "Jessica Park", title: "Nail Technician", bio: "Precise, clean work with a focus on nail health and longevity.", is_active: true },
  ]);

  console.log(`  ✓ ${allStaff.length} staff created\n`);

  // ── 6. Staff Services ─────────────────────────────────────────────────────
  console.log("Linking staff to services…");

  const staffByBiz: Record<string, any[]> = {};
  for (const s of allStaff) {
    if (!staffByBiz[s.business_id]) staffByBiz[s.business_id] = [];
    staffByBiz[s.business_id].push(s);
  }

  const staffServiceRows: object[] = [];
  for (const bizId of Object.keys(staffByBiz)) {
    const staff = staffByBiz[bizId];
    const services = svcByBiz[bizId] || [];
    for (const member of staff) {
      for (const svc of services) {
        staffServiceRows.push({ staff_id: member.id, service_id: svc.id });
      }
    }
  }
  await insert("staff_services", staffServiceRows);
  console.log(`  ✓ ${staffServiceRows.length} staff-service links created\n`);

  // ── 7. Working Hours ──────────────────────────────────────────────────────
  console.log("Creating working hours…");

  const workingHoursRows: object[] = [];
  for (const member of allStaff) {
    workingHoursRows.push(
      { staff_id: member.id, day_of_week: 0, start_time: "10:00", end_time: "17:00", is_day_off: true },
      { staff_id: member.id, day_of_week: 1, start_time: "09:00", end_time: "19:00", is_day_off: false },
      { staff_id: member.id, day_of_week: 2, start_time: "09:00", end_time: "19:00", is_day_off: false },
      { staff_id: member.id, day_of_week: 3, start_time: "09:00", end_time: "19:00", is_day_off: false },
      { staff_id: member.id, day_of_week: 4, start_time: "09:00", end_time: "19:00", is_day_off: false },
      { staff_id: member.id, day_of_week: 5, start_time: "09:00", end_time: "20:00", is_day_off: false },
      { staff_id: member.id, day_of_week: 6, start_time: "10:00", end_time: "18:00", is_day_off: false }
    );
  }
  await insert("working_hours", workingHoursRows);
  console.log(`  ✓ Working hours set for all staff\n`);

  // ── 8. Past Bookings ──────────────────────────────────────────────────────
  console.log("Creating past bookings…");

  // Convenience lookup
  const s = (bizIndex: number, svcIndex: number) => svcByBiz[businesses[bizIndex].id][svcIndex];
  const st = (bizIndex: number, staffIndex: number) => staffByBiz[businesses[bizIndex].id][staffIndex];

  const bookingDefs = [
    // biz1 – The Modern Barber
    { client: client1, biz: biz1, svc: s(0,0), staff: st(0,0), daysAgoN: 14, hour: 10, name: "Jordan Hayes", email: "jordan@demo.appointly.app" },
    { client: client2, biz: biz1, svc: s(0,1), staff: st(0,1), daysAgoN: 10, hour: 11, name: "Alex Monroe", email: "alex@demo.appointly.app" },
    { client: client4, biz: biz1, svc: s(0,2), staff: st(0,2), daysAgoN: 7,  hour: 14, name: "Tyler Brooks", email: "tyler@demo.appointly.app" },
    { client: client6, biz: biz1, svc: s(0,3), staff: st(0,0), daysAgoN: 5,  hour: 16, name: "Sam Castillo", email: "sam@demo.appointly.app" },

    // biz2 – Lumière Salon
    { client: client3, biz: biz2, svc: s(1,0), staff: st(1,0), daysAgoN: 20, hour: 10, name: "Priya Sharma", email: "priya@demo.appointly.app" },
    { client: client5, biz: biz2, svc: s(1,2), staff: st(1,1), daysAgoN: 15, hour: 13, name: "Naomi Chen", email: "naomi@demo.appointly.app" },
    { client: client1, biz: biz2, svc: s(1,1), staff: st(1,2), daysAgoN: 8,  hour: 11, name: "Jordan Hayes", email: "jordan@demo.appointly.app" },

    // biz3 – Ink Society
    { client: client2, biz: biz3, svc: s(2,0), staff: st(2,0), daysAgoN: 30, hour: 13, name: "Alex Monroe", email: "alex@demo.appointly.app" },
    { client: client4, biz: biz3, svc: s(2,1), staff: st(2,1), daysAgoN: 18, hour: 14, name: "Tyler Brooks", email: "tyler@demo.appointly.app" },

    // biz4 – Serenity Spa
    { client: client5, biz: biz4, svc: s(3,0), staff: st(3,0), daysAgoN: 12, hour: 10, name: "Naomi Chen", email: "naomi@demo.appointly.app" },
    { client: client6, biz: biz4, svc: s(3,3), staff: st(3,1), daysAgoN: 9,  hour: 14, name: "Sam Castillo", email: "sam@demo.appointly.app" },
    { client: client3, biz: biz4, svc: s(3,1), staff: st(3,0), daysAgoN: 6,  hour: 16, name: "Priya Sharma", email: "priya@demo.appointly.app" },

    // biz5 – Glow Nail Studio
    { client: client1, biz: biz5, svc: s(4,0), staff: st(4,0), daysAgoN: 21, hour: 10, name: "Jordan Hayes", email: "jordan@demo.appointly.app" },
    { client: client3, biz: biz5, svc: s(4,4), staff: st(4,1), daysAgoN: 11, hour: 12, name: "Priya Sharma", email: "priya@demo.appointly.app" },
    { client: client6, biz: biz5, svc: s(4,2), staff: st(4,0), daysAgoN: 4,  hour: 15, name: "Sam Castillo", email: "sam@demo.appointly.app" },
  ];

  const bookingRows = bookingDefs.map((b) => {
    const start = daysAgo(b.daysAgoN, b.hour);
    return {
      business_id: b.biz.id,
      client_id: b.client.id,
      staff_id: b.staff.id,
      service_id: b.svc.id,
      start_time: start,
      end_time: hoursLater(start, b.svc.duration),
      status: "completed",
      price: b.svc.price,
      deposit_amount: 0,
      client_name: b.name,
      client_email: b.email,
    };
  });

  const bookings = await insert("bookings", bookingRows);
  console.log(`  ✓ ${bookings.length} past bookings created\n`);

  // ── 9. Reviews ────────────────────────────────────────────────────────────
  console.log("Creating reviews…");

  const reviewDefs = [
    // biz1
    { bkIdx: 0,  rating: 5, comment: "James is hands down the best barber in Brooklyn. Clean fade, great conversation, won't go anywhere else." },
    { bkIdx: 1,  rating: 5, comment: "Miguel did an incredible design on my fade. Took his time and the result was perfect." },
    { bkIdx: 2,  rating: 4, comment: "Great beard trim, very precise. Will definitely be back." },
    { bkIdx: 3,  rating: 5, comment: "First time getting a hot towel shave — absolutely incredible experience. Felt like a new person." },

    // biz2
    { bkIdx: 4,  rating: 5, comment: "Sophie completely transformed my hair. The color is exactly what I had in mind and the whole experience was luxurious." },
    { bkIdx: 5,  rating: 5, comment: "Naomi is a genius with highlights. My hair has never looked this good. Already booked my next appointment." },
    { bkIdx: 6,  rating: 4, comment: "Beautiful blowout, lasted three days. The salon atmosphere is stunning too." },

    // biz3
    { bkIdx: 7,  rating: 5, comment: "Ray's fine line work is unreal. My piece healed beautifully and everyone asks who did it." },
    { bkIdx: 8,  rating: 4, comment: "Zara did a gorgeous botanical piece for me. Really listened to what I wanted and the result was stunning." },

    // biz4
    { bkIdx: 9,  rating: 5, comment: "Best Swedish massage I've ever had. Diana is incredibly skilled — I left feeling completely restored." },
    { bkIdx: 10, rating: 5, comment: "The aromatherapy facial was divine. My skin was glowing for a week after. Already booked again." },
    { bkIdx: 11, rating: 4, comment: "Very relaxing deep tissue massage. Marcus really knows how to target problem areas." },

    // biz5
    { bkIdx: 12, rating: 5, comment: "Lily is an artist. My gel nails lasted over 3 weeks and the design was exactly what I asked for." },
    { bkIdx: 13, rating: 4, comment: "Great acrylic set, very clean and well-shaped. The studio is cute and clean too." },
    { bkIdx: 14, rating: 5, comment: "The nail art Lily painted was absolutely stunning. Got so many compliments. 10/10." },
  ];

  const reviewRows = reviewDefs.map((r) => {
    const bk = bookings[r.bkIdx];
    return {
      booking_id: bk.id,
      business_id: bk.business_id,
      client_id: bk.client_id,
      staff_id: bk.staff_id,
      rating: r.rating,
      comment: r.comment,
    };
  });

  await insert("reviews", reviewRows);
  console.log(`  ✓ ${reviewRows.length} reviews created\n`);

  // ── Done ──────────────────────────────────────────────────────────────────
  console.log("─────────────────────────────────────────");
  console.log("Seed complete!");
  console.log("");
  console.log("Demo login credentials (all accounts):");
  console.log("  Password: Appointly2024!");
  console.log("");
  console.log("Business owners:");
  console.log("  marcus@demo.appointly.app   → The Modern Barber");
  console.log("  sophie@demo.appointly.app   → Lumière Salon");
  console.log("  ray@demo.appointly.app      → Ink Society");
  console.log("  diana@demo.appointly.app    → Serenity Spa");
  console.log("  lily@demo.appointly.app     → Glow Nail Studio");
  console.log("");
  console.log("Clients (have bookings & reviews):");
  console.log("  jordan@demo.appointly.app");
  console.log("  alex@demo.appointly.app");
  console.log("  priya@demo.appointly.app");
  console.log("  tyler@demo.appointly.app");
  console.log("  naomi@demo.appointly.app");
  console.log("  sam@demo.appointly.app");
  console.log("─────────────────────────────────────────");
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
