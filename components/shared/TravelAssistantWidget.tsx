"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  X,
  Send,
  RotateCcw,
  PhoneCall,
  MapPin,
  Clock,
  ArrowRight,
  Star,
  Loader2,
} from "lucide-react";
import type { PackageListItem } from "@/lib/api/contracts";
import { apiGet } from "@/lib/api/http";
import { formatInr, toPaise } from "@/lib/format";
import {
  destinationHref,
  featuredFirst,
  themeHref,
  type NavDestination,
  type NavTheme,
  type SiteNavigation,
} from "@/lib/navigation";
import { useAuth } from "./AuthContext";
import { useSiteNavigation } from "./SiteNavigationContext";
import { openCallbackModal } from "./RequestCallbackWidget";

interface BrowseLink {
  label: string;
  href: string;
}

interface AssistantReply {
  text: string;
  emptyText?: string;
  packagesPath?: string;
  browseLink?: BrowseLink;
  showCallbackCta: boolean;
  callbackDestination?: string;
}

interface ChatMessage {
  id: number;
  sender: "assistant" | "user";
  text: string;
  packages?: PackageListItem[];
  isLoadingPackages?: boolean;
  browseLink?: BrowseLink;
  showCallbackCta?: boolean;
  callbackDestination?: string;
}

const SUGGESTION_LIMIT = 3;
const DEFAULT_BUDGET_RUPEES = 25000;
const QUICK_PROMPT_DESTINATION_COUNT = 2;
const DESTINATION_MENTION_COUNT = 10;
const HIDDEN_PATHS = new Set(["/login", "/register"]);

const STATIC_QUICK_PROMPTS = [
  "Under ₹25,000",
  "Honeymoon Ideas",
  "Family Tours",
  "Request a Call Back",
];

const CALLBACK_KEYWORDS = ["call", "agent", "speak", "custom", "contact", "discount", "offer"];
const BUDGET_KEYWORDS = ["budget", "cheap", "under", "below"];
const ROMANTIC_KEYWORDS = ["honeymoon", "couple", "romantic"];
const FAMILY_KEYWORDS = ["family", "group", "kids"];
const ADVENTURE_KEYWORDS = ["adventure", "trek", "hill", "mountain", "snow"];
const POPULAR_KEYWORDS = ["popular", "best", "all", "top"];

const includesAny = (text: string, keywords: string[]): boolean =>
  keywords.some((keyword) => text.includes(keyword));

const packagesPath = (params: Record<string, string>): string =>
  `/packages?${new URLSearchParams({ ...params, limit: String(SUGGESTION_LIMIT) }).toString()}`;

const findDestination = (text: string, destinations: NavDestination[]): NavDestination | undefined =>
  destinations.find(
    (destination) =>
      text.includes(destination.name.toLowerCase()) || text.includes(destination.slug.toLowerCase())
  );

const themeKeywords = (theme: NavTheme): string[] =>
  theme.name
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((word) => word.length >= 4)
    .map((word) => word.replace(/e?s$/, ""));

const findTheme = (text: string, themes: NavTheme[]): NavTheme | undefined =>
  themes.find((theme) => includesAny(text, themeKeywords(theme)));

const parseBudgetRupees = (text: string): number => {
  const match = text.replace(/,/g, "").match(/(\d{2,7})\s*(k)?/);
  if (!match) return DEFAULT_BUDGET_RUPEES;
  const amount = parseInt(match[1], 10);
  return match[2] || amount < 1000 ? amount * 1000 : amount;
};

