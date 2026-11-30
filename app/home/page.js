import IntroLoader from "../components/IntroLoader";
import HomeContent from "../components/HomeContent";

// /home: the same home page with the original stage-and-curtains opening animation.
export default function Page() {
  return (
    <>
      <IntroLoader />
      <HomeContent />
    </>
  );
}
