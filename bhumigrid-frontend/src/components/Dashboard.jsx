import React, { useState } from "react";
import { ScrollText, ScanLine, Bot, CircleHelp, ArrowRight, X, CheckCircle2, ExternalLink } from "lucide-react";
import VoiceButton from "./VoiceButton";
import Hero from "./Hero";
import ActionCard from "./ActionCard";

// Farmer Welfare Schemes Data
const SCHEMES_DATA = [
  {
    id: "namo-shetkari",
    title: "Namo Shetkari Mahasanman Nidhi",
    badge: "₹6,000 / year",
    shortDesc: "Eligible farmer families receive ₹6,000/year directly to their bank account.",
    details: {
      overview: "महाराष्ट्र शासनाची ही योजना पीएम-किसान सन्मान निधीच्या धर्तीवर सुरू करण्यात आली आहे.",
      benefits: ["प्रतिवर्ष ₹६,००० रुपयांची थेट आर्थिक मदत (३ समान हप्त्यांत).", "डीबीटी (DBT) द्वारे थेट बँक खात्यात जमा."],
      eligibility: ["शेतकरी महाराष्ट्र राज्याचा रहिवासी असावा.", "शेतकऱ्याचे नाव PM-Kisan पोर्टलवर नोंदणीकृत असावे."],
      documents: ["आधार कार्ड", "७/१२ आणि ८अ उतारा", "बँक पासबुक (आधार सीडेड)"],
      applyUrl: "https://nsmnysy.mahabhumi.gov.in"
    }
  },
  {
    id: "pm-kisan",
    title: "PM-Kisan Samman Nidhi",
    badge: "₹6,000 / year",
    shortDesc: "Central Govt. DBT of ₹6,000/year to eligible farmers, in three installments.",
    details: {
      overview: "केंद्र सरकारची ही योजना सर्व अल्प व अत्यल्प भूधारक शेतकऱ्यांना आर्थिक सहाय्य पुरवते.",
      benefits: ["वर्षभरात ₹६,००० रुपयांची थेट आर्थिक मदत.", "वार्षिक ३ हप्त्यांमध्ये ₹२,००० जमा."],
      eligibility: ["स्वतःच्या नावावर शेतजमीन असलेले सर्व शेतकरी कुटुंब."],
      documents: ["आधार कार्ड", "जमिनीची कागदपत्रे (७/१२)", "बँक खाते"],
      applyUrl: "https://pmkisan.gov.in"
    }
  },
  {
    id: "crop-insurance",
    title: "₹1 Crop Insurance Scheme",
    badge: "Just ₹1",
    shortDesc: "Insure your crop for just ₹1 — protection against loss from natural disasters.",
    details: {
      overview: "महाराष्ट्रातील शेतकऱ्यांना केवळ ₹१ भरून पिकांचा विमा उतरवता येतो.",
      benefits: ["अतिवृष्टी, दुष्काळ किंवा कीडरोग यांमुळे होणाऱ्या नुकसानापासून १००% सुरक्षा."],
      eligibility: ["महाराष्ट्रातील सर्व अल्पभूधारक व नियमित शेतकरी."],
      documents: ["७/१२ उतारा", "पिक पेरा दाखला (Crop Sowing Certificate)", "आधार कार्ड"],
      applyUrl: "https://pmfby.gov.in"
    }
  },
  {
    id: "solar-pump",
    title: "Solar Farm Pump Scheme",
    badge: "Subsidy Scheme",
    shortDesc: "Government subsidy for solar-powered agricultural pumps.",
    details: {
      overview: "मागेल त्याला सौर कृषी पंप योजनेअंतर्गत ९०% पर्यंत शासकीय अनुदान दिले जाते.",
      benefits: ["दिवसा सिंचनासाठी मोफत व अखंडीत वीज.", "३, ५ व ७.५ HP च्या सौर पंपांवर ९०% अनुदान."],
      eligibility: ["अद्याप वीज जोडणी न मिळालेले शेतकरी.", "शाश्वत पाण्याचा स्त्रोत (विहीर/बोअरवेल) उपलब्ध असावा."],
      documents: ["७/१२ व ८अ उतारा", "जातीचा दाखला (लागू असल्यास)", "विहीर/बोअरवेल स्व-घोषणापत्र"],
      applyUrl: "https://www.mahadiscom.in/solar"
    }
  }
];

