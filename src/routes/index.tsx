import { createFileRoute } from "@tanstack/react-router";
import { AttendanceDashboard } from "@/components/attendance-dashboard";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Attenda — Attendance overview" },
      {
        name: "description",
        content: "A clear, polished view of attendance, schedules and team activity.",
      },
      { property: "og:title", content: "Attenda — Attendance overview" },
      {
        property: "og:description",
        content: "A clear, polished view of attendance, schedules and team activity.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <AttendanceDashboard />;
}
