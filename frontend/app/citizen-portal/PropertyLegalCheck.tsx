"use client";

import React, { useState } from "react";
import {
  Building2,
  Search,
  Scale,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Download,
  Upload,
  ShieldCheck,
  ExternalLink,
  FileCheck,
  Copy,
  ClipboardList,
} from "lucide-react";
import { toast } from "sonner";
import { api, getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  MAHARASHTRA_DISTRICTS,
  getTalukasForDistrict,
  getVillagesForTaluka,
} from "./maharashtraLocations";

const PROPERTY_CATEGORIES = [
  { id: "agricultural_land", label: "शेती जमीन (Agricultural Land)", icon: "🌾", desc: "७/१२ उतारा, फेरफार व दिवाणी दावे" },
  { id: "residential_plot", label: "निवासी प्लॉट (Residential Plot)", icon: "📐", desc: "लेआउट मंजूरी व ७/१२ तपासणी" },
  { id: "na_plot", label: "अकृषक प्लॉट (NA Plot)", icon: "🏗️", desc: "कलेक्टर NA आदेश व बिनशेती दाखला" },
  { id: "flat_apartment", label: "फ्लॅट / सदनिका (Flat / Apartment)", icon: "🏢", desc: "सूची २ (Index II) व खरेदीखत" },
  { id: "commercial_property", label: "व्यावसायिक जागा (Commercial)", icon: "🏪", desc: "प्रॉपर्टी कार्ड व कमर्शियल टायटल" },
  { id: "industrial_property", label: "औद्योगिक भूखंड (Industrial)", icon: "🏭", desc: "MIDC अलॉटमेंट व इंडस्ट्री क्लिअरन्स" },
];

const OFFICIAL_GOV_PORTALS = [
  {
    name: "महाभूमी ७/१२ व ८-अ (MahaBhumi)",
    desc: "जमीन / प्लॉटचा ताजा ७/१२, ८-अ व प्रॉपर्टी कार्ड तपासा",
    url: "https://bhulekh.mahabhumi.gov.in/",
    badge: "७/१२ उतारा",
  },
  {
    name: "डिजिटल स्वाक्षरीत ७/१२ (Digital Satbara)",
    desc: "QR कोडसह अधिकृत डिजिटल ७/१२ व फेरफार डाउनलोड करा",
    url: "https://digitalsatbara.mahabhumi.gov.in/",
    badge: "डिजिटल ७/१२",
  },
  {
    name: "IGR महाराष्ट्र ई-सर्च (Index II)",
    desc: "खरेदीखत, सूची २ (Index II) व जुन्या व्यवहारांची साखळी तपासा",
    url: "https://freesearchigrservice.maharashtra.gov.in/",
    badge: "सूची २ / IGR",
  },
  {
    name: "eCourts India खटला शोध",
    desc: "जिल्हा व तालुका न्यायालयात मालकाविरुद्ध दिवाणी दावा तपासा",
    url: "https://services.ecourts.gov.in/ecourtindia_v6/",
    badge: "कोर्ट केस",
  },
  {
    name: "CERSAI बँक बोजा शोध",
    desc: "मालमत्तेवर कोणत्याही बँकेचे किंवा NBFC चे कर्ज / गहाण तपासा",
    url: "https://www.cersai.org.in/CERSAI/home.prg",
    badge: "बँक बोजा",
  },
  {
    name: "MahaRERA प्रकल्प तपासणी",
    desc: "फ्लॅट / गृहप्रकल्पाची RERA नोंदणी व तक्रारी तपासा",
    url: "https://maharera.maharashtra.gov.in/",
    badge: "RERA",
  },
];

