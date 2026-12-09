"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { CalendarDays, Loader2 } from "lucide-react";
import { toast } from "sonner";

// Questions and viewing requests go to the Alora team, who handle every inquiry and
// viewing for quality assurance (client decision, Dec 8). Owner contact details are
// never shown.

interface PropertyContactCardProps {
    onRequestViewing: () => void;
    propertyId: string;
    propertyTitle?: string;
}

const defaultMessage = (title?: string) => `I am interested in ${title || "this property"}...`;

export function PropertyContactCard({ onRequestViewing, propertyId, propertyTitle }: PropertyContactCardProps) {
    const { data: session } = useSession();
    const router = useRouter();
    const pathname = usePathname();
    const token = session?.user?.accessToken;
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        message: defaultMessage(propertyTitle),
    });

    useEffect(() => {
        setFormData((prev) => ({
            ...prev,
            fullName: prev.fullName || session?.user?.name || "",
            email: prev.email || session?.user?.email || "",
        }));
    }, [session?.user?.email, session?.user?.name]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!formData.fullName.trim() || !formData.email.trim() || !formData.message.trim()) {
            toast.error("Please complete the required fields");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/inquiries`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({ propertyId, ...formData }),
            });

            const payload = await response.json().catch(() => null);
            if (!response.ok || !payload?.status) {
                throw new Error(payload?.message || "Failed to send your message");
            }

            toast.success("Message sent. Our team will get back to you soon.");
            setFormData((prev) => ({ ...prev, phone: "", message: defaultMessage(propertyTitle) }));
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Failed to send your message");
        } finally {
            setLoading(false);
        }
    };

    const handleRequestViewing = () => {
        if (!token) {
            toast.error("Please sign in to request a viewing");
            router.push(`/sign-in?callbackUrl=${encodeURIComponent(pathname || "/")}`);
            return;
        }
        onRequestViewing();
    };

    const inputClass =
        "w-full border border-gray-200 rounded-lg px-4 py-2.5 text-[14px] font-medium text-gray-800 mb-3 outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-all placeholder:font-normal";

    return (
        <div className="border border-gray-100 rounded-2xl p-4 shadow-sm bg-white lg:sticky lg:top-6">
            <h3 className="text-lg font-extrabold text-gray-900">Contact the Alora team</h3>
            <p className="text-[13px] text-gray-500 mb-4">
                Ask a question or request a viewing. Our team arranges everything with the owner for you.
            </p>

            <button
                type="button"
                onClick={handleRequestViewing}
                style={{ background: "linear-gradient(90.99deg, #8BCCE6 2.49%, #F6855C 99.73%)" }}
                className="w-full flex items-center justify-center gap-2 text-white py-3 rounded-xl text-[15px] font-bold shadow-md hover:opacity-90 transition-opacity tracking-wide mb-5"
            >
                <CalendarDays size={18} /> Request a viewing
            </button>

            <form onSubmit={handleSubmit}>
                <p className="text-[13px] font-bold text-gray-900 mb-3">Or send us a question</p>

                <label htmlFor="contact-name" className="text-[13px] font-bold text-gray-500 mb-1.5 block">Full Name*</label>
                <input
                    id="contact-name"
                    value={formData.fullName}
                    onChange={(event) => setFormData((prev) => ({ ...prev, fullName: event.target.value }))}
                    placeholder="John Doe"
                    autoComplete="name"
                    className={inputClass}
                />

                <label htmlFor="contact-email" className="text-[13px] font-bold text-gray-500 mb-1.5 block">Email*</label>
                <input
                    id="contact-email"
                    type="email"
                    value={formData.email}
                    onChange={(event) => setFormData((prev) => ({ ...prev, email: event.target.value }))}
                    placeholder="john@example.com"
                    autoComplete="email"
                    className={inputClass}
                />

                <label htmlFor="contact-phone" className="text-[13px] font-bold text-gray-500 mb-1.5 block">Phone</label>
                <input
                    id="contact-phone"
                    type="tel"
                    value={formData.phone}
                    maxLength={40}
                    onChange={(event) => setFormData((prev) => ({ ...prev, phone: event.target.value.replace(/[^\d+()\-\s]/g, "") }))}
                    placeholder="+1 242 555 0100"
                    autoComplete="tel"
                    className={inputClass}
                />

                <label htmlFor="contact-message" className="text-[13px] font-bold text-gray-500 mb-1.5 block">Message*</label>
                <textarea
                    id="contact-message"
                    value={formData.message}
                    onChange={(event) => setFormData((prev) => ({ ...prev, message: event.target.value }))}
                    placeholder="I am interested in this property..."
                    rows={3}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-[14px] font-medium text-gray-800 mb-4 outline-none resize-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400 transition-all placeholder:font-normal"
                />

                <button
                    type="submit"
                    className="w-full border border-gray-200 rounded-xl py-3 text-[15px] font-bold text-gray-800 hover:bg-gray-50 transition-colors shadow-sm"
                    disabled={loading}
                >
                    {loading ? <Loader2 className="mx-auto h-4 w-4 animate-spin" /> : "Send question"}
                </button>
            </form>
        </div>
    );
}
