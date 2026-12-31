import { Link } from 'react-router-dom';
import { HelpCircle, Mail, MapPin, Phone } from 'lucide-react';
import { Seo } from '../../components/common/Seo';
import { useDataStore } from '../../context/DataStoreContext';

export function UserSupportPage() {
  const { settings } = useDataStore();

  return (
    <>
      <Seo
        title="Help & Support | Ujjain Puja"
        description="Contact our Ujjain temple coordinators for booking help, Muhurat queries, and rescheduling."
        path="/user/support"
      />

      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#35251D]">
            Help & Support
          </h1>
          <p className="text-sm text-[#665045] mt-1">
            Need help with Muhurat timing, Gotra details, or rescheduling? Our Ujjain coordinators are here to help.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-5 space-y-2">
            <Phone className="w-5 h-5 text-[#E87516]" />
            <h2 className="font-display text-lg font-semibold text-[#35251D]">Call Coordinator</h2>
            <p className="text-sm text-[#701F27] font-semibold tabular-nums">{settings.supportPhone}</p>
            <p className="text-xs text-[#665045]">Daily 6:00 AM – 9:30 PM IST</p>
          </div>
          <div className="bg-white border border-[#E8D9C3] rounded-2xl p-5 space-y-2">
            <Mail className="w-5 h-5 text-[#E87516]" />
            <h2 className="font-display text-lg font-semibold text-[#35251D]">Email Support</h2>
            <p className="text-sm text-[#701F27] font-semibold break-all">{settings.supportEmail}</p>
            <p className="text-xs text-[#665045]">Typical response within 2 hours</p>
          </div>
        </div>

        <div className="bg-white border border-[#E8D9C3] rounded-2xl p-6 space-y-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#701F27] shrink-0 mt-0.5" />
            <div>
              <h2 className="font-display text-lg font-semibold text-[#35251D]">Ujjain Office</h2>
              <p className="text-sm text-[#665045] mt-0.5">
                Near Harsiddhi Mata Mandir Road, Mahakal Lok Corridor, Ujjain, Madhya Pradesh 456006
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E8D9C3] flex flex-wrap gap-3">
            <Link
              to="/faqs"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FFF9F0] border border-[#E8D9C3] text-xs font-semibold text-[#35251D] hover:bg-[#FBF2E4]"
            >
              <HelpCircle className="w-4 h-4 text-[#E87516]" /> Read FAQs
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center px-4 py-2 rounded-lg bg-[#701F27] text-white text-xs font-semibold hover:bg-[#54151B]"
            >
              Send an Inquiry
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