export default function PropertyLegalCheck({ lang = "mr" }: { lang?: string }) {
  // Form State
  const [propertyCategory, setPropertyCategory] = useState("agricultural_land");
  const [district, setDistrict] = useState("Pune");
  const [taluka, setTaluka] = useState("");
  const [customTaluka, setCustomTaluka] = useState("");
  const [villageCity, setVillageCity] = useState("");
  const [customVillage, setCustomVillage] = useState("");
  const [surveyNumber, setSurveyNumber] = useState("");
  const [gatNumber, setGatNumber] = useState("");
  const [ctsNumber, setCtsNumber] = useState("");
  const [propertyAddress, setPropertyAddress] = useState("");
  const [currentOwnerName, setCurrentOwnerName] = useState("");
  const [previousOwners, setPreviousOwners] = useState("");

  const availableTalukas = getTalukasForDistrict(district);
  const resolvedTaluka = taluka === "__OTHER__" ? customTaluka.trim() : taluka;
  const availableVillages = getVillagesForTaluka(district, taluka === "__OTHER__" ? "" : taluka);
  const resolvedVillage = villageCity === "__OTHER__" ? customVillage.trim() : villageCity;

  // Execution State
  const [isSearching, setIsSearching] = useState(false);
  const [isOpeningReport, setIsOpeningReport] = useState(false);
  const [searchResult, setSearchResult] = useState<any>(null);
  const [activeCheckId, setActiveCheckId] = useState<string | null>(null);

  // Document Upload State
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedDocs, setUploadedDocs] = useState<any[]>([]);

  // Advocate Verification State
  const [isRequestingLawyer, setIsRequestingLawyer] = useState(false);
  const [lawyerNotes, setLawyerNotes] = useState("");
  const [advocateOrderSuccess, setAdvocateOrderSuccess] = useState(false);

  // Clean Court Cases Filter & Pagination
  const [caseFilter, setCaseFilter] = useState<"all" | "pending" | "civil" | "disposed">("all");
  const [showAllCases, setShowAllCases] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentOwnerName.trim()) {
      toast.error("कृपया सध्याच्या मालकाचे / विक्रेत्याचे नाव भरा.");
      return;
    }
    if (!surveyNumber.trim() && !gatNumber.trim() && !ctsNumber.trim()) {
      toast.error("कृपया सर्व्हे क्र., गट क्र. किंवा सीटीएस (CTS) क्रमांकापैकी एक भरा.");
      return;
    }

    setIsSearching(true);
    setSearchResult(null);
    setUploadedDocs([]);
    setAdvocateOrderSuccess(false);
    setCaseFilter("all");
    setShowAllCases(false);

    try {
      const payload = {
        property_category: propertyCategory,
        state: "Maharashtra",
        district,
        taluka: resolvedTaluka,
        village_city: resolvedVillage,
        survey_number: surveyNumber,
        gat_number: gatNumber,
        cts_number: ctsNumber,
        property_address: propertyAddress,
        current_owner_name: currentOwnerName,
        previous_owner_names: previousOwners
          ? previousOwners.split(",").map((s) => s.trim()).filter(Boolean)
          : [],
        search_type: "detailed",
      };

      const res = await api.post("/property-check/search", payload);
      setSearchResult(res.data);
      setActiveCheckId(res.data.check_id);
      toast.success("कायदेशीर तपासणी अहवाल तयार झाला आहे!");
    } catch (err: any) {
      toast.error(getErrorMessage(err, "तपासणी दरम्यान त्रुटी आली. कृपया पुन्हा प्रयत्न करा."));
    } finally {
      setIsSearching(false);
    }
  };

  // Authenticated Report Viewer / Printable PDF Download (fixes 401 on direct <a href>)
  const handleDownloadReport = async () => {
    if (!activeCheckId) return;
    setIsOpeningReport(true);
    try {
      const res = await api.get(`/property-check/${activeCheckId}/report`, {
        responseType: "text",
      });
      const htmlContent = typeof res.data === "string" ? res.data : String(res.data || "");
      const printWin = window.open("", "_blank");
      if (printWin) {
        printWin.document.open();
        printWin.document.write(htmlContent);
        printWin.document.close();
        toast.success("अहवाल नवीन टॅबमध्ये उघडला आहे — Print / Save as PDF निवडा.");
      } else {
        // Popup blocked fallback: download HTML file directly
        const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = `Fastcase_Property_Report_${activeCheckId.slice(0, 8)}.html`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(blobUrl);
        toast.success("अहवाल फाईल डाउनलोड झाली आहे!");
      }
    } catch (err: any) {
      toast.error(getErrorMessage(err, "अहवाल डाउनलोड करताना त्रुटी आली."));
    } finally {
      setIsOpeningReport(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0] || !activeCheckId) return;
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("file", file);
    formData.append("document_type", "sale_deed");

    setIsUploading(true);
    try {
      const res = await api.post(`/property-check/${activeCheckId}/upload-document`, formData);
      toast.success("कागदपत्र यशस्वीरीत्या अपलोड व OCR तपासले गेले!");
      setUploadedDocs((prev) => [...prev, { filename: file.name, metadata: res.data.extracted_metadata }]);
      // Refresh check details
      const refreshed = await api.get(`/property-check/${activeCheckId}`);
      if (refreshed.data.result) {
        setSearchResult((prev: any) => ({
          ...prev,
          ...refreshed.data.result,
        }));
      }
    } catch (err: any) {
      toast.error(getErrorMessage(err, "कागदपत्र अपलोड अयशस्वी. (फक्त PDF, PNG, JPG परवानगी आहे)"));
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleRequestLawyer = async () => {
    if (!activeCheckId) return;
    setIsRequestingLawyer(true);
    try {
      await api.post(`/property-check/${activeCheckId}/request-advocate-opinion`, {
        client_notes: lawyerNotes,
        preferred_language: lang,
      });
      setAdvocateOrderSuccess(true);
      toast.success("वकिलांच्या टायटल पडताळणीसाठी विनंती पाठवली आहे!");
    } catch (err: any) {
      toast.error(getErrorMessage(err, "विनंती नोंदवताना त्रुटी आली."));
    } finally {
      setIsRequestingLawyer(false);
    }
  };

  const propertySummaryString = [
    district,
    resolvedTaluka,
    resolvedVillage,
    surveyNumber ? `Survey: ${surveyNumber}` : "",
    gatNumber ? `Gat: ${gatNumber}` : "",
    ctsNumber ? `CTS: ${ctsNumber}` : "",
    currentOwnerName ? `Owner: ${currentOwnerName}` : "",
  ]
    .filter(Boolean)
    .join(" | ");

  const hasLiveSourceUnavailable =
    searchResult?.source_status &&
    Object.values(searchResult.source_status).some((s: any) => s === "unavailable" || s === "offline");

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* ── Title Banner ── */}
      <div className="bg-gradient-to-br from-[#021F1B] via-[#03362E] to-[#02201D] text-white rounded-2xl p-5 sm:p-7 shadow-lg relative overflow-hidden border border-white/10">
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-[11px] font-black">
            <Building2 className="w-3.5 h-3.5 text-[#059669]" />
            <span>महाराष्ट्र जमीन, प्लॉट व फ्लॅट टायटल तपासणी</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#6EE7B7]">
            मालमत्ता कायदेशीर तपासणी & कोर्ट केस सर्च
          </h2>
          <p className="text-white/80 text-xs sm:text-sm max-w-2xl leading-relaxed">
            जमीन, प्लॉट किंवा फ्लॅट खरेदीपूर्वी ७/१२ उतारा, IGR सूची २, दिवाणी दावे (eCourts), बँक बोजा व कागदपत्र OCR पडताळणी एकाच ठिकाणी करा.
          </p>
        </div>
      </div>

      {/* ── Main Search Form ── */}
      <form onSubmit={handleSearch} className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-sm space-y-5">
        {/* 1. Category Selector */}
        <div>
          <label className="block text-xs font-black uppercase text-gray-700 tracking-wider mb-2">
            १. मालमत्तेचा प्रकार निवडा (Select Property Category)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PROPERTY_CATEGORIES.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => setPropertyCategory(cat.id)}
                className={cn(
                  "p-2.5 sm:p-3 rounded-xl border text-left transition-all flex flex-col gap-0.5 cursor-pointer touch-manipulation",
                  propertyCategory === cat.id
                    ? "border-[#059669] bg-[#ECFDF5] text-[#013B36] shadow-xs ring-2 ring-[#059669]/20"
                    : "border-gray-200 bg-white hover:bg-gray-50 text-gray-800"
                )}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-base sm:text-lg">{cat.icon}</span>
                  <span className="text-[11px] sm:text-xs font-black leading-tight">{cat.label.split("(")[0]}</span>
                </div>
                <span className="text-[10px] text-gray-500 leading-snug">{cat.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 2. Location & Identifiers */}
        <div>
          <label className="block text-xs font-black uppercase text-gray-700 tracking-wider mb-2">
            २. मालमत्ता पत्ता व क्रमांक (Location & Identifiers)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <span className="text-[11px] font-bold text-gray-600 mb-1 block">जिल्हा (District) *</span>
              <select
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setTaluka("");
                  setCustomTaluka("");
                  setVillageCity("");
                  setCustomVillage("");
                }}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-base sm:text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#013B36]"
              >
                {MAHARASHTRA_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="text-[11px] font-bold text-gray-600 mb-1 block">तालुका (Taluka)</span>
              <select
                value={taluka}
                onChange={(e) => {
                  setTaluka(e.target.value);
                  setCustomTaluka("");
                  setVillageCity("");
                  setCustomVillage("");
                }}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-base sm:text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#013B36]"
              >
                <option value="">तालुका निवडा (Select Taluka)</option>
                {availableTalukas.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
                <option value="__OTHER__">इतर तालुका लिहा (Other)...</option>
              </select>
              {taluka === "__OTHER__" && (
                <input
                  type="text"
                  value={customTaluka}
                  onChange={(e) => setCustomTaluka(e.target.value)}
                  placeholder="तालुक्याचे नाव लिहा..."
                  className="mt-2 w-full px-3 py-2 bg-white border border-[#059669]/50 rounded-xl text-base sm:text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                />
              )}
            </div>
            <div>
              <span className="text-[11px] font-bold text-gray-600 mb-1 block">गाव / शहर (Village / City)</span>
              <select
                value={villageCity}
                onChange={(e) => {
                  setVillageCity(e.target.value);
                  setCustomVillage("");
                }}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-base sm:text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#013B36]"
              >
                <option value="">
                  {taluka && taluka !== "__OTHER__"
                    ? `${taluka} मधील गाव निवडा (Select Village)`
                    : `${district} मधील गाव / शहर निवडा`}
                </option>
                {availableVillages.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
                <option value="__OTHER__">इतर गाव / शहर स्वतः लिहा (Other)...</option>
              </select>
              {villageCity === "__OTHER__" && (
                <input
                  type="text"
                  value={customVillage}
                  onChange={(e) => setCustomVillage(e.target.value)}
                  placeholder="गावाचे किंवा शहराचे नाव लिहा..."
                  className="mt-2 w-full px-3 py-2 bg-white border border-[#059669]/50 rounded-xl text-base sm:text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
                />
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
            <div>
              <span className="text-[11px] font-bold text-gray-600 mb-1 block">सर्व्हे क्रमांक (Survey No.)</span>
              <input
                type="text"
                value={surveyNumber}
                onChange={(e) => setSurveyNumber(e.target.value)}
                placeholder="उदा. 45/1A"
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-base sm:text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#013B36]"
              />
            </div>
            <div>
              <span className="text-[11px] font-bold text-gray-600 mb-1 block">गट क्रमांक (Gat No.)</span>
              <input
                type="text"
                value={gatNumber}
                onChange={(e) => setGatNumber(e.target.value)}
                placeholder="उदा. 102"
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-base sm:text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#013B36]"
              />
            </div>
            <div>
              <span className="text-[11px] font-bold text-gray-600 mb-1 block">CTS क्र. / प्रॉपर्टी आयडी (CTS No.)</span>
              <input
                type="text"
                value={ctsNumber}
                onChange={(e) => setCtsNumber(e.target.value)}
                placeholder="उदा. 1204"
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-base sm:text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#013B36]"
              />
            </div>
          </div>
        </div>

        {/* 3. Parties */}
        <div>
          <label className="block text-xs font-black uppercase text-gray-700 tracking-wider mb-2">
            ३. मालक व विक्रेत्यांची नावे (Parties for Litigation & Title Search)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="text-[11px] font-bold text-gray-600 mb-1 block">सध्याच्या मालकाचे / विक्रेत्याचे नाव *</span>
              <input
                type="text"
                value={currentOwnerName}
                onChange={(e) => setCurrentOwnerName(e.target.value)}
                placeholder="उदा. रमेश किसनराव पाटील"
                required
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-base sm:text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#013B36]"
              />
            </div>
            <div>
              <span className="text-[11px] font-bold text-gray-600 mb-1 block">मागील मालकांची नावे (स्वल्पविरामाने वेगळी करा)</span>
              <input
                type="text"
                value={previousOwners}
                onChange={(e) => setPreviousOwners(e.target.value)}
                placeholder="उदा. बाळकृष्ण कदम, आनंद जोशी"
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-base sm:text-xs font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#059669]/20 focus:border-[#013B36]"
              />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-1 flex justify-end">
          <button
            type="submit"
            disabled={isSearching}
            className="w-full sm:w-auto px-7 py-3 bg-[#013B36] hover:bg-[#024E47] text-white font-black text-xs sm:text-sm rounded-xl shadow-md shadow-[#013B36]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 touch-manipulation"
          >
            {isSearching ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>तपासणी सुरू आहे...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4 text-[#6EE7B7]" />
                <span>कायदेशीर तपासणी अहवाल मिळवा</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* ── Search Results Presentation (Clean & Simple) ── */}
      {searchResult && (() => {
        const allCases: any[] = searchResult.court_cases || [];
        const isPendingCase = (c: any) => String(c.status || "").toUpperCase().includes("PEND");
        const isDisposedCase = (c: any) => String(c.status || "").toUpperCase().includes("DISPOS");
        const isCivilCase = (c: any) =>
          Boolean(c.is_civil_property_type) ||
          ["cs", "rcs", "scs", "ea", "arb", "cmappl", "civil", "execution", "arbitration"].some((k) =>
            String(c.case_type || "").toLowerCase().includes(k)
          );

        const pendingCount = allCases.filter(isPendingCase).length;
        const disposedCount = allCases.filter(isDisposedCase).length;
        const civilCount = allCases.filter(isCivilCase).length;

        const filteredCases = allCases.filter((c) => {
          if (caseFilter === "pending") return isPendingCase(c);
          if (caseFilter === "disposed") return isDisposedCase(c);
          if (caseFilter === "civil") return isCivilCase(c);
          return true;
        });

        const visibleCases = showAllCases ? filteredCases : filteredCases.slice(0, 5);

        const formatCaseLabel = (c: any) => {
          const raw = String(c.case_type || "Court Case").trim();
          const map: Record<string, string> = {
            CS: "Civil Suit (दिवाणी दावा)",
            RCS: "Regular Civil Suit (दिवाणी दावा)",
            SCS: "Special Civil Suit (विशेष दिवाणी दावा)",
            EA: "Execution Case (अंमलबजावणी)",
            Arb: "Arbitration Case (लवाद)",
            CMAppl: "Civil Misc. Application",
            CC: "Criminal / Cheque Case (फौजदारी)",
            CRL_MA: "Criminal Application",
            CR_REV: "Criminal Revision",
          };
          return map[raw] || raw;
        };

        return (
        <div className="space-y-4 animate-fadeIn">
          {/* 1. Clean At-a-Glance Summary Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#ECFDF5] text-[#065F46] border border-[#A7F3D0]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                  <span>
                    {searchResult.risk_category === "records_found"
                      ? "प्राथमिक तपासणी पूर्ण"
                      : "पुढील पडताळणी आवश्यक"}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-gray-800 leading-snug">
                  {currentOwnerName} &bull; {district}
                  {surveyNumber ? ` • सर्व्हे ${surveyNumber}` : gatNumber ? ` • गट ${gatNumber}` : ctsNumber ? ` • CTS ${ctsNumber}` : ""}
                </p>
              </div>

              <button
                type="button"
                disabled={isOpeningReport}
                onClick={handleDownloadReport}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#013B36] hover:bg-[#024E47] text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-60 touch-manipulation shrink-0"
              >
                <Download className="w-3.5 h-3.5 text-[#6EE7B7]" />
                <span>{isOpeningReport ? "अहवाल उघडत आहे..." : "PDF अहवाल डाउनलोड करा"}</span>
              </button>
            </div>

            {/* 3 Clean Summary Counters */}
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className={cn(
                "p-3 rounded-xl border text-center",
                pendingCount > 0 ? "bg-amber-50/70 border-amber-200" : "bg-emerald-50/60 border-emerald-200"
              )}>
                <div className={cn("text-xl sm:text-2xl font-black leading-none", pendingCount > 0 ? "text-amber-700" : "text-emerald-700")}>
                  {pendingCount}
                </div>
                <div className="text-[11px] font-bold text-gray-600 mt-1">चालू खटले (Pending)</div>
              </div>
              <div className="p-3 rounded-xl border border-gray-200 bg-gray-50/70 text-center">
                <div className="text-xl sm:text-2xl font-black text-gray-800 leading-none">{disposedCount}</div>
                <div className="text-[11px] font-bold text-gray-600 mt-1">निकाली (Disposed)</div>
              </div>
              <div className="p-3 rounded-xl border border-gray-200 bg-gray-50/70 text-center">
                <div className="text-xl sm:text-2xl font-black text-[#013B36] leading-none">
                  {searchResult.risk_score}<span className="text-xs font-bold text-gray-400">/100</span>
                </div>
                <div className="text-[11px] font-bold text-gray-600 mt-1">जोखीम (Risk)</div>
              </div>
            </div>
          </div>

          {/* Discrepancies Alert Box (Only shown if actual issues exist) */}
          {searchResult.discrepancies?.length > 0 && (
            <div className="bg-white rounded-2xl border border-red-200 p-4 sm:p-5 shadow-sm space-y-2.5">
              <h3 className="text-xs font-black uppercase text-red-800 tracking-wider flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                महत्त्वाच्या तफावती (Alerts)
              </h3>
              <div className="space-y-2">
                {searchResult.discrepancies.map((d: any, idx: number) => (
                  <div key={idx} className="p-3 bg-red-50/60 border-l-4 border-red-500 rounded-r-lg">
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-xs font-bold text-gray-900">{d.title}</strong>
                      <span className="text-[10px] font-black px-1.5 py-0.5 bg-red-100 text-red-700 rounded shrink-0">
                        {d.severity}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 mt-0.5">{d.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Clean, Scannable Court Cases Card */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-xs sm:text-sm font-black text-gray-900 flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#059669]" />
                  <span>न्यायालयीन खटले (eCourts India)</span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700">
                    {allCases.length}
                  </span>
                </h3>
                {allCases.length > 0 && (
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    नावाशी जुळणारे महाराष्ट्रातील खटले खालीलप्रमाणे आहेत. अचूक व्यक्ती व सर्व्हे क्र. पडताळून पहा.
                  </p>
                )}
              </div>
            </div>

            {/* Filter Pills */}
            {allCases.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "all", label: `सर्व (${allCases.length})` },
                  { id: "pending", label: `चालू / Pending (${pendingCount})` },
                  { id: "civil", label: `दिवाणी / मालमत्ता (${civilCount})` },
                  { id: "disposed", label: `निकाली / Disposed (${disposedCount})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setCaseFilter(tab.id as any);
                      setShowAllCases(false);
                    }}
                    className={cn(
                      "px-3 py-1.5 rounded-full text-[11px] font-bold border transition cursor-pointer touch-manipulation",
                      caseFilter === tab.id
                        ? "bg-[#013B36] text-white border-[#013B36]"
                        : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            )}

            {visibleCases.length > 0 ? (
              <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                {visibleCases.map((cc: any, idx: number) => {
                  const pending = isPendingCase(cc);
                  return (
                    <div key={cc.cnr_number || idx} className="p-3.5 bg-white hover:bg-gray-50/70 transition space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                          <span className="text-xs font-extrabold text-gray-900">
                            {formatCaseLabel(cc)}
                          </span>
                          {cc.case_number && (
                            <span className="text-[11px] font-semibold text-gray-500">
                              &bull; क्र. {cc.case_number}
                            </span>
                          )}
                        </div>
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-black uppercase shrink-0",
                            pending
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          )}
                        >
                          {pending ? "चालू (Pending)" : "निकाली (Disposed)"}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
                        <span className="truncate">{cc.court_name}</span>
                        {cc.cnr_number && (
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(cc.cnr_number);
                              toast.success(`CNR ${cc.cnr_number} कॉपी केला!`);
                            }}
                            className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 px-2 py-0.5 rounded cursor-pointer shrink-0"
                            title="Copy CNR Number"
                          >
                            <span>CNR: {cc.cnr_number}</span>
                            <Copy className="w-2.5 h-2.5" />
                          </button>
                        )}
                      </div>

                      <div className="text-[11px] text-gray-700 leading-relaxed line-clamp-2">
                        <span className="font-bold text-gray-900">{cc.petitioner || "—"}</span>
                        <span className="text-gray-400 mx-1.5 font-bold">vs</span>
                        <span>{cc.respondent || "—"}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                <span>
                  {allCases.length > 0
                    ? "या फिल्टरमध्ये कोणतेही खटले नाहीत."
                    : searchResult.source_status?.ecourts === "unavailable"
                    ? "थेट eCourts API जोडलेला नाही — खालील अधिकृत eCourts पोर्टल लिंक वापरा."
                    : "तपासलेल्या नोंदीत या नावाविरुद्ध कोणताही खटला आढळला नाही."}
                </span>
              </div>
            )}

            {/* Show More / Less Toggle */}
            {filteredCases.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllCases(!showAllCases)}
                className="w-full py-2 text-xs font-bold text-[#013B36] bg-[#ECFDF5]/70 hover:bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl transition cursor-pointer touch-manipulation"
              >
                {showAllCases
                  ? "कमी दाखवा (Show less)"
                  : `सर्व ${filteredCases.length} खटले पहा (Show all ${filteredCases.length})`}
              </button>
            )}
          </div>

          {/* Maharashtra Land Records (7/12) — shown only when live 7/12 data is available */}
          {searchResult.land_records?.satbara_7_12 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-sm space-y-3">
              <h3 className="text-xs sm:text-sm font-black text-gray-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#059669]" />
                महाभूमी ७/१२ उतारा (MahaBhumi 7/12)
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 bg-gray-50 rounded-xl text-xs">
                <div>
                  <span className="text-[10px] text-gray-500 block">गट / सर्व्हे क्र.</span>
                  <strong className="text-gray-900">{searchResult.land_records.satbara_7_12.survey_gat_number}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block">एकूण क्षेत्र</span>
                  <strong className="text-gray-900">{searchResult.land_records.satbara_7_12.total_area_hectares} हे.</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block">पोटखराबा</span>
                  <strong className="text-gray-900">{searchResult.land_records.satbara_7_12.pot_kharaba} हे.</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block">बँक बोजा</span>
                  <strong className={searchResult.land_records.satbara_7_12.has_bank_charge_flag ? "text-red-600" : "text-emerald-600"}>
                    {searchResult.land_records.satbara_7_12.has_bank_charge_flag ? "बोजा आढळला" : "नाही (निरंक)"}
                  </strong>
                </div>
              </div>
              <div className="text-xs text-gray-700">
                <strong>खातेदार:</strong>{" "}
                {searchResult.land_records.satbara_7_12.owners?.join(", ") || "माहिती उपलब्ध नाही"}
              </div>
            </div>
          )}

          {/* 3. Compact Official Maharashtra Portals Bar */}
          <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-black text-gray-800 flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-[#059669]" />
                <span>मूळ ७/१२ व सूची २ तपासण्यासाठी सरकारी लिंक्स</span>
              </h3>
              {propertySummaryString && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(propertySummaryString);
                    toast.success("मालमत्ता तपशील कॉपी केला!");
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-bold cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  <span>तपशील कॉपी करा</span>
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {OFFICIAL_GOV_PORTALS.map((portal) => (
                <a
                  key={portal.name}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-[#ECFDF5] hover:border-[#059669]/50 text-xs font-bold text-gray-800 hover:text-[#013B36] transition"
                >
                  <span>{portal.badge}</span>
                  <ExternalLink className="w-3 h-3 text-gray-400" />
                </a>
              ))}
            </div>
          </div>

          {/* 4. Compact 2-Column Row: Upload OCR + Advocate Title Opinion */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Document Upload & OCR Matching */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
              <h3 className="text-xs sm:text-sm font-black text-gray-900 flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#059669]" />
                <span>कागदपत्र OCR पडताळणी</span>
              </h3>
              <p className="text-[11px] text-gray-500 leading-relaxed">
                ७/१२ उतारा, खरेदीखत किंवा सूची २ (PDF / Image) अपलोड करून सर्व्हे क्र. व मालकाचे नाव ताडून पहा.
              </p>
              <label className="cursor-pointer inline-flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl border border-gray-300 transition touch-manipulation">
                <Upload className="w-3.5 h-3.5 text-gray-600" />
                <span>{isUploading ? "तपासणी सुरू आहे..." : "कागदपत्र निवडा (PDF / Image)"}</span>
                <input
                  type="file"
                  accept="application/pdf,image/*"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>

              {uploadedDocs.length > 0 && (
                <div className="space-y-2 pt-1">
                  {uploadedDocs.map((doc, idx) => (
                    <div key={idx} className="p-2.5 bg-gray-50 rounded-xl border border-gray-200 text-[11px] space-y-1">
                      <div className="font-bold text-gray-900 truncate">{doc.filename}</div>
                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full font-bold",
                            doc.metadata?.owner_name_matched
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          )}
                        >
                          {doc.metadata?.owner_name_matched ? "✓ नाव जुळले" : "⚠ नाव आढळले नाही"}
                        </span>
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full font-bold",
                            doc.metadata?.identifier_matched
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          )}
                        >
                          {doc.metadata?.identifier_matched ? "✓ सर्व्हे/गट क्र. जुळला" : "⚠ क्र. आढळला नाही"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Advocate Verification Request Card */}
            <div className="bg-gradient-to-br from-[#ECFDF5]/70 to-white rounded-2xl border border-[#A7F3D0] p-4 shadow-sm space-y-3">
              <h3 className="text-xs sm:text-sm font-black text-[#013B36] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#059669]" />
                <span>वकिलांचा अधिकृत टायटल रिपोर्ट</span>
              </h3>
              <p className="text-[11px] text-gray-600 leading-relaxed">
                ३० वर्षांची मूळ खरेदीखते, कोर्ट केसेस व मालकी हक्काची खात्री करण्यासाठी तज्ज्ञ वकिलांची पडताळणी बुक करा.
              </p>

              {!advocateOrderSuccess ? (
                <div className="space-y-2.5">
                  <textarea
                    value={lawyerNotes}
                    onChange={(e) => setLawyerNotes(e.target.value)}
                    placeholder="काही विशेष शंका असल्यास लिहा (ऐच्छिक)..."
                    className="w-full p-2.5 bg-white border border-gray-200 rounded-xl text-base sm:text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#059669]/30"
                    rows={2}
                  />
                  <button
                    type="button"
                    onClick={handleRequestLawyer}
                    disabled={isRequestingLawyer}
                    className="w-full px-4 py-2.5 bg-[#013B36] hover:bg-[#024E47] text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 touch-manipulation"
                  >
                    <FileCheck className="w-4 h-4 text-[#6EE7B7]" />
                    <span>{isRequestingLawyer ? "नोंदणी सुरू आहे..." : "वकिलांची पडताळणी बुक करा"}</span>
                  </button>
                </div>
              ) : (
                <div className="p-3 bg-white rounded-xl border border-emerald-300 text-xs text-emerald-800 font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>विनंती नोंदवण्यात आली आहे. आमचे वकील लवकरच संपर्क साधतील.</span>
                </div>
              )}
            </div>
          </div>
        </div>
        );
      })()}
    </div>
  );
}
