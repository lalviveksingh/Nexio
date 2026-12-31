import type { Metadata } from "next";
import { pageUrl } from "@/lib/seo";
import { StudioApp } from "@/studio/StudioApp";
import "./studio.css";

export const metadata: Metadata = {
  ...pageUrl("/classroom-studio"),
  title: "Classroom Studio — interactive website demo",
  description:
    "Try a sample interactive classroom in your browser: whiteboard, lessons, quizzes, presentation, classroom tools and simulated wireless sharing. Sample data only.",
};

export default function ClassroomStudioPage() {
  return (
    <section className="studio-page" aria-label="NEXIO Classroom Studio — interactive website demonstration">
      <StudioApp />
    </section>
  );
}