function buildAssistantReply(query: string, navigation: SiteNavigation): AssistantReply {
  const text = query.toLowerCase().trim();
  const destination = findDestination(text, navigation.destinations);

  if (includesAny(text, CALLBACK_KEYWORDS)) {
    return {
      text: destination
        ? `Our ${destination.name} destination experts can tailor a custom itinerary for you. Tap below to request an instant callback!`
        : "I can connect you right away with our senior travel planner for a custom quote.",
      showCallbackCta: true,
      callbackDestination: destination?.name,
    };
  }

  if (destination) {
    return {
      text: `Here are our handpicked ${destination.name} tour packages:`,
      emptyText: `Our specialists can craft a custom ${destination.name} trip for you:`,
      packagesPath: packagesPath({ destination: destination.slug }),
      browseLink: { label: `View all ${destination.name} packages`, href: destinationHref(destination.slug) },
      showCallbackCta: true,
      callbackDestination: destination.name,
    };
  }

  if (includesAny(text, BUDGET_KEYWORDS)) {
    const budgetRupees = parseBudgetRupees(text);
    const budgetLabel = `₹${budgetRupees.toLocaleString("en-IN")}`;
    return {
      text: `Here are popular tour packages starting under ${budgetLabel} per person:`,
      emptyText: `We don't have a published package under ${budgetLabel} right now, but our planners can build one around your budget.`,
      packagesPath: packagesPath({ maxPrice: String(toPaise(budgetRupees)), sort: "price_asc" }),
      showCallbackCta: true,
    };
  }

  if (includesAny(text, ROMANTIC_KEYWORDS)) {
    return {
      text: "Here are our top-rated Honeymoon & Couple getaways:",
      emptyText: "Our planners can design a romantic getaway just for the two of you.",
      packagesPath: packagesPath({ travelType: "honeymoon" }),
      showCallbackCta: true,
    };
  }

  if (includesAny(text, FAMILY_KEYWORDS)) {
    return {
      text: "Great choices! These Family packages include comfortable stays and guided sightseeing:",
      emptyText: "Our planners can put together a family-friendly itinerary for you.",
      packagesPath: packagesPath({ travelType: "family" }),
      showCallbackCta: true,
    };
  }

  const theme = findTheme(text, navigation.themes);
  if (theme) {
    return {
      text: `Here are our ${theme.name} packages:`,
      emptyText: `Our planners can craft a ${theme.name} trip for you.`,
      packagesPath: packagesPath({ theme: theme.slug }),
      browseLink: { label: `View all ${theme.name} packages`, href: themeHref(theme.slug) },
      showCallbackCta: true,
    };
  }

  if (includesAny(text, ADVENTURE_KEYWORDS)) {
    return {
      text: "Here are our scenic adventure & mountain escapes:",
      emptyText: "Our planners can design an adventure trip around your interests.",
      packagesPath: packagesPath({ travelType: "adventure" }),
      showCallbackCta: true,
    };
  }

  if (includesAny(text, POPULAR_KEYWORDS)) {
    return {
      text: "Here are some of our travelers' highest-rated packages right now:",
      emptyText: "Our planners can recommend the best trip for your dates.",
      packagesPath: packagesPath({ featured: "true" }),
      browseLink: { label: "View all packages", href: "/tour-packages" },
      showCallbackCta: true,
    };
  }

  const destinationNames = featuredFirst(navigation.destinations)
    .slice(0, DESTINATION_MENTION_COUNT)
    .map((item) => item.name);

  return {
    text:
      destinationNames.length > 0
        ? `I can help you explore trips across ${destinationNames.join(", ")}. Type a destination, budget (e.g. 'Under 25000'), or tap a quick suggestion below!`
        : "Type a destination, budget (e.g. 'Under 25000'), or tap a quick suggestion below!",
    showCallbackCta: true,
  };
}

interface PackageSuggestionCardProps {
  pkg: PackageListItem;
  onNavigate: () => void;
}

