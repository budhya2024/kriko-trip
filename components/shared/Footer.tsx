"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import footerBg from "@/public/assets/images/footer-bg-1-2-2.webp";
import { Phone, Mail, ChevronDown } from "lucide-react";
import { useSiteSettings, DEFAULT_SITE_SETTINGS } from "./SettingsContext";
import { useSiteNavigation } from "./SiteNavigationContext";
import { destinationHref, featuredFirst, themeHref } from "@/lib/navigation";
import { configuredSocialLinks } from "@/lib/social";
import type { SiteSettings } from "@/lib/api/contracts";

export interface FooterProps {
  settings?: SiteSettings;
}

const FOOTER_LINK_LIMIT = 10;

const splitAddressLines = (address: string): string[] => {
  const separatorIndex = address.indexOf(", ");
  return separatorIndex === -1
    ? [address]
    : [address.slice(0, separatorIndex), address.slice(separatorIndex + 2)];
};

const resources = [
  { label: "About KrikoTrip", href: "/about-us" },
  { label: "Travel Gallery", href: "/gallery" },
  { label: "Health & Safety Measure", href: "/health-and-safety" },
  { label: "Customize Tour", href: "/contact-us" },
  { label: "Travel Inspirations", href: "/blogs" },
  { label: "Traveler Reviews", href: "/#traveler-reviews" },
  { label: "Terms & Condition", href: "/terms-of-service" },
  { label: "Sitemap", href: "/sitemap.xml" },
];

type FooterSection = "destinations" | "searches" | "resources";

interface FooterLink {
  key: string;
  label: string;
  href: string;
}

interface FooterLinkColumnProps {
  title: string;
  links: FooterLink[];
  isOpen: boolean;
  onToggle: () => void;
  className: string;
}

function FooterLinkColumn({ title, links, isOpen, onToggle, className }: FooterLinkColumnProps) {
  return (
    <div className={`${className} text-left border-b border-white/10 pb-3 sm:border-b-0 sm:pb-0`}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between text-white font-semibold sm:font-bold text-[16px] sm:text-[18px] sm:mb-5 tracking-tight sm:pointer-events-none cursor-pointer sm:cursor-default"
      >
        <span>{title}</span>
        <ChevronDown
          className={`w-4 h-4 text-white/80 sm:hidden transition-transform duration-300 ease-out ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out sm:grid-rows-[1fr] sm:opacity-100 ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <ul className="pt-3 sm:pt-0 space-y-2.5 sm:space-y-3">
            {links.map((link) => (
              <li key={link.key}>
                <Link
                  href={link.href}
                  className="text-xs sm:text-sm font-medium text-white/80 hover:text-white transition-colors duration-150 inline-block"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function Footer({ settings }: FooterProps = {}) {
  const contextSettings = useSiteSettings();
  const currentSettings = settings ?? contextSettings ?? DEFAULT_SITE_SETTINGS;
  const supportPhone = currentSettings.supportPhone;
  const supportEmail = currentSettings.contactEmail;
  const agencyName = currentSettings.agencyName;
  const address = currentSettings.address || "BL-A Shop-GLP/5 676 Green Land Park, Sonarpur, Kolkata - 700103";
  const telHref = "tel:" + supportPhone.replace(/\s+/g, "");
  const mailHref = "mailto:" + supportEmail;
  const socialLinks = configuredSocialLinks(currentSettings.socialLinks ?? {});
  const { destinations, themes } = useSiteNavigation();
  const [openSection, setOpenSection] = useState<FooterSection | null>(null);
  const topDestinationLinks: FooterLink[] = featuredFirst(destinations)
    .slice(0, FOOTER_LINK_LIMIT)
    .map((destination) => ({
      key: destination.slug,
      label: `${destination.name} Tour`,
      href: destinationHref(destination.slug),
    }));
  const popularThemeLinks: FooterLink[] = themes.slice(0, FOOTER_LINK_LIMIT).map((theme) => ({
    key: theme.slug,
    label: theme.name,
    href: themeHref(theme.slug),
  }));
  const resourceLinks: FooterLink[] = resources.map((resource) => ({ key: resource.href, ...resource }));

  const toggleSection = (section: FooterSection) => {
    setOpenSection((current) => (current === section ? null : section));
  };

  return (
    <footer className="w-full bg-[#073571] text-white relative overflow-hidden pt-8 md:pt-16 pb-6 md:pb-12 print:hidden">
      <div className="absolute inset-0 pointer-events-none z-0">
        <Image
          src={footerBg}
          alt="Footer Background Pattern"
          fill
          sizes="100vw"
          className="object-cover object-bottom"
        />
      </div>

      <div className="container relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8">

          <div className="sm:col-span-2 lg:col-span-4 flex flex-col items-start pr-0 lg:pr-6">
            <Link href="/" className="flex items-center gap-3 mb-6">
              <Image
                src="/assets/images/brand-logo.png"
                height={100}
                width={200}
                alt="KrikoTrip Logo"
                className="h-10 sm:h-11 w-auto object-contain brightness-0 invert"
              />
            </Link>

            <div className="text-left space-y-1.5 mb-6 text-sm text-white/80 leading-relaxed font-medium">
              <p className="font-bold text-white text-[15px]">
                {agencyName}
              </p>
              {splitAddressLines(address).map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p className="pt-1.5 flex items-center gap-2 text-white/90">
                <Phone className="w-3.5 h-3.5 text-[#03ADFF] shrink-0" />
                <a href={telHref} className="hover:text-white transition-colors">
                  {supportPhone}
                </a>
              </p>
              <p className="flex items-center gap-2 text-white/90">
                <Mail className="w-3.5 h-3.5 text-[#03ADFF] shrink-0" />
                <a href={mailHref} className="hover:text-white transition-colors break-all">
                  {supportEmail}
                </a>
              </p>
            </div>

            <div className="flex items-center gap-2.5 mb-6">
              {socialLinks.map((s) => (
                <Link
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#1877F2] text-white/90 hover:text-white flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-95 shadow-sm"
                >
                  <s.icon className="w-3.5 h-3.5" />
                </Link>
              ))}
            </div>
          </div>

          <FooterLinkColumn
            title="Top Destination"
            links={topDestinationLinks}
            isOpen={openSection === "destinations"}
            onToggle={() => toggleSection("destinations")}
            className="lg:col-span-3"
          />

          <FooterLinkColumn
            title="Popular Search"
            links={popularThemeLinks}
            isOpen={openSection === "searches"}
            onToggle={() => toggleSection("searches")}
            className="lg:col-span-3"
          />

          <FooterLinkColumn
            title="Resources"
            links={resourceLinks}
            isOpen={openSection === "resources"}
            onToggle={() => toggleSection("resources")}
            className="lg:col-span-2"
          />

        </div>

        <div className="mt-10 sm:mt-14 pt-6 sm:pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-white/75 text-center sm:text-left">
          <p>
            © 2026 {agencyName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/privacy-policy" className="hover:text-white transition-colors">
              Cookie Settings
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
