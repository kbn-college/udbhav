import CinematicIntro from "./components/CinematicIntro";
import HomeContent from "./components/HomeContent";

// Main page: the "Cinematic 3D" opening animation, then the home page.
export default function Page() {
  return (
    <>
      <CinematicIntro />
      <HomeContent />
    </>
  );
}
