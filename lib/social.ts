import type { IconType } from "react-icons";
import { FaFacebookF, FaInstagram, FaPinterestP, FaWhatsapp, FaXTwitter, FaYoutube } from "react-icons/fa6";

export interface SocialLink {
  label: string;
  href: string;
  icon: IconType;
}

const SOCIAL_NETWORKS: ReadonlyArray<{ key: string; label: string; icon: IconType }> = [
  { key: "facebook", label: "Facebook", icon: FaFacebookF },
  { key: "instagram", label: "Instagram", icon: FaInstagram },
  { key: "youtube", label: "YouTube", icon: FaYoutube },
  { key: "pinterest", label: "Pinterest", icon: FaPinterestP },
];

export const configuredSocialLinks = (links: Record<string, string>): SocialLink[] =>
  SOCIAL_NETWORKS.flatMap(({ key, label, icon }) => {
    const href = links[key]?.trim();
    return href ? [{ label, href, icon }] : [];
  });

export const articleShareLinks = (articleUrl: string, title: string): SocialLink[] => {
  const url = encodeURIComponent(articleUrl);
  return [
    {
      label: "Share on X",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${url}`,
      icon: FaXTwitter,
    },
    { label: "Share on Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${url}`, icon: FaFacebookF },
    {
      label: "Share on WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${title} ${articleUrl}`)}`,
      icon: FaWhatsapp,
    },
  ];
};
