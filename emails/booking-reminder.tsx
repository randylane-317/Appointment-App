import * as React from "react";

interface BookingReminderEmailProps {
  clientName: string;
  businessName: string;
  serviceName: string;
  staffName: string;
  dateTime: string;
  businessPhone?: string;
  bookingUrl: string;
}

export function BookingReminderEmail({
  clientName,
  businessName,
  serviceName,
  staffName,
  dateTime,
  businessPhone,
  bookingUrl,
}: BookingReminderEmailProps) {
  return (
    <div style={{ fontFamily: "system-ui, sans-serif", maxWidth: "560px", margin: "0 auto", padding: "32px 24px", backgroundColor: "#ffffff" }}>
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <div style={{ display: "inline-block", backgroundColor: "#db2777", borderRadius: "12px", padding: "8px 16px" }}>
          <span style={{ color: "#ffffff", fontWeight: "bold", fontSize: "20px" }}>Appointly</span>
        </div>
      </div>

      <div style={{ backgroundColor: "#fdf2f8", borderRadius: "12px", padding: "16px", textAlign: "center", marginBottom: "24px" }}>
        <span style={{ fontSize: "32px" }}>⏰</span>
        <h1 style={{ color: "#9d174d", fontSize: "22px", fontWeight: "bold", margin: "8px 0 4px" }}>Reminder: Tomorrow!</h1>
        <p style={{ color: "#db2777", margin: 0, fontSize: "14px" }}>Your appointment is coming up</p>
      </div>

      <p style={{ color: "#374151", fontSize: "15px", marginBottom: "24px" }}>
        Hi {clientName}, just a reminder about your appointment tomorrow at <strong>{businessName}</strong>:
      </p>

      <div style={{ backgroundColor: "#f9fafb", borderRadius: "12px", padding: "20px", marginBottom: "24px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <tbody>
            {[
              ["Service", serviceName],
              ["Date & Time", dateTime],
              ["Staff", staffName],
              ...(businessPhone ? [["Phone", businessPhone]] : []),
            ].map(([label, value]) => (
              <tr key={label}>
                <td style={{ padding: "6px 0", color: "#6b7280", fontSize: "14px", width: "40%" }}>{label}</td>
                <td style={{ padding: "6px 0", color: "#111827", fontSize: "14px", fontWeight: "500" }}>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ textAlign: "center" }}>
        <a href={bookingUrl} style={{ display: "inline-block", backgroundColor: "#db2777", color: "#ffffff", padding: "12px 32px", borderRadius: "12px", textDecoration: "none", fontWeight: "600", fontSize: "15px" }}>
          View booking
        </a>
      </div>

      <hr style={{ border: "none", borderTop: "1px solid #f3f4f6", margin: "24px 0" }} />
      <p style={{ color: "#9ca3af", fontSize: "12px", textAlign: "center" }}>© {new Date().getFullYear()} Appointly</p>
    </div>
  );
}
