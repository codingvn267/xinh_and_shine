"use client";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import { useLang } from "@/components/LangProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function AboutPage() {
  const { lang, t } = useLang();
  const team = useQuery(api.team.list, { activeOnly: true });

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
              {team === undefined && <p className="section-sub">Loading team...</p>}
              {team !== undefined && team.length === 0 && (
                <p className="section-sub">Team profiles will appear here soon.</p>
              )}
              {team?.map((member) => (
                <div key={member._id} className="team-card">
                  <div className="card-photo team-photo">
                    {member.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={member.photoUrl} alt={member.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
                    ) : (
                      <div className="photo-placeholder">{member.name}</div>
                    )}
                  </div>
                  <h3>{member.name}</h3>
                  <p className="team-role">{lang === "vi" ? member.roleVi : member.roleEn}</p>
                  <p className="team-exp">{member.yearsExperience} {t.experience}</p>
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
