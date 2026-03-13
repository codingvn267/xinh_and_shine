"use client";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const team = [
  { name: "Vannessa", role: { en: "Lead Hair Stylist", vi: "Stylist tóc chính" }, years: 8 },
  { name: "Thi", role: { en: "Makeup Artist", vi: "Chuyên viên trang điểm" }, years: 6 },
  { name: "Trang", role: { en: "Colorist", vi: "Chuyên gia nhuộm" }, years: 5 },
  { name: "Hà", role: { en: "Hair Stylist", vi: "Stylist tóc" }, years: 4 },
];

export default function AboutPage() {
  const { lang, t } = useLang();

  return (
    <>
      <Navbar />
      <main>
        <section className="section">
          <div className="container">
            <h1>{t.aboutTitle}</h1>
            <p className="section-sub">{t.aboutSubtitle}</p>

            <div className="about-story">
              <div className="card-photo large">
                <div className="photo-placeholder">Salon Interior Photo</div>
              </div>
              <div className="about-text">
                <p className="lead">{t.aboutStory}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <h2>{t.ourTeam}</h2>
            <div className="team-grid">
              {team.map((member) => (
                <div key={member.name} className="team-card">
                  <div className="card-photo team-photo">
                    <div className="photo-placeholder">{member.name}</div>
                  </div>
                  <h3>{member.name}</h3>
                  <p className="team-role">{member.role[lang]}</p>
                  <p className="team-exp">{member.years} {t.experience}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
