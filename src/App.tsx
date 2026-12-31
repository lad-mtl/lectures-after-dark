import { useAnalytics } from "./hooks/useAnalytics";
import { Navigate, Routes, Route } from "react-router-dom";
import { SiteLayout } from "./components/SiteLayout";
import { NotFound } from "./pages/NotFound";
import GroupBookings from "./pages/GroupBookings";
import Home from "./pages/Home";
import { Events, EventDetail } from "./pages/Events";
import { Speakers } from "./pages/Speakers";
import { Topics } from "./pages/Topics";
import { About } from "./pages/About";
import GetInvolved from "./pages/GetInvolved";
import NewsletterStatus from "./pages/NewsletterStatus";
import PrivacyPolicy from "./pages/PrivacyPolicy";

export default function App() {
  useAnalytics();
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="groups" element={<GroupBookings />} />
        <Route path="events" element={<Events />} />
        <Route path="events/:id" element={<EventDetail />} />
        <Route path="speakers" element={<Speakers />} />
        <Route path="topics" element={<Topics />} />
        <Route path="about" element={<About />} />
        <Route path="about-us" element={<Navigate to="/about" replace />} />
        <Route
          path="privacy-policy"
          element={<Navigate to="/privacy" replace />}
        />
        <Route
          path="get-involved"
          element={<Navigate to="/get-involved/speaker" replace />}
        />
        <Route path="get-involved/:kind" element={<GetInvolved />} />

        <Route
          path="venue"
          element={<Navigate to="/get-involved/venue" replace />}
        />

        <Route path="newsletter" element={<NewsletterStatus />} />
        <Route path="privacy" element={<PrivacyPolicy />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
