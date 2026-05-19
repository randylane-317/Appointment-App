"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Modal, ModalContent, ModalTrigger } from "@/components/ui/modal";
import { createClient } from "@/lib/supabase/client";

export function CancelBookingButton({ bookingId }: { bookingId: string }) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleCancel = async () => {
    setLoading(true);
    const { error } = await supabase
      .from("bookings")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
      .eq("id", bookingId);

    setLoading(false);
    if (error) {
      toast.error("Failed to cancel booking");
      return;
    }

    toast.success("Booking cancelled");
    setOpen(false);
    router.refresh();
  };

  return (
    <Modal open={open} onOpenChange={setOpen}>
      <ModalTrigger asChild>
        <Button variant="outline" fullWidth className="text-red-500 border-red-200 hover:bg-red-50">
          Cancel booking
        </Button>
      </ModalTrigger>
      <ModalContent
        title="Cancel this booking?"
        description="This action cannot be undone. Please check the business's cancellation policy."
      >
        <div className="flex gap-3 mt-4">
          <Button variant="outline" onClick={() => setOpen(false)} fullWidth>
            Keep booking
          </Button>
          <Button variant="danger" loading={loading} onClick={handleCancel} fullWidth>
            Yes, cancel
          </Button>
        </div>
      </ModalContent>
    </Modal>
  );
}
