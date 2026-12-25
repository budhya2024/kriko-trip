"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import type { CustomerBooking } from "@/lib/api/contracts";
import { fetchMyBookings } from "@/lib/api/enquiries";
import { usePolling } from "@/lib/use-polling";
import { useAuth } from "../AuthContext";
import BookingDetails from "./BookingDetails";
import BookingListCard from "./BookingListCard";
import DrawerNotice from "./DrawerNotice";

type BookingsState =
  | { status: "loading" }
  | { status: "failed" }
  | { status: "ready"; bookings: CustomerBooking[] };

const keepBookingsOnFailedRefresh = (current: BookingsState): BookingsState =>
  current.status === "ready" ? current : { status: "failed" };

const findBooking = (state: BookingsState, reference: string | null): CustomerBooking | null =>
  state.status === "ready" && reference !== null
    ? (state.bookings.find((booking) => booking.reference === reference) ?? null)
    : null;

export default function BookingsPanel() {
  const { isProfileDrawerOpen } = useAuth();
  const [bookingsState, setBookingsState] = useState<BookingsState>({ status: "loading" });
  const [selectedReference, setSelectedReference] = useState<string | null>(null);
  const activeRequestRef = useRef<AbortController | null>(null);
  const selectedBooking = findBooking(bookingsState, selectedReference);

  const refreshBookings = useCallback(() => {
    if (activeRequestRef.current) return;
    const controller = new AbortController();
    activeRequestRef.current = controller;
    fetchMyBookings(controller.signal)
      .then((bookings) => {
        if (!controller.signal.aborted) setBookingsState({ status: "ready", bookings });
      })
      .catch(() => {
        if (!controller.signal.aborted) setBookingsState(keepBookingsOnFailedRefresh);
      })
      .finally(() => {
        if (activeRequestRef.current === controller) activeRequestRef.current = null;
      });
  }, []);

  useEffect(() => {
    refreshBookings();
    return () => {
      activeRequestRef.current?.abort();
      activeRequestRef.current = null;
    };
  }, [refreshBookings]);

  usePolling(refreshBookings, { enabled: isProfileDrawerOpen });

  if (selectedBooking) {
    return (
      <div className="space-y-3.5 animate-in fade-in duration-200">
        <BookingDetails booking={selectedBooking} onBack={() => setSelectedReference(null)} />
      </div>
    );
  }

  return (
    <div className="space-y-3.5 animate-in fade-in duration-200">
      <div className="flex items-center justify-between px-0.5 pb-0.5">
        <span className="text-xs text-gray-800 font-bold tracking-tight">Recent &amp; Past Bookings</span>
        {bookingsState.status === "ready" && (
          <span className="text-[11px] font-medium text-gray-500">
            {bookingsState.bookings.length} {bookingsState.bookings.length === 1 ? "Trip" : "Trips"}
          </span>
        )}
      </div>

      {bookingsState.status === "loading" && (
        <div className="p-3.5 rounded-lg bg-white border border-gray-200/80 shadow-2xs flex items-center justify-center gap-2 text-xs text-gray-500">
          <Loader2 className="w-4 h-4 text-[#1877F2] animate-spin" />
          <span>Loading your bookings...</span>
        </div>
      )}

      {bookingsState.status === "failed" && (
        <DrawerNotice tone="error" message="We couldn't load your bookings. Please try again." />
      )}

      {bookingsState.status === "ready" && (
        <div className="space-y-2.5">
          {bookingsState.bookings.map((booking) => (
            <BookingListCard
              key={booking.id}
              booking={booking}
              onSelect={() => setSelectedReference(booking.reference)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
