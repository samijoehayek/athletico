import Hero from "./components/Hero";
import ProgramsSection from "./components/Activities";
import OtherActivitiesSection from "./components/OtherActivities";
import StatisticsSection from "./components/Statistics";
import OurClubSection from "./components/OurClubSection";
import PartnersSection from "./components/Partners";
import MyTeamSection from "./components/MyTeam";
import Footer from "./components/Footer";
import LatestNews from "./components/blog/LatestNews";

export default function Home() {
  return (
    <main>
      <Hero />
      <OurClubSection />
      <div id="programs">
        <ProgramsSection />
      </div>

      <OtherActivitiesSection />
      <StatisticsSection />
      <LatestNews />
      <PartnersSection />
      <MyTeamSection />
      <Footer />
    </main>
  );
}