export default function Dashboard({
  t,
  isListening,
  onMicClick,
  onOpenQuery,
  onOpenOcr,
  onOpenChat,
  onOpenHelp,
}) {
  const [selectedScheme, setSelectedScheme] = useState(null);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <VoiceButton t={t} isListening={isListening} onClick={onMicClick} />

      <div className="mt-6">
        <Hero t={t} />
      </div>

      {/* Main Service Cards */}
      <section
        className="mt-8 grid grid-cols-1 gap-5 sm:mt-10 sm:grid-cols-2"
        aria-label="सेवा / Services"
      >
        <ActionCard
          icon={ScrollText}
          color="field"
          title={t.card7_12Title}
          subLabel={t.card7_12Sub}
          description={t.card7_12Desc}
          onClick={onOpenQuery}
        />
        <ActionCard
          icon={ScanLine}
          color="saffron"
          title={t.cardOcrTitle}
          subLabel={t.cardOcrSub}
          description={t.cardOcrDesc}
          onClick={onOpenOcr}
        />
        <ActionCard
          icon={Bot}
          color="sky2"
          title={t.cardAiTitle}
          subLabel={t.cardAiSub}
          description={t.cardAiDesc}
          onClick={onOpenChat}
        />
        <ActionCard
          icon={CircleHelp}
          color="plum"
          title={t.cardHelpTitle}
          subLabel={t.cardHelpSub}
          description={t.cardHelpDesc}
          onClick={onOpenHelp}
        />
      </section>

      {/* Farmer Welfare Schemes Section */}
      <section className="mt-12">
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800">
            Farmer Welfare Schemes
          </h2>
          <p className="text-slate-600 text-sm mt-1">
            Key farmer schemes from the Maharashtra and Central Governments
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SCHEMES_DATA.map((scheme) => (
            <div
              key={scheme.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div>
                <div className="flex justify-between items-start mb-3">
                  <span className="text-2xl">🌱</span>
                  <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold px-2.5 py-1 rounded-full">
                    {scheme.badge}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-base mb-2">
                  {scheme.title}
                </h3>
                <p className="text-slate-600 text-xs leading-relaxed">
                  {scheme.shortDesc}
                </p>
              </div>

              {/* Learn More Clickable Trigger */}
              <button
                type="button"
                onClick={() => setSelectedScheme(scheme)}
                className="mt-4 flex items-center gap-1.5 text-xs font-bold text-emerald-600 hover:text-emerald-700 transition-colors w-fit"
              >
                Learn More <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Learn More Details Modal Popup */}
      {selectedScheme && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setSelectedScheme(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full mb-2">
              {selectedScheme.badge}
            </span>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">
              {selectedScheme.title}
            </h3>
            <p className="text-slate-600 text-sm mb-4 leading-relaxed">
              {selectedScheme.details.overview}
            </p>

            {/* Benefits */}
            <div className="mb-4">
              <h4 className="font-bold text-slate-800 text-xs sm:text-sm mb-2">
                लाभ / फायदे (Benefits):
              </h4>
              <ul className="space-y-1.5">
                {selectedScheme.details.benefits.map((benefit, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Required Documents */}
            <div className="mb-6">
              <h4 className="font-bold text-slate-800 text-xs sm:text-sm mb-2">
                आवश्यक कागदपत्रे (Required Documents):
              </h4>
              <div className="flex flex-wrap gap-2">
                {selectedScheme.details.documents.map((doc, i) => (
                  <span
                    key={i}
                    className="bg-slate-100 text-slate-700 text-xs px-2.5 py-1 rounded-md font-medium"
                  >
                    📄 {doc}
                  </span>
                ))}
              </div>
            </div>

            {/* Modal Action Buttons */}
            <div className="flex gap-3">
              <a
                href={selectedScheme.details.applyUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-xl text-center text-sm flex items-center justify-center gap-2 transition-colors"
              >
                अर्ज करा (Apply Now) <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => setSelectedScheme(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 px-4 rounded-xl text-sm transition-colors"
              >
                बंद करा
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}