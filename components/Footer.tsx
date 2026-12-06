import { SITE } from "@/data/site";

export default function Footer() {
  return (
    <footer className="foot">
      <span>© {new Date().getFullYear()} Yash Mahajan</span>
      <span className="fl">
        <a href={SITE.linkedin}>LinkedIn</a>
        <a href={SITE.github}>GitHub</a>
        <a href={SITE.youtube}>YouTube</a>
        <a href={SITE.resume}>Resume</a>
        <a href={"mailto:" + SITE.email}>{SITE.email}</a>
      </span>
    </footer>
  );
}