function PackageSuggestionCard({ pkg, onNavigate }: PackageSuggestionCardProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200/90 p-2.5 shadow-xs flex gap-2.5 items-center">
      <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-gray-100 flex items-center justify-center">
        {pkg.coverImageUrl ? (
          <Image src={pkg.coverImageUrl} alt={pkg.title} fill sizes="64px" className="object-cover" />
        ) : (
          <MapPin className="w-5 h-5 text-gray-300" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-1 text-[10.5px] text-gray-500">
          <span className="inline-flex items-center gap-0.5 truncate">
            <MapPin className="w-3 h-3 text-[#1877F2] shrink-0" />
            {pkg.locationLabel || pkg.destination.name}
          </span>
          {pkg.reviewsCount > 0 && (
            <span className="inline-flex items-center gap-0.5 text-amber-600 font-medium shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {pkg.ratingAvg.toFixed(1)}
            </span>
          )}
        </div>
        <Link
          href={`/tour-packages/${pkg.slug}`}
          onClick={onNavigate}
          className="block text-xs font-semibold text-gray-900 hover:text-[#1877F2] truncate mt-0.5 transition-colors"
        >
          {pkg.title}
        </Link>
        <div className="flex items-center justify-between mt-1 gap-2">
          <span className="inline-flex items-center gap-1 text-[10.5px] text-gray-500">
            <Clock className="w-3 h-3" />
            {`${pkg.days}D / ${pkg.nights}N`}
          </span>
          <span className="text-xs font-semibold text-[#1877F2]">{formatInr(pkg.pricePaise)}</span>
        </div>
      </div>
    </div>
  );
}

export default function TravelAssistantWidget() {
  const pathname = usePathname();
  const { user, isLoggedIn } = useAuth();
  const navigation = useSiteNavigation();

  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const messageCounterRef = useRef(1);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen]);

  const normalizedPath = pathname.replace(/\/$/, "");
  if (HIDDEN_PATHS.has(normalizedPath)) {
    return null;
  }

  const isTourListPage = normalizedPath === "/tour-packages";
  const isPackageDetailPage = normalizedPath.startsWith("/tour-packages/");
  const firstName = isLoggedIn && user?.name ? ` ${user.name.split(" ")[0]}` : "";
  const welcomeText = `Hi${firstName}! I'm your KrikoTrip Travel Assistant. Tell me which destination, budget, or trip style you're planning!`;
  const featuredDestinationNames = featuredFirst(navigation.destinations)
    .slice(0, QUICK_PROMPT_DESTINATION_COUNT)
    .map((destination) => destination.name);
  const quickPrompts = [
    ...featuredDestinationNames.map((name) => `${name} Trips`),
    ...STATIC_QUICK_PROMPTS,
  ];
  const inputPlaceholder =
    featuredDestinationNames.length > 0
      ? `Ask about ${featuredDestinationNames.join(", ")}, budget...`
      : "Ask about a destination, budget...";

  const nextMessageId = () => messageCounterRef.current++;

  const updateMessage = (id: number, update: Partial<ChatMessage>) => {
    setMessages((prev) => prev.map((message) => (message.id === id ? { ...message, ...update } : message)));
  };

  const loadSuggestions = (messageId: number, reply: AssistantReply, path: string) => {
    apiGet<PackageListItem[]>(path)
      .then((packages) => {
        updateMessage(messageId, {
          packages,
          isLoadingPackages: false,
          text: packages.length === 0 && reply.emptyText ? reply.emptyText : reply.text,
          browseLink: packages.length > 0 ? reply.browseLink : undefined,
        });
      })
      .catch(() => {
        updateMessage(messageId, {
          isLoadingPackages: false,
          text: reply.emptyText ?? reply.text,
          browseLink: undefined,
        });
      });
  };

  const sendQuery = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const reply = buildAssistantReply(trimmed, navigation);
    const userMessage: ChatMessage = { id: nextMessageId(), sender: "user", text: trimmed };
    const assistantMessage: ChatMessage = {
      id: nextMessageId(),
      sender: "assistant",
      text: reply.text,
      isLoadingPackages: Boolean(reply.packagesPath),
      browseLink: reply.packagesPath ? undefined : reply.browseLink,
      showCallbackCta: reply.showCallbackCta,
      callbackDestination: reply.callbackDestination,
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInputValue("");

    if (reply.packagesPath) {
      loadSuggestions(assistantMessage.id, reply, reply.packagesPath);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuery(inputValue);
  };

  const handleReset = () => {
    setMessages([]);
  };

  const closeAssistant = () => setIsOpen(false);

  const launcherPositionClass = isTourListPage
    ? "bottom-[104px] lg:bottom-[120px] right-4 sm:right-6"
    : isPackageDetailPage
      ? "bottom-[96px] lg:bottom-6 right-4 sm:right-6"
      : "bottom-4 sm:bottom-6 right-4 sm:right-6";

  const conversation: ChatMessage[] = [{ id: 0, sender: "assistant", text: welcomeText }, ...messages];

  return (
    <>
      {!isOpen && (
        <div className={`fixed z-[45] flex flex-col items-center print:hidden ${launcherPositionClass}`}>
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Speak to our Experts"
            className="group flex flex-col items-center cursor-pointer focus:outline-none transition-transform duration-200 hover:-translate-y-1 active:scale-95"
          >
            <Image
              src="/assets/images/asistant.png"
              alt="KrikoTrip Travel Assistant"
              width={500}
              height={500}
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.22)] transition-transform duration-300 group-hover:scale-105"
              priority
            />
            <span className="-mt-2 relative z-10 inline-flex items-center px-3 py-1 rounded-full bg-[#00285C] group-hover:bg-[#1877F2] text-white text-[11px] sm:text-xs font-medium shadow-[0_4px_14px_rgba(0,40,92,0.3)] border border-white/30 whitespace-nowrap transition-colors">
              Speak to our Experts
            </span>
          </button>
        </div>
      )}

      {isOpen && (
        <div
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[90] w-[calc(100vw-2rem)] sm:w-[390px] h-[520px] max-h-[82vh] bg-white rounded-xl border border-gray-200 shadow-2xl flex flex-col overflow-hidden animate-in fade-in duration-150 print:hidden"
          role="dialog"
          aria-modal="false"
          aria-label="KrikoTrip Travel Assistant"
        >
          <div className="px-4 py-3 bg-[#00285C] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-white p-0.5 shrink-0 flex items-center justify-center overflow-hidden">
                <Image
                  src="/assets/images/asistant.png"
                  alt="Travel Assistant Avatar"
                  width={40}
                  height={40}
                  className="w-9 h-9 object-contain"
                />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-white truncate leading-tight">Travel Assistant</h3>
                <p className="text-[11px] text-sky-200 font-normal truncate">
                  Instant package &amp; destination help
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="Reset conversation"
                aria-label="Reset conversation"
                className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={closeAssistant}
                aria-label="Close Travel Assistant"
                className="w-8 h-8 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-[#F8FAFC]">
            {conversation.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-xs ${
                    msg.sender === "user"
                      ? "bg-[#1877F2] text-white rounded-br-sm"
                      : "bg-white text-gray-700 border border-gray-200/80 rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.isLoadingPackages && (
                  <div className="mt-2 inline-flex items-center gap-1.5 text-[11.5px] text-gray-500">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#1877F2]" />
                    <span>Finding packages...</span>
                  </div>
                )}

                {msg.packages && msg.packages.length > 0 && (
                  <div className="w-full mt-2 space-y-2">
                    {msg.packages.map((pkg) => (
                      <PackageSuggestionCard key={pkg.id} pkg={pkg} onNavigate={closeAssistant} />
                    ))}
                  </div>
                )}

                {msg.browseLink && (
                  <Link
                    href={msg.browseLink.href}
                    onClick={closeAssistant}
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#1877F2] hover:underline pt-2"
                  >
                    <span>{msg.browseLink.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                )}

                {msg.showCallbackCta && (
                  <button
                    type="button"
                    onClick={() => {
                      closeAssistant();
                      openCallbackModal(msg.callbackDestination);
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00285C] hover:bg-[#1877F2] text-white text-[11.5px] font-medium transition-colors cursor-pointer"
                  >
                    <PhoneCall className="w-3 h-3" />
                    <span>
                      Request Call Back
                      {msg.callbackDestination ? ` for ${msg.callbackDestination}` : ""}
                    </span>
                  </button>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="px-3 py-2 bg-white border-t border-gray-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {quickPrompts.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendQuery(chip)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 text-gray-700 hover:text-[#1877F2] text-[11px] font-medium border border-gray-200/70 transition-colors cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-white border-t border-gray-200 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={inputPlaceholder}
              className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-gray-200 focus:border-[#1877F2] text-xs sm:text-[13px] text-gray-800 outline-none bg-[#F8FAFC] focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-lg bg-[#1877F2] hover:bg-[#00285C] disabled:opacity-45 disabled:hover:bg-[#1877F2] text-white flex items-center justify-center transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
