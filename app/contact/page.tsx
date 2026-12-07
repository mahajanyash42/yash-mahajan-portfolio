import type { Metadata } from "next";
import ContactClient from "@/components/ContactClient";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Yash Mahajan. Graduating December 2026, open to AI Forward Deployed Engineer, Business Analyst and AI Innovation & Automation roles.",
};

export default function ContactPage() {
  return (
    <main>
      <section className="band contact pagehead" id="contact">
        <ContactClient />
      </section>
    </main>
  );
}
