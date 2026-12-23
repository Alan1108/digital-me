import { FaGithub, FaInstagram, FaLinkedinIn, FaMedium, FaXTwitter } from "react-icons/fa6";
import { LuLink, LuMail, LuScale, LuUser } from "react-icons/lu";

const icons = {
  github: FaGithub, instagram: FaInstagram, linkedin: FaLinkedinIn, medium: FaMedium, x: FaXTwitter,
  mail: LuMail, scale: LuScale, user: LuUser,
};

export default function Icon({ name }: { name?: string }) {
  const Glyph = icons[name as keyof typeof icons] ?? LuLink;
  return <Glyph aria-hidden="true" />;
}
