"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Scale,
  Search,
  CheckCircle2,
  FileText,
  Printer,
  Copy,
  Download,
  PhoneCall,
  ArrowRight,
  ArrowLeft,
  Building2,
  Sparkles,
  Lock,
  CreditCard,
  QrCode,
  Check,
  User,
  FileCheck,
  X,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Smartphone,
  ShieldCheck,
  ExternalLink,
  Edit3,
  Trash2,
  Save,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { QUICK_PROBLEMS, QuickProblem, findMatchingProblem } from "./guideData";
import { useAuthStore } from "@/lib/store/authStore";
import { api, getErrorMessage } from "@/lib/api";
import { loadRazorpayScript } from "@/lib/razorpay";
import PropertyLegalCheck from "./PropertyLegalCheck";

type Language = "mr" | "hi" | "en";
type ActiveTab = "draft" | "saved" | "property";

export default function SimpleCitizenPortalPage() {
  const router = useRouter();
  const { user, isAuthenticated, logout, citizenLogin, citizenRegister } = useAuthStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  const [lang, setLang] = useState<Language>("mr");

  // ── Main Navigation Tabs ──────────────────────────────────────────────────
  // 1: "draft" (अधिकृत कोर्ट अर्ज जनरेटर - ₹३०) - DIRECT DEFAULT
  // 2: "saved" (माझे जतन केलेले अर्ज)
  // 3: "property" (मालमत्ता कायदेशीर तपासणी)
  const [activeTab, setActiveTab] = useState<ActiveTab>("draft");

  // ── Problem & Solution State ──────────────────────────────────────────────
  const [problemText, setProblemText] = useState<string>("");
  const [activeProblem, setActiveProblem] = useState<QuickProblem | null>(
    QUICK_PROBLEMS.find((p) => p.id === "police_complaint") || QUICK_PROBLEMS[0]
  );

  // ── Drafting Form State ───────────────────────────────────────────────────
  const [applicantName, setApplicantName] = useState<string>("");
  const [applicantPhone, setApplicantPhone] = useState<string>("");
  const [applicantAddress, setApplicantAddress] = useState<string>("");
  const [applicantAge, setApplicantAge] = useState<string>("");
  const [oppositeParty, setOppositeParty] = useState<string>("");
  const [opponentAddress, setOpponentAddress] = useState<string>("");
  const [incidentDate, setIncidentDate] = useState<string>(
    new Date().toISOString().split("T")[0]
  );
  const [incidentTime, setIncidentTime] = useState<string>("");
  const [incidentPlace, setIncidentPlace] = useState<string>("");
  const [claimAmount, setClaimAmount] = useState<string>("");
  const [bankOrOrgName, setBankOrOrgName] = useState<string>("");
  const [accountOrUtr, setAccountOrUtr] = useState<string>("");
  const [extraDetails, setExtraDetails] = useState<string>("");
  const [pageFormatPreference, setPageFormatPreference] = useState<"auto" | "1page" | "2page">("auto");
  const [docPreviewTab, setDocPreviewTab] = useState<"court" | "text">("court");
  const [generatedDoc, setGeneratedDoc] = useState<string>("");
  const [isDrafting, setIsDrafting] = useState<boolean>(false);

  // ── ₹30 Payment / Checkout State ──────────────────────────────────────────
  const [showPayModal, setShowPayModal] = useState<boolean>(false);
  const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
  const [successDetails, setSuccessDetails] = useState<{
    receiptId: string;
    paymentId: string;
    title: string;
    amount: string;
    date: string;
  } | null>(null);
  const [isPaid, setIsPaid] = useState<boolean>(false);
  const [receiptId, setReceiptId] = useState<string>("");
  const [paymentTab, setPaymentTab] = useState<"upi_qr" | "card">("upi_qr");
  const [upiUtrInput, setUpiUtrInput] = useState<string>("");
  const [isProcessingPay, setIsProcessingPay] = useState<boolean>(false);
  const [isEditingDetails, setIsEditingDetails] = useState<boolean>(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState<boolean>(false);
  const [searchPhoneInput, setSearchPhoneInput] = useState<string>("");
  const [isSearchingPhone, setIsSearchingPhone] = useState<boolean>(false);

  // ── Step-by-Step Flow States ──────────────────────────────────────────────
  // Step 1: select case (selectedCategoryId)
  // Step 2: view solution (showSolution)
  // Step 3: open document (showDocument)
  // Step 4: pay & download (isPaid)
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [showDocument, setShowDocument] = useState<boolean>(false);
  const solutionRef = useRef<HTMLDivElement>(null);
  const documentRef = useRef<HTMLDivElement>(null);
  const paperPreviewRef = useRef<HTMLDivElement>(null);
  const [isEditingDoc, setIsEditingDoc] = useState<boolean>(false);

  const handleDeleteCurrentDoc = () => {
    if (confirm("तुम्हाला हा तयार केलेला अर्ज हटवायचा आहे का?")) {
      setGeneratedDoc("");
      setIsEditingDoc(false);
      toast.success("अर्ज हटवला आहे. आपण नवीन अर्ज तयार करू शकता.");
    }
  };

  const handleDeleteSavedDoc = (docId: string) => {
    if (confirm("तुम्हाला हा जतन केलेला अर्ज यादीतून हटवायचा आहे का?")) {
      const updated = savedDocs.filter((d: any) => d.id !== docId);
      setSavedDocs(updated);
      try {
        localStorage.setItem("fastcase_citizen_docs", JSON.stringify(updated));
      } catch (e) { }
      toast.success("अर्ज जतन यादीतून हटवला!");
    }
  };

  // ── Saved Documents State ─────────────────────────────────────────────────
  const [savedDocs, setSavedDocs] = useState<any[]>([]);

  // ── Sign In / Register Popup Modal State ──────────────────────────────────
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authModalTab, setAuthModalTab] = useState<"login" | "register">("login");
  const [authMode, setAuthMode] = useState<"password" | "otp">("password");
  const [showAuthPass, setShowAuthPass] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [showForgotModal, setShowForgotModal] = useState<boolean>(false);
  const [pendingAction, setPendingAction] = useState<"solve" | "draft" | "pay" | "tab_draft" | "tab_saved" | null>(null);

  // Auth Form Fields
  const [authEmail, setAuthEmail] = useState<string>("");
  const [authPassword, setAuthPassword] = useState<string>("");
  const [authFullName, setAuthFullName] = useState<string>("");
  const [authPhone, setAuthPhone] = useState<string>("");

  // OTP Login State inside modal
  const [authOtpStep, setAuthOtpStep] = useState<"email" | "code">("email");
  const [authOtpDigits, setAuthOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [authOtpTimer, setAuthOtpTimer] = useState<number>(60);
  const [authCanResend, setAuthCanResend] = useState<boolean>(false);
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Pre-fill user data if already authenticated
  useEffect(() => {
    if (user) {
      if (user.full_name && !applicantName) setApplicantName(user.full_name);
      if (user.phone && !applicantPhone) setApplicantPhone(user.phone);
    }
  }, [user]);

  // Auto-generate draft when entering draft tab if not yet generated
  useEffect(() => {
    if (activeTab === "draft" && activeProblem && !generatedDoc) {
      generateDraftForProblem(activeProblem, applicantName, applicantPhone, oppositeParty, incidentPlace, incidentDate);
    }
  }, [activeTab, activeProblem, generatedDoc]);

  // Load saved documents from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("fastcase_citizen_docs");
      if (saved) {
        setSavedDocs(JSON.parse(saved));
      }
    } catch (e) { }
  }, []);

  // OTP timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showAuthModal && authMode === "otp" && authOtpStep === "code" && authOtpTimer > 0) {
      interval = setInterval(() => setAuthOtpTimer((t) => t - 1), 1000);
    } else if (authOtpTimer === 0) {
      setAuthCanResend(true);
    }
    return () => clearInterval(interval);
  }, [showAuthModal, authMode, authOtpStep, authOtpTimer]);

  // ── Authentication Protection Trigger ─────────────────────────────────────
  const requireAuth = (action: "solve" | "draft" | "pay" | "tab_draft" | "tab_saved", callback?: () => void) => {
    if (!isAuthenticated) {
      setPendingAction(action);
      setShowAuthModal(true);
      return false;
    }
    if (callback) callback();
    return true;
  };

  // Resume pending action after successful login/registration
  const resumePendingAction = () => {
    setShowAuthModal(false);
    const act = pendingAction;
    setPendingAction(null);

    if (act === "solve") {
      executeSolve();
    } else if (act === "draft" || act === "tab_draft") {
      setActiveTab("draft");
      executeDraft();
    } else if (act === "pay") {
      setShowPayModal(true);
    } else if (act === "tab_saved") {
      setActiveTab("saved");
    }
  };

  // ── Clean Human-Readable Petition Titles Map ─────────────────────────────
  const CLEAN_TITLES_MAP: Record<string, string> = {
    police_complaint: "पोलीस ठाण्यात द्यायची सर्वसाधारण तक्रार",
    cyber_fraud: "ऑनलाइन बँक व UPI फसवणूक तक्रार अर्ज",
    fir_registration: "प्रथम माहिती अहवाल (FIR) नोंदणी अर्ज",
    police_refusal: "तक्रार नोंदवून घेणेबाबतचा अर्ज",
    consumer_fraud: "ग्राहक संरक्षण तक्रार अर्ज",
    property_land: "जमीन व मिळकत वाद तक्रार अर्ज",
    unpaid_salary: "थकीत पगार व कामाचा मोबदला अर्ज",
    women_safety: "महिला संरक्षण व छळवणूक विरोधी तक्रार अर्ज",
    lost_document: "कागदपत्रे / फोन गहाळ नोंद अर्ज",
    bail_procedure: "जामीन मिळणेबाबत अर्ज (Bail Application)",
    zero_fir: "Zero FIR तात्काळ नोंदणी अर्ज",
    arrest_rights: "नागरिक संरक्षण व कायदेशीर हक्क अर्ज",
  };

  // ── Petition Layout & Content Model (Handbook-Grade Legal Architecture) ───
  const getPetitionModel = (
    docTitle?: string,
    customReceipt?: string,
    probOverride?: QuickProblem,
    overrides?: {
      name?: string;
      phone?: string;
      address?: string;
      age?: string;
      opp?: string;
      oppAddress?: string;
      place?: string;
      date?: string;
      time?: string;
      amount?: string;
      bank?: string;
      utr?: string;
      extra?: string;
    }
  ) => {
    const curProb = probOverride || activeProblem || QUICK_PROBLEMS[0];
    const probId = curProb.id || "police_complaint";

    const applicant = (overrides?.name ?? applicantName ?? user?.full_name ?? "नागरिक अर्जदार").trim() || "नागरिक अर्जदार";
    const phone = (overrides?.phone ?? applicantPhone ?? user?.phone ?? "").trim() || "________________";
    const address = (overrides?.address ?? applicantAddress ?? incidentPlace ?? "स्थानिक पत्ता").trim() || "स्थानिक पत्ता";
    const rawAge = (overrides?.age ?? applicantAge ?? "").trim();
    const age = rawAge ? (rawAge.includes("वर्ष") ? rawAge : `${rawAge} वर्षे`) : "";
    const opp = (overrides?.opp ?? oppositeParty ?? "").trim() || "विरोधी पक्ष / संबंधित संस्था";
    const oppAddress = (overrides?.oppAddress ?? opponentAddress ?? incidentPlace ?? "").trim() || "नमूद पत्ता";
    const place = (overrides?.place ?? incidentPlace ?? "").trim() || "स्थानिक";
    const date = (overrides?.date ?? incidentDate ?? new Date().toISOString().split("T")[0]).trim();
    const time = (overrides?.time ?? incidentTime ?? "").trim();
    const amount = (overrides?.amount ?? claimAmount ?? "").trim();
    const bank = (overrides?.bank ?? bankOrOrgName ?? "").trim();
    const utr = (overrides?.utr ?? accountOrUtr ?? "").trim();
    const extra = (overrides?.extra ?? extraDetails ?? "").trim();
    const today = new Date().toLocaleDateString("mr-IN");
    const receiptToUse = customReceipt || receiptId || `FC-DOC-${Date.now().toString().slice(-6)}`;
    const email = user?.email || "";

    const titleToUse =
      (CLEAN_TITLES_MAP[probId]) ||
      (docTitle
        ? docTitle.replace(/\s*\(General Police Complaint\)/gi, "").replace(/\s*\(Cyber Fraud\)/gi, "").replace(/कशी दाखल करावी\?/g, "").replace(/कशी करावी\?/g, "").trim() + " अर्ज"
        : curProb.title_mr || "पोलीस ठाण्यात द्यायची सर्वसाधारण तक्रार");

    const chapterBadge = curProb.chapter_badge || "प्रकरण १ • अधिकृत विधी मसुदा";
    const deadlineToUse = curProb.statutory_deadline_mr || "गुन्हा घडल्याबरोबर अथवा हक्कांचे उल्लंघन झाल्यावर तात्काळ दाद मागावी; विलंबाचे कारण अर्जात स्पष्ट लिहावे.";
    const summaryTable = curProb.quick_summary_table;
    const template = curProb.draft_template;

    // Build Tailored Recipient
    let recipientLines: string[] = [];
    if (probId === "consumer_fraud") {
      recipientLines = [
        "मा. अध्यक्ष / सदस्य,",
        "जिल्हा ग्राहक तक्रार निवारण आयोग,",
        `${place ? `${place}, ` : ""}जिल्हा ${place}.`
      ];
    } else if (probId === "unpaid_salary") {
      recipientLines = [
        "मा. सहाय्यक कामगार आयुक्त साहेब (Labour Commissioner),",
        `कामगार भवन, ${place}, जिल्हा ${place}.`
      ];
    } else if (probId === "bail_procedure") {
      recipientLines = [
        "मेहेरबान प्रथम वर्ग न्यायदंडाधिकारी / सत्र न्यायालय,",
        `${place}, जिल्हा ${place}.`
      ];
    } else if (probId === "property_land") {
      recipientLines = [
        "मा. तहसीलदार साहेब / पोलीस निरीक्षक साहेब,",
        `तहसील कार्यालय / पोलीस ठाणे, ${place},`,
        `जिल्हा ${place}.`
      ];
    } else if (probId === "police_refusal") {
      recipientLines = [
        "मा. पोलीस अधीक्षक (SP) साहेब / पोलीस उपायुक्त (DCP),",
        `पोलीस अधीक्षक कार्यालय,`,
        `${place ? `${place}, ` : ""}जिल्हा ${place}.`
      ];
    } else if (probId === "cyber_fraud") {
      recipientLines = [
        "मा. पोलीस निरीक्षक साहेब (सायबर सेल) / शाखा व्यवस्थापक,",
        `${bank || opp || "स्थानिक सायबर पोलीस ठाणे / संबंधित बँक शाखा"},`,
        `${place ? `${place}, ` : ""}जिल्हा ${place}.`
      ];
    } else if (probId === "women_safety") {
      recipientLines = [
        "मा. ठाणे प्रभारी अधिकारी (महिला सुरक्षा व तक्रार कक्ष),",
        `${oppAddress.includes("पोलीस") ? oppAddress : `${oppAddress || place} पोलीस ठाणे`},`,
        `${place ? `${place}, ` : ""}जिल्हा ${place}.`
      ];
    } else if (probId === "rti_portal") {
      recipientLines = [
        "मा. जन माहिती अधिकारी (PIO) साहेब,",
        `${opp || oppAddress || "संबंधित शासकीय कार्यालय"},`,
        `${place ? `${place}, ` : ""}जिल्हा ${place}.`
      ];
    } else {
      recipientLines = [
        "मा. ठाणे प्रभारी अधिकारी,",
        `${oppAddress.includes("पोलीस") ? oppAddress : `${oppAddress || place} पोलीस ठाणे`},`,
        `${place ? `${place}, ` : ""}जिल्हा ${place}.`
      ];
    }

    // Build Tailored Subject
    let subjectText = "";
    if (probId === "police_complaint") {
      subjectText = "पोलीस ठाण्यात लेखी तक्रार अर्ज दाखल करणेबाबत.";
    } else if (probId === "fir_registration") {
      subjectText = "दखलपात्र गुन्ह्याबाबत भारतीय नागरिक सुरक्षा संहिता २०२३ चे कलम १७३ अन्वये FIR नोंदवणेबाबत.";
    } else if (probId === "police_refusal") {
      subjectText = "स्थानिक पोलिसांनी FIR न नोंदवल्याने BNSS २०२३ कलम १७३(४) अन्वये गुन्हा नोंदवणेबाबत.";
    } else if (probId === "zero_fir") {
      subjectText = "भारतीय नागरिक सुरक्षा संहिता २०२३ चे कलम १७३(१) अन्वये Zero FIR नोंदवणेबाबत अर्ज.";
    } else if (probId === "cyber_fraud") {
      subjectText = "सायबर फसवणूक व अनधिकृत बँक व्यवहाराबाबत BNS २०२३ चे कलम ३१८ व IT Act कलम ६६D अन्वये तक्रार अर्ज.";
    } else if (probId === "consumer_fraud") {
      subjectText = "ग्राहक संरक्षण कायदा २०१९ चे कलम ३५ अन्वये सेवेतील त्रुटी व सदोष वस्तूबाबत ग्राहक तक्रार अर्ज.";
    } else if (probId === "property_land") {
      subjectText = "मिळकतीवरील बेकायदेशीर अतिक्रमण रोखण्याबाबत व BNS २०२३ कलम ३२९ अन्वये तक्रार अर्ज.";
    } else if (probId === "unpaid_salary") {
      subjectText = "वेतन प्रदान कायदा १९३६ व BNS २०२३ अन्वये थकीत पगार व देणी मिळणेबाबत तक्रार अर्ज.";
    } else if (probId === "women_safety") {
      subjectText = "कौटुंबिक छळवणूक, मारहाण व दमदाटीबाबत BNS २०२३ कलम ८५ व कौटुंबिक हिंसाचार कायदा २००५ अन्वये तक्रार.";
    } else if (probId === "lost_document") {
      subjectText = "महत्त्वाचे मूळ कागदपत्र / मोबाईल फोन गहाळ (Lost) झाल्याबाबत अधिकृत नोंद मिळणेबाबत.";
    } else if (probId === "bail_procedure") {
      subjectText = "भारतीय नागरिक सुरक्षा संहिता २०२३ चे कलम ४७९ / ४८२ अन्वये जामीन मिळणेबाबत अर्ज.";
    } else if (probId === "arrest_rights") {
      subjectText = "डी.के. बासू निकाल व BNSS २०२३ चे कलम ३५ व ५८ अन्वये अटक अधिकारांचे पालन करणेबाबत.";
    } else if (probId === "rti_portal") {
      subjectText = "माहिती अधिकार अधिनियम २००५ चे कलम ६(१) अन्वये अधिकृत माहिती मिळणेबाबत.";
    } else {
      const rawSub = template?.subject?.trim() || titleToUse;
      subjectText = rawSub.endsWith("बाबत") || rawSub.endsWith("बाबत.")
        ? rawSub
        : (rawSub.includes("तक्रार") ? `${rawSub} दाखल करणेबाबत.` : `${rawSub} बाबत तक्रार अर्ज दाखल करणेबाबत.`);
    }

    // Applicant Line
    const applicantSalutation = probId === "lost_document" || probId === "rti_portal" || probId === "bail_procedure"
      ? "खालीलप्रमाणे अधिकृत अर्ज सादर करत आहे."
      : "खालील घटनेबाबत तक्रार करत आहे.";
    const applicantLine = `मी, ${applicant}, ${age ? `वय ${age}, ` : ""}राहणार ${address}, मोबाईल: ${phone}, ${applicantSalutation}`;

    // Build Tailored Timeline Points
    const timelinePoints: string[] = [];
    if (probId === "lost_document") {
      timelinePoints.push(`दिनांक ${date} रोजी सुमारे ${time ? `${time} वाजता` : "सदर वेळी"} ${place} येथे जात असताना माझे महत्त्वाचे मूळ कागदपत्र / मोबाईल फोन गहाळ (Lost) झाले आहे.`);
      timelinePoints.push(`गहाळ तपशील: ${extra || utr || "मूळ अधिकृत कागदपत्र / मोबाईल फोन"}. सर्वत्र शोध घेऊनही ते मिळून आले नाही.`);
      timelinePoints.push(`सदर गहाळ वस्तू अथवा कागदपत्रांचा कोणीही गैरवापर करू नये व मला सक्षम प्राधिकरणाकडून नवीन / डुप्लिकेट प्रत मिळण्यासाठी ही अधिकृत नोंद करत आहे.`);
      timelinePoints.push(`यापूर्वी सदर वस्तू अथवा कागदपत्रांबाबत इतर कोणत्याही पोलीस ठाण्यात नोंद केलेली नाही.`);
    } else if (probId === "consumer_fraud") {
      timelinePoints.push(`तक्रारदाराने सामनेवाले यांच्याकडून दिनांक ${date} रोजी ${utr ? `बिल क्र. ${utr} द्वारे` : ""} ${amount ? `रुपये ₹ ${amount}/- देऊन` : ""} खरेदी केली.`);
      timelinePoints.push(`सामनेवाले / विरोधी पक्ष (कंपनी/विक्रेता): ${opp} (पत्ता: ${oppAddress}).`);
      timelinePoints.push(`खरेदी केलेल्या वस्तू/सेवेमध्ये गंभीर दोष निर्माण झाला असून सामनेवाले यांना कळवूनही त्यांनी दुरुस्ती अथवा परतावा देण्यास नकार दिला.`);
      timelinePoints.push(`यामुळे माझे आर्थिक नुकसान झाले असून मानसिक त्रास सहन करावा लागला आहे.`);
    } else if (probId === "unpaid_salary") {
      timelinePoints.push(`मी ${opp} येथे ${date ? `दिनांक ${date} पासून` : "गेल्या काही काळापासून"} कर्मचारी म्हणून प्रामाणिकपणे सेवेत कार्यरत होतो.`);
      timelinePoints.push(`विरोधी पक्ष (कंपनी/नियोक्ता): ${opp} (पत्ता: ${oppAddress}).`);
      timelinePoints.push(`कंपनीने वारंवार मागणी करूनही माझे ${amount ? `एकूण थकीत वेतन रुपये ₹ ${amount}/-` : "थकीत वेतन"} अदा केलेले नाही आणि मला बेकायदेशीरपणे कामावरून थांबवले आहे.`);
      timelinePoints.push(`यामुळे माझ्यावर व माझ्या कुटुंबावर उपासमारीची वेळ आली असून मोठे आर्थिक व मानसिक नुकसान झाले आहे.`);
    } else if (probId === "cyber_fraud") {
      timelinePoints.push(`मी वरील पत्त्यावर राहत असून दिनांक ${date} रोजी सुमारे ${time ? `${time} वाजता` : "सदर वेळी"} मला अज्ञात व्यक्तीने बनावट कॉल / फिशिंग लिंक / OTP द्वारे फसवून माझ्या बँक खात्यातून अनधिकृतपणे रक्कम काढून घेतली.`);
      timelinePoints.push(`व्यवहार तपशील: ${bank ? `बँक: ${bank}, ` : ""}${utr ? `व्यवहार UTR / ट्रान्झॅक्शन आयडी: ${utr}, ` : ""}कापलेली रक्कम: ₹ ${amount || "कापलेली रक्कम"}/-.`);
      timelinePoints.push(`संशयित लाभार्थी खाते / विरोधी पक्ष: ${opp} (पत्ता: ${oppAddress}).`);
      timelinePoints.push(`यामुळे माझे मोठे आर्थिक नुकसान झाले असून संशयित खाते तात्काळ गोठवून (Freeze) रक्कम परत मिळणे आवश्यक आहे.`);
    } else if (probId === "property_land") {
      timelinePoints.push(`मी मौजे ${place} येथील मिळकतीचा (गट/सर्व्हे क्र. ${utr || "नमूद मिळकत"}) अधिकृत मालक व कायदेशीर वहिवाटदार आहे.`);
      timelinePoints.push(`दिनांक ${date} रोजी सुमारे ${time ? `${time} वाजता` : "सदर वेळी"} विरोधी पक्ष ${opp} (पत्ता: ${oppAddress}) यांनी गुंड प्रवृत्तीच्या लोकांना आणून माझ्या जागेवर बेकायदेशीर अतिक्रमण करण्याचा प्रयत्न केला व मला दमदाटी केली.`);
      timelinePoints.push(`सदर जागेचे अधिकृत खरेदीखत, ७/१२ उतारा, मोजणी नकाशा व प्रत्यक्ष पुरावे उपलब्ध आहेत.`);
      timelinePoints.push(`यामुळे माझ्या कायदेशीर मालकी हक्कांवर गदा आली असून शांतता भंग होण्याची दाट शक्यता निर्माण झाली आहे.`);
    } else if (probId === "women_safety") {
      timelinePoints.push(`दिनांक ${date} रोजी सुमारे ${time ? `${time} वाजता` : "सदर वेळी"} ${place} येथे सासरच्या मंडळींनी / विरोधी पक्षाने माझ्याशी गैरवर्तन, शारीरिक व मानसिक छळ केला आणि दमदाटी केली.`);
      timelinePoints.push(`विरोधी पक्ष / आरोपी: ${opp} (पत्ता: ${oppAddress}).`);
      timelinePoints.push(`या घटनेचे प्रत्यक्ष साक्षीदार, वैद्यकीय पुरावे व पुरावे उपलब्ध आहेत.`);
      timelinePoints.push(`यामुळे माझ्या जीवितास व सुरक्षिततेस गंभीर धोका निर्माण झाला असून असह्य शारीरिक व मानसिक यातना झाल्या आहेत.`);
    } else if (probId === "fir_registration") {
      timelinePoints.push(`दिनांक ${date} रोजी सुमारे ${time ? `${time} वाजता` : "सदर वेळी"} ${place} येथे आरोपी यांनी माझ्यावर गंभीर दखलपात्र गुन्हा केला आहे.`);
      timelinePoints.push(`आरोपीचे नाव: ${opp} (पत्ता: ${oppAddress}).`);
      timelinePoints.push(`सदर घटनेचे प्रत्यक्ष पुरावे व साक्षीदार उपलब्ध आहेत.`);
      timelinePoints.push(`यामुळे माझे गंभीर शारीरिक / आर्थिक नुकसान व मानसिक त्रास झाले आहे.`);
    } else if (probId === "police_refusal") {
      timelinePoints.push(`दिनांक ${date} रोजी सुमारे ${time ? `${time} वाजता` : "सदर वेळी"} ${place} येथे आरोपी यांनी माझ्यावर गंभीर दखलपात्र गुन्हा केला.`);
      timelinePoints.push(`याबाबत मी स्थानिक पोलीस ठाण्यात लेखी तक्रार दिली, परंतु ठाणे अंमलदारांनी सर्वोच्च न्यायालयाच्या आदेशाचे उल्लंघन करून FIR नोंदवण्यास नकार दिला.`);
      timelinePoints.push(`आरोपीचे नाव: ${opp} (पत्ता: ${oppAddress}).`);
      timelinePoints.push(`यामुळे मला कायदेशीर न्यायापासून वंचित राहावे लागत आहे.`);
    } else if (probId === "zero_fir") {
      timelinePoints.push(`दिनांक ${date} रोजी सुमारे ${time ? `${time} वाजता` : "सदर वेळी"} ${place} येथे विरोधी पक्षाने माझ्यावर दखलपात्र गुन्हा केला.`);
      timelinePoints.push(`आरोपी / विरोधी पक्ष: ${opp} (पत्ता: ${oppAddress}).`);
      timelinePoints.push(`सदर गुन्हा दुसऱ्या पोलीस ठाण्याच्या हद्दीत घडलेला असला तरी आपत्कालीन परिस्थितीमुळे मी तात्काळ आपल्या ठाण्यात Zero FIR नोंदवण्यासाठी उपस्थित झालो/झाले आहे.`);
      timelinePoints.push(`घटनेचे प्रत्यक्ष साक्षीदार व पुरावे उपलब्ध आहेत.`);
    } else if (probId === "bail_procedure") {
      timelinePoints.push(`अर्जदाराविरुद्ध पोलीस ठाणे ${oppAddress || place} येथे गुन्हा नोंद करण्यात आला आहे.`);
      timelinePoints.push(`अर्जदार पूर्णपणे निष्पाप असून त्याचा सदर कथित गुन्ह्याशी कोणताही प्रत्यक्ष संबंध नाही.`);
      timelinePoints.push(`अर्जदार स्थानिक प्रतिष्ठित नागरिक असून तो तपासात पूर्ण सहकार्य करण्यास व न्यायालयाच्या सर्व अटींचे पालन करण्यास तयार आहे.`);
      timelinePoints.push(`अर्जदाराचा कोणताही पूर्व गुन्हेगारी इतिहास नाही.`);
    } else if (probId === "arrest_rights") {
      timelinePoints.push(`दिनांक ${date} रोजी स्थानिक पोलिसांनी ${opp} यांना ताब्यात घेतले आहे.`);
      timelinePoints.push(`संबंधितांना अटकाचे कारण स्पष्ट केलेले नाही व अटक मेमो (Arrest Memo) दिलेला नाही.`);
      timelinePoints.push(`सर्वोच्च न्यायालयाच्या डी.के. बासू मार्गदर्शक तत्त्वांचे व कायदेशीर नियमांचे उल्लंघन होत आहे.`);
      timelinePoints.push(`संबंधितांची तात्काळ शासकीय रुग्णालयातून अधिकृत वैद्यकीय तपासणी करणे कायदेशीरदृष्ट्या अनिवार्य आहे.`);
    } else if (probId === "rti_portal") {
      timelinePoints.push(`अर्जदारास खालील कामकाजाबाबत/निर्णयाबाबत अधिकृत प्रमाणित प्रती मिळणे आवश्यक आहे.`);
      timelinePoints.push(`माहितीचा तपशील: ${extra || "संबंधित कार्यालयीन कामकाजाच्या अधिकृत नोंदी, निर्णय व आदेशांच्या प्रमाणित प्रती"}.`);
      timelinePoints.push(`संबंधित कालावधी: दिनांक ${date} ते आजतागायत.`);
      timelinePoints.push(`अर्जाची विहित फी ₹१०/- चे कोर्ट फी स्टॅम्प / पोस्टल ऑर्डर सोबत जोडले आहे.`);
    } else {
      timelinePoints.push(`दिनांक ${date} रोजी सुमारे ${time ? `${time} वाजता` : "सदर वेळी"} ${place} येथे विरोधी पक्ष यांनी गैरवर्तन व बेकायदेशीर कृत्य केले.`);
      timelinePoints.push(`आरोपी / विरोधी पक्ष: ${opp} (पत्ता: ${oppAddress}).`);
      timelinePoints.push(`या घटनेचे प्रत्यक्ष साक्षीदार व पुरावे उपलब्ध आहेत.`);
      timelinePoints.push(`यामुळे माझे शारीरिक / आर्थिक नुकसान व मानसिक त्रास झाले आहे.`);
    }

    if (extra && !["lost_document", "rti_portal"].includes(probId)) {
      timelinePoints.push(`विशेष हकीकत: ${extra}`);
    }

    // Statutory Note
    let statutoryNoteHtml = "";
    let statutoryNoteText = "";
    if (probId === "consumer_fraud") {
      statutoryNoteHtml = "सदर कृत्य <b>ग्राहक संरक्षण कायदा, २०१९ चे कलम ३५</b> अन्वये अनुचित व्यापारी प्रथा (Unfair Trade Practice) व सेवेतील त्रुटी (Deficiency in Service) ठरते.";
      statutoryNoteText = "सदर कृत्य ग्राहक संरक्षण कायदा, २०१९ चे कलम ३५ अन्वये अनुचित व्यापारी प्रथा व सेवेतील त्रुटी ठरते.";
    } else if (probId === "unpaid_salary") {
      statutoryNoteHtml = "वेतन रोखून ठेवणे <b>वेतन प्रदान कायदा, १९३६</b> अन्वये बेकायदेशीर असून <b>भारतीय न्याय संहिता (BNS) २०२३ चे कलम ३१८</b> अन्वये फसवणूक ठरते.";
      statutoryNoteText = "वेतन रोखून ठेवणे वेतन प्रदान कायदा, १९३६ अन्वये बेकायदेशीर असून भारतीय न्याय संहिता (BNS) २०२३ चे कलम ३१८ अन्वये फसवणूक ठरते.";
    } else if (probId === "lost_document") {
      statutoryNoteHtml = "सदर नोंद केवळ <b>महत्त्वाचे कागदपत्र / मोबाईल गहाळ झाल्याची अधिकृत नोंद (Lost Property Registration)</b> असून गैरवापरापासून संरक्षणासाठी केली आहे.";
      statutoryNoteText = "सदर नोंद केवळ महत्त्वाचे कागदपत्र / मोबाईल गहाळ झाल्याची अधिकृत नोंद (Lost Property Registration) असून गैरवापरापासून संरक्षणासाठी केली आहे.";
    } else if (probId === "property_land") {
      statutoryNoteHtml = "सदर कृत्य <b>भारतीय न्याय संहिता (BNS), २०२३ चे कलम ३२९</b> (फौजदारी अतिक्रमण) व <b>Specific Relief Act कलम ६</b> अंतर्गत बेकायदेशीर आहे.";
      statutoryNoteText = "सदर कृत्य भारतीय न्याय संहिता (BNS), २०२३ चे कलम ३२९ (फौजदारी अतिक्रमण) व Specific Relief Act कलम ६ अंतर्गत बेकायदेशीर आहे.";
    } else if (probId === "women_safety") {
      statutoryNoteHtml = "सदर कृत्य <b>भारतीय न्याय संहिता (BNS), २०२३ चे कलम ८५</b> व <b>कौटुंबिक हिंसाचार प्रतिबंधक कायदा, २००५</b> अंतर्गत दखलपात्र व गंभीर गुन्हा आहे.";
      statutoryNoteText = "सदर कृत्य भारतीय न्याय संहिता (BNS), २०२३ चे कलम ८५ व कौटुंबिक हिंसाचार प्रतिबंधक कायदा, २००५ अंतर्गत दखलपात्र व गंभीर गुन्हा आहे.";
    } else if (probId === "cyber_fraud") {
      statutoryNoteHtml = "सदर कृत्य <b>भारतीय न्याय संहिता (BNS), २०२३ चे कलम ३१८</b> व <b>माहिती तंत्रज्ञान कायदा (IT Act) कलम ६६D</b> अन्वये दखलपात्र सायबर गुन्हा ठरते.";
      statutoryNoteText = "सदर कृत्य भारतीय न्याय संहिता (BNS), २०२३ चे कलम ३१८ व माहिती तंत्रज्ञान कायदा (IT Act) कलम ६६D अन्वये दखलपात्र सायबर गुन्हा ठरते.";
    } else if (probId === "bail_procedure") {
      statutoryNoteHtml = "सर्वोच्च न्यायालयाच्या 'सत्येंद्र अंतिल' निकाल व <b>BNSS २०२३ चे कलम ४७९ / ४८२</b> अन्वये अर्जदार नियमित जामिनास पात्र आहे.";
      statutoryNoteText = "सर्वोच्च न्यायालयाच्या 'सत्येंद्र अंतिल' निकाल व BNSS २०२३ चे कलम ४७९ / ४८२ अन्वये अर्जदार नियमित जामिनास पात्र आहे.";
    } else if (probId === "arrest_rights") {
      statutoryNoteHtml = "सर्वोच्च न्यायालयाच्या 'डी.के. बासू' मार्गदर्शक तत्त्वे व <b>BNSS २०२३ चे कलम ३५ व ५८</b> अन्वये अटक अधिकारांचे पालन करणे पोलिसांवर बंधनकारक आहे.";
      statutoryNoteText = "सर्वोच्च न्यायालयाच्या 'डी.के. बासू' मार्गदर्शक तत्त्वे व BNSS २०२३ चे कलम ३५ व ५८ अन्वये अटक अधिकारांचे पालन करणे पोलिसांवर बंधनकारक आहे.";
    } else if (probId === "rti_portal") {
      statutoryNoteHtml = "<b>माहितीचा अधिकार अधिनियम, २००५ चे कलम ७(१)</b> नुसार अर्ज मिळाल्यापासून ३० दिवसांच्या आत माहिती देणे कायदेशीर बंधनकारक आहे.";
      statutoryNoteText = "माहितीचा अधिकार अधिनियम, २००५ चे कलम ७(१) नुसार अर्ज मिळाल्यापासून ३० दिवसांच्या आत माहिती देणे कायदेशीर बंधनकारक आहे.";
    } else {
      statutoryNoteHtml = "वरील कृत्ये <b>भारतीय न्याय संहिता (BNS), २०२३</b> अंतर्गत गुन्हा ठरतात असे माझे म्हणणे आहे. गुन्हा दखलपात्र असल्यास <b>BNSS कलम १७३</b> नुसार FIR नोंदवावी; अदखलपात्र असल्यास <b>कलम १७४</b> नुसार नोंद करून मला त्याची प्रति द्यावी.";
      statutoryNoteText = "वरील कृत्ये भारतीय न्याय संहिता (BNS), २०२३ अंतर्गत गुन्हा ठरतात असे माझे म्हणणे आहे. गुन्हा दखलपात्र असल्यास BNSS कलम १७३ नुसार FIR नोंदवावी; अदखलपात्र असल्यास कलम १७४ नुसार नोंद करून मला त्याची प्रति द्यावी.";
    }

    // Relief List
    let reliefList: string[] = [];
    if (probId === "consumer_fraud") {
      reliefList = [
        "१. सामनेवाले यांनी वस्तूची/सेवेची संपूर्ण रक्कम सव्याज परत करण्याचे आदेश द्यावेत.",
        "२. सेवेतील त्रुटी व झालेल्या मानसिक त्रासापोटी योग्य ती नुकसानभरपाई व तक्रार खर्च मंजूर करावा."
      ];
    } else if (probId === "unpaid_salary") {
      reliefList = [
        "१. नियोक्त्याकडून माझी थकीत पगाराची संपूर्ण रक्कम सव्याज तात्काळ वसूल करून द्यावी.",
        "२. बेकायदेशीर कामावरून थांबवल्याबद्दल कायदेशीर भरपाई मिळवून द्यावी व कारवाई करावी."
      ];
    } else if (probId === "lost_document") {
      reliefList = [
        "१. सदर गहाळ नोंदीची (Lost Report) अधिकृत नोंद करून मला पोलीस दाखला / पोचपावती (Missing Certificate) द्यावी.",
        "२. सदर गहाळ वस्तू अथवा कागदपत्रांचा कोणीही गैरवापर केल्यास त्याची जबाबदारी माझ्यावर राहू नये.",
        "३. मला सक्षम प्राधिकरणाकडून नवीन / डुप्लिकेट कागदपत्र व सिमकार्ड मिळण्यासाठी ही नोंद ग्राह्य धरावी."
      ];
    } else if (probId === "property_land") {
      reliefList = [
        "१. प्रत्यक्ष घटनास्थळाची पाहणी करून तातडीने पंचनामा करण्यात यावा.",
        "२. विरोधी पक्षाचे बेकायदेशीर अतिक्रमण तात्काळ थांबवून शांतता व सुव्यवस्था राखण्याचे आदेश द्यावेत.",
        "३. दमदाटी करणाऱ्या संबंधितांवर योग्य ती कायदेशीर कारवाई करावी."
      ];
    } else if (probId === "women_safety") {
      reliefList = [
        "१. माझ्या जीविताचे व सुरक्षिततेचे रक्षण करून मला तात्काळ कायदेशीर पोलीस संरक्षण द्यावे.",
        "२. आरोपींवर तात्काळ दखलपात्र गुन्हा नोंदवून कडक कायदेशीर कारवाई करावी.",
        "३. मला सुरक्षित निवासाचा व देखभालीचा कायदेशीर अधिकार मिळवून द्यावा."
      ];
    } else if (probId === "cyber_fraud") {
      reliefList = [
        "१. संशयित आरोपीचे बँक खाते / UPI वॉलेट तात्काळ गोठवून (Freeze) माझी रक्कम परत मिळवून द्यावी.",
        "२. संबंधित सायबर गुन्हेगारांविरुद्ध गुन्हा नोंदवून कायदेशीर कारवाई करावी."
      ];
    } else if (probId === "bail_procedure") {
      reliefList = [
        "१. अर्जदारास योग्य त्या अटी व शर्तींवर जामिनावर मुक्त करण्याचे मेहेरबान न्यायालयाने आदेश द्यावेत."
      ];
    } else if (probId === "arrest_rights") {
      reliefList = [
        "१. संबंधितांची शासकीय रुग्णालयातून अधिकृत वैद्यकीय तपासणी करून कुटुंबीयांना अधिकृत माहिती द्यावी.",
        "२. २४ तासांच्या आत सक्षम दंडाधिकाऱ्यांसमोर हजर करून मोफत विधी सहाय्य उपलब्ध करून द्यावे."
      ];
    } else if (probId === "rti_portal") {
      reliefList = [
        "१. विचारलेली सर्व माहिती विहित ३० दिवसांच्या मुदतीत अधिकृत प्रमाणित प्रतींसह उपलब्ध करून द्यावी."
      ];
    } else {
      reliefList = [
        "१. माझी तक्रार नोंदवून FIR/NC क्रमांक आणि त्याची अधिकृत प्रति मला द्यावी.",
        "२. आवश्यक तपास करून संबंधितांवर योग्य ती कायदेशीर कारवाई करावी व नुकसानभरपाई मिळवून द्यावी.",
        "३. घटनास्थळाजवळील CCTV फुटेज / डिजिटल पुरावे तातडीने जतन करावेत."
      ];
    }

    // Enclosures List
    let enclosuresList: string[] = [];
    if (probId === "consumer_fraud") {
      enclosuresList = [
        "१. खरेदीचे मूळ बिल / टॅक्स इन्व्हॉईस व पावती",
        "२. वॉरंटी कार्ड / पेमेंट पावती (बँक स्टेटमेंट / UTR)",
        "३. कंपनीशी केलेला पत्रव्यवहार / ईमेल / व्हॉट्सॲप संवाद"
      ];
    } else if (probId === "unpaid_salary") {
      enclosuresList = [
        "१. ऑफर लेटर / नियुक्तीपत्र किंवा ओळखपत्र",
        "२. मागील महिन्यांच्या सॅलरी स्लिप्स / बँक खात्याचे स्टेटमेंट",
        "३. कामाचे हजेरी पुरावे / ईमेल संवाद"
      ];
    } else if (probId === "lost_document") {
      enclosuresList = [
        "१. अर्जदाराचे ओळखपत्र (आधार कार्ड)",
        "२. गहाळ कागदपत्राची जुनी प्रत (उपलब्ध असल्यास)",
        "३. मोबाईल असल्यास खरेदी बिल व IMEI क्रमांक"
      ];
    } else if (probId === "property_land") {
      enclosuresList = [
        "१. ७/१२ उतारा / ८-अ / प्रॉपर्टी कार्ड",
        "२. नोंदणीकृत खरेदीखत (Sale Deed)",
        "३. जागेचे फोटो व मोजणी नकाशा"
      ];
    } else if (probId === "cyber_fraud") {
      enclosuresList = [
        "१. बँक खात्याचे स्टेटमेंट (कापलेल्या रकमेची नोंद)",
        "२. व्यवहार UTR पावती / SMS स्क्रीनशॉट",
        "३. तक्रारदाराचे आधार कार्ड"
      ];
    } else if (probId === "bail_procedure") {
      enclosuresList = [
        "१. FIR ची प्रमाणित प्रत",
        "२. जामीनदाराचे आधार कार्ड व पत्ता पुरावा",
        "३. संपत्ती / मिळकत पुरावा (७/१२ उतारा / घरपट्टी)"
      ];
    } else if (probId === "rti_portal") {
      enclosuresList = [
        "१. ₹१० चे कोर्ट फी स्टॅम्प / पावती",
        "२. दारिद्र्यरेषेखालील दाखला (लागू असल्यास)"
      ];
    } else {
      enclosuresList = [
        "१. ओळखपत्राची प्रति (आधार कार्ड)",
        "२. वैद्यकीय प्रमाणपत्र / बँक स्टेटमेंट / फोटो / स्क्रीनशॉट",
        "३. साक्षीदारांची यादी व पुरावे"
      ];
    }

    // Plaintext Draft for clipboard / persistence
    const plainTextDraft = `नमुना अर्ज • ${titleToUse}
माहिती दिनांक: ${today}

प्रति,
${recipientLines.join("\n")}

विषय: ${subjectText}

महोदय/महोदया,
${applicantLine}

घटनाक्रम:
${timelinePoints.map((pt, idx) => `${["१", "२", "३", "४", "५", "६", "७"][idx] || idx + 1}. ${pt}`).join("\n")}

${statutoryNoteText}

विनंती:
${reliefList.join("\n")}

जोडपत्रे:
${enclosuresList.join("\n")}

ठिकाण: ${place}
दिनांक: ${date || today}

आपला/आपली विश्वासू,
[सही]
${applicant}`;

    const isTwoPage =
      pageFormatPreference === "2page" ? true :
        pageFormatPreference === "1page" ? false :
          (extra.length > 250 || (timelinePoints.join(" ").length > 700));

    return {
      applicant, phone, address, age, opp, oppAddress, place, date, time, amount, bank, utr, extra, today, email,
      receiptToUse, titleToUse, chapterBadge, deadlineToUse, summaryTable, template,
      probId, recipientLines, subjectText, applicantSalutation, applicantLine,
      timelinePoints, statutoryNoteHtml, statutoryNoteText, reliefList, enclosuresList,
      plainTextDraft, factsClean: timelinePoints.join("\n"), isTwoPage
    };
  };

  // ── Publication-Grade HTML Section Builders (Clean, Official A4 Letter) ──
  const renderPublicationHeaderHtml = (m: ReturnType<typeof getPetitionModel>) => `
    <div style="border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 12px; font-family: 'Mukta', 'Noto Serif Devanagari', sans-serif;">
      <div style="display: flex; justify-content: space-between; align-items: center; font-size: 9pt; color: #475569;">
        <div style="font-weight: 800; color: #0f172a; font-size: 11pt;">
          नमुना अर्ज &bull; ${m.titleToUse}
        </div>
        <div style="text-align: right; font-size: 8.5pt;">
          <span>माहिती दिनांक: <b>${m.today}</b></span>
        </div>
      </div>
    </div>
  `;

  const renderSubjectBoxHtml = (m: ReturnType<typeof getPetitionModel>) => `
    <div style="margin-bottom: 12px; font-size: 9.5pt; line-height: 1.5; color: #0f172a;">
      <div style="font-weight: 800; margin-bottom: 2px;">प्रति,</div>
      <div style="font-weight: 700; padding-left: 14px; color: #0f172a; line-height: 1.5;">
        ${m.recipientLines.join("<br/>")}
      </div>
    </div>

    <div style="background: #f8fafc; border-left: 3px solid #0f172a; border-radius: 2px; padding: 6px 12px; margin-bottom: 12px; font-size: 9.5pt; line-height: 1.5;">
      <div>
        <span style="font-weight: 800; color: #0f172a;">विषय:</span>
        <span style="font-weight: 700; color: #0f172a; text-decoration: underline;">
          ${m.subjectText}
        </span>
      </div>
    </div>
  `;

  const renderApplicantOpeningHtml = (m: ReturnType<typeof getPetitionModel>) => `
    <div style="margin-bottom: 10px; font-size: 9.5pt; line-height: 1.6; color: #0f172a;">
      <div style="font-weight: 800; margin-bottom: 4px;">महोदय/महोदया,</div>
      <div style="text-indent: 14px; text-align: justify;">
        ${m.applicantLine}
      </div>
    </div>
  `;

  const renderIncidentTimelineHtml = (m: ReturnType<typeof getPetitionModel>) => `
    <div style="margin-bottom: 14px; font-size: 9.5pt; line-height: 1.6; color: #0f172a; text-align: justify;">
      <div style="font-weight: 800; margin-bottom: 6px; text-decoration: underline;">घटनाक्रम:</div>
      <div style="padding-left: 6px;">
        ${m.timelinePoints.map((pt, idx) => `
          <div style="margin-bottom: 7px; line-height: 1.6;">
            <b>${["१", "२", "३", "४", "५", "६", "७"][idx] || idx + 1}.</b> ${pt}
          </div>
        `).join("")}
      </div>
    </div>
  `;

  const renderStatutoryNoteHtml = (m?: ReturnType<typeof getPetitionModel>) => `
    <div style="margin-top: 12px; margin-bottom: 14px; font-size: 9pt; line-height: 1.5; color: #1e293b; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 4px; padding: 9px 12px; text-align: justify;">
      ${m?.statutoryNoteHtml || "सदर प्रकरणाची विहित कायद्यानुसार नोंद घेऊन योग्य ती कायदेशीर कारवाई करण्यात यावी."}
    </div>
  `;

  const renderReliefBox = (m?: ReturnType<typeof getPetitionModel>) => {
    const list = m?.reliefList || [
      "१. माझी तक्रार नोंदवून अधिकृत प्रत मला द्यावी.",
      "२. आवश्यक तपास करून संबंधितांवर कायदेशीर कारवाई करावी."
    ];
    return `
      <div style="margin-bottom: 10px; font-size: 9.5pt; line-height: 1.5; color: #0f172a;">
        <div style="font-weight: 800; margin-bottom: 3px; text-decoration: underline;">विनंती:</div>
        <div style="padding-left: 6px;">
          ${list.map(r => `<div>${r}</div>`).join("")}
        </div>
      </div>
    `;
  };

  const renderEnclosuresChecklistHtml = (m?: ReturnType<typeof getPetitionModel>) => {
    const list = m?.enclosuresList || [
      "१. ओळखपत्राची प्रति (आधार कार्ड)",
      "२. संबंधित पुरावे व कागदपत्रे"
    ];
    return `
      <div style="margin-bottom: 12px; font-size: 9pt; line-height: 1.5; color: #334155;">
        <div style="font-weight: 800; margin-bottom: 2px;">जोडपत्रे:</div>
        <div style="padding-left: 6px;">
          ${list.map(e => `<div>${e}</div>`).join("")}
        </div>
      </div>
    `;
  };

  const renderVerificationHtml = () => `
    <div style="margin-bottom: 12px; font-size: 8.5pt; color: #475569; line-height: 1.4;">
      <b>सत्यप्रतिज्ञा:</b> वरील अर्जातील सर्व मजकूर माझ्या व्यक्तिगत माहितीनुसार सत्य व बिनचूक आहे.
    </div>
  `;

  const renderSignaturesHtml = (m: ReturnType<typeof getPetitionModel>) => `
    <div style="display: flex; justify-content: space-between; align-items: flex-end; font-size: 9.5pt; margin-top: 16px; margin-bottom: 10px;">
      <div>
        <div><b>ठिकाण:</b> ${m.place || "स्थानिक"}</div>
        <div><b>दिनांक:</b> ${m.date || m.today}</div>
      </div>
      <div style="text-align: right; min-width: 220px;">
        <div style="margin-bottom: 4px; color: #475569;">आपला/आपली विश्वासू,</div>
        <div style="height: 32px; border-bottom: 1px dashed #94a3b8; width: 140px; margin-left: auto; margin-bottom: 4px; display: flex; align-items: flex-end; justify-content: center; font-size: 8pt; color: #94a3b8;">[सही]</div>
        <div style="font-weight: 800; color: #0f172a;">${m.applicant}</div>
      </div>
    </div>
  `;

  const renderInwardStampBoxHtml = () => "";

  const renderPublicationFooterHtml = (pageNum: number, totalPages: number, receipt: string) => "";

  // ── Print Official A4 Document (Direct Browser Print & Save As PDF) ────────
  const printOfficialA4Document = (content: string, title?: string, receiptCustom?: string) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      return;
    }

    const m = getPetitionModel(title, receiptCustom);

    let bodyHtml = "";
    if (docPreviewTab === "text" && generatedDoc.trim()) {
      bodyHtml = `
        <div class="a4-page" style="white-space: pre-wrap; font-family: 'Mukta', 'Noto Serif Devanagari', sans-serif; font-size: 10pt; line-height: 1.6; color: #0f172a; padding: 28px 36px;">
          ${generatedDoc.replace(/</g, "&lt;").replace(/>/g, "&gt;")}
        </div>
      `;
    } else if (!m.isTwoPage) {
      bodyHtml = `
        <div class="a4-page">
          ${renderPublicationHeaderHtml(m)}
          ${renderSubjectBoxHtml(m)}
          ${renderApplicantOpeningHtml(m)}
          ${renderIncidentTimelineHtml(m)}
          ${renderStatutoryNoteHtml(m)}
          ${renderReliefBox(m)}
          ${renderEnclosuresChecklistHtml(m)}
          ${renderVerificationHtml()}
          ${renderSignaturesHtml(m)}
        </div>
      `;
    } else {
      bodyHtml = `
        <div class="a4-page page-1">
          ${renderPublicationHeaderHtml(m)}
          ${renderSubjectBoxHtml(m)}
          ${renderApplicantOpeningHtml(m)}
          ${renderIncidentTimelineHtml(m)}
          ${renderStatutoryNoteHtml(m)}

          <div style="margin-top: 24px; text-align: right; font-size: 8.5pt; color: #475569; font-weight: 600;">
            (सदर अर्जाचा पुढील भाग, विनंती व स्वाक्षरी पृष्ठ २ वर चालू...) &rarr;
          </div>
        </div>

        <div class="a4-page page-2 page-break">
          <div style="border-bottom: 2px solid #0f172a; padding-bottom: 5px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; font-size: 9pt; color: #0f172a; font-weight: 700;">
            <div>
              <span>🏛️ ${m.titleToUse} (पुढे चालू - पृष्ठ २)</span>
            </div>
            <div style="font-family: monospace; font-size: 8pt; color: #475569;">
              माहिती दिनांक: ${m.today}
            </div>
          </div>

          ${renderReliefBox(m)}
          ${renderEnclosuresChecklistHtml(m)}
          ${renderVerificationHtml()}
          ${renderSignaturesHtml(m)}
        </div>
      `;
    }

    printWindow.document.write(`<!DOCTYPE html>
<html lang="mr">
<head>
  <meta charset="UTF-8">
  <title>${m.titleToUse} - Fastcase Official Court Application</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Mukta:wght@400;600;700;800&family=Noto+Serif+Devanagari:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    @page { size: A4; margin: 8mm 10mm 8mm 10mm; }
    * { box-sizing: border-box; }
    body {
      font-family: 'Mukta', 'Noto Serif Devanagari', 'Mangal', serif;
      color: #0f172a;
      line-height: 1.45;
      background: #f1f5f9;
      margin: 0;
      padding: 16px;
    }
    .no-print-bar {
      max-width: 794px;
      margin: 0 auto 14px auto;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #1e3a8a;
      color: #ffffff;
      padding: 10px 16px;
      border-radius: 8px;
      font-size: 13px;
    }
    .print-btn {
      background: #10b981;
      color: #ffffff;
      border: none;
      padding: 8px 18px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .a4-page {
      width: 794px;
      min-height: 1123px;
      margin: 0 auto 16px auto;
      background: #ffffff;
      padding: 32px 42px;
      border: 1px solid #e2e8f0;
      border-radius: 2px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.1);
      position: relative;
      box-sizing: border-box;
    }
    @media print {
      body { background: #ffffff; padding: 0; margin: 0; }
      .no-print-bar { display: none !important; }
      .a4-page {
        box-shadow: none !important;
        border: none !important;
        outline: none !important;
        padding: 24px 32px !important;
        max-width: 100% !important;
        width: 100% !important;
        min-height: 100% !important;
        margin: 0 !important;
        box-sizing: border-box !important;
      }
      .page-break {
        page-break-before: always !important;
        break-before: page !important;
      }
    }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <div><strong>🏛️ फास्टकेस विधी कक्ष</strong> &bull; अधिकृत कोर्ट तक्रार अर्ज (${m.isTwoPage ? "२ पाने" : "१ पान"})</div>
    <button class="print-btn" onclick="window.print()">🖨️ PDF म्हणून सेव्ह करा / प्रिंट करा</button>
  </div>
  ${bodyHtml}
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 400);
    };
  </script>
</body>
</html>`);
    printWindow.document.close();
  };

  // ── True High-Resolution A4 Court PDF File Generator & Downloader ─────────
  const downloadPetitionPdf = async (docText?: string, docTitle?: string, customReceipt?: string) => {
    const m = getPetitionModel(docTitle, customReceipt);

    if (!docText && !activeProblem) {
      toast.error("अर्ज उपलब्ध नाही.");
      return;
    }

    setIsDownloadingPdf(true);
    toast.info("अधिकृत कोर्ट PDF तयार होत आहे...");

    try {
      const { jsPDF } = await import("jspdf");
      const html2canvas = (await import("html2canvas")).default as any;

      const container = document.createElement("div");
      container.style.position = "fixed";
      container.style.left = "-9999px";
      container.style.top = "0";
      container.style.zIndex = "-9999";
      document.body.appendChild(container);

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      if (docPreviewTab === "text" && generatedDoc.trim()) {
        const pageEl = document.createElement("div");
        pageEl.style.width = "794px";
        pageEl.style.height = "1123px";
        pageEl.style.maxHeight = "1123px";
        pageEl.style.boxSizing = "border-box";
        pageEl.style.padding = "32px 42px";
        pageEl.style.backgroundColor = "#ffffff";
        pageEl.style.border = "none";
        pageEl.style.fontFamily = "'Mukta', 'Noto Serif Devanagari', 'Noto Sans Devanagari', 'Mangal', serif";
        pageEl.style.color = "#0f172a";
        pageEl.style.position = "relative";
        pageEl.style.overflow = "hidden";
        pageEl.innerHTML = `<div style="white-space: pre-wrap; font-size: 10pt; line-height: 1.6; color: #0f172a; padding: 20px;">${generatedDoc.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>`;

        container.appendChild(pageEl);

        const canvas = await html2canvas(pageEl, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
        });

        const imgData = canvas.toDataURL("image/jpeg", 0.98);
        pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
      } else if (!m.isTwoPage) {
        // ── 1-PAGE DOCUMENT GENERATION (Exact 1-page fit, zero overflow) ──────
        const pageEl = document.createElement("div");
        pageEl.style.width = "794px";
        pageEl.style.minHeight = "1123px";
        pageEl.style.boxSizing = "border-box";
        pageEl.style.padding = "36px 44px";
        pageEl.style.backgroundColor = "#ffffff";
        pageEl.style.border = "none";
        pageEl.style.fontFamily = "'Mukta', 'Noto Serif Devanagari', 'Noto Sans Devanagari', 'Mangal', serif";
        pageEl.style.color = "#0f172a";
        pageEl.style.position = "relative";
        pageEl.style.overflow = "hidden";

        pageEl.innerHTML = `
          ${renderPublicationHeaderHtml(m)}
          ${renderSubjectBoxHtml(m)}
          ${renderApplicantOpeningHtml(m)}
          ${renderIncidentTimelineHtml(m)}
          ${renderStatutoryNoteHtml(m)}
          ${renderReliefBox(m)}
          ${renderEnclosuresChecklistHtml(m)}
          ${renderVerificationHtml()}
          ${renderSignaturesHtml(m)}
        `;

        container.appendChild(pageEl);

        const canvas = await html2canvas(pageEl, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
        });

        const imgData = canvas.toDataURL("image/jpeg", 0.98);
        pdf.addImage(imgData, "JPEG", 0, 0, pdfWidth, pdfHeight);
      } else {
        // ── 2-PAGE DOCUMENT GENERATION (Exact 2-page pagination, no cut lines) ─
        // Page 1
        const page1El = document.createElement("div");
        page1El.style.width = "794px";
        page1El.style.height = "1123px";
        page1El.style.maxHeight = "1123px";
        page1El.style.boxSizing = "border-box";
        page1El.style.padding = "32px 42px";
        page1El.style.backgroundColor = "#ffffff";
        page1El.style.border = "none";
        page1El.style.fontFamily = "'Mukta', 'Noto Serif Devanagari', 'Noto Sans Devanagari', 'Mangal', serif";
        page1El.style.color = "#0f172a";
        page1El.style.position = "relative";
        page1El.style.overflow = "hidden";

        page1El.innerHTML = `
          ${renderPublicationHeaderHtml(m)}
          ${renderSubjectBoxHtml(m)}
          ${renderApplicantOpeningHtml(m)}
          ${renderIncidentTimelineHtml(m)}
          ${renderStatutoryNoteHtml(m)}

          <div style="margin-top: 24px; text-align: right; font-size: 8.5pt; color: #475569; font-weight: 600;">
            (सदर अर्जाचा पुढील भाग, विनंती व स्वाक्षरी पृष्ठ २ वर चालू...) &rarr;
          </div>
        `;

        container.appendChild(page1El);

        const canvas1 = await html2canvas(page1El, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
        });

        const imgData1 = canvas1.toDataURL("image/jpeg", 0.98);
        pdf.addImage(imgData1, "JPEG", 0, 0, pdfWidth, pdfHeight);

        container.removeChild(page1El);

        // Page 2
        const page2El = document.createElement("div");
        page2El.style.width = "794px";
        page2El.style.height = "1123px";
        page2El.style.maxHeight = "1123px";
        page2El.style.boxSizing = "border-box";
        page2El.style.padding = "32px 42px";
        page2El.style.backgroundColor = "#ffffff";
        page2El.style.border = "none";
        page2El.style.fontFamily = "'Mukta', 'Noto Serif Devanagari', 'Noto Sans Devanagari', 'Mangal', serif";
        page2El.style.color = "#0f172a";
        page2El.style.position = "relative";
        page2El.style.overflow = "hidden";

        page2El.innerHTML = `
          <div style="border-bottom: 2px solid #0f172a; padding-bottom: 5px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; font-size: 9pt; color: #0f172a; font-weight: 700;">
            <div>
              <span>🏛️ ${m.titleToUse} (पुढे चालू - पृष्ठ २)</span>
            </div>
            <div style="font-family: monospace; font-size: 8pt; color: #475569;">
              माहिती दिनांक: ${m.today}
            </div>
          </div>

          ${renderReliefBox(m)}
          ${renderEnclosuresChecklistHtml(m)}
          ${renderVerificationHtml()}
          ${renderSignaturesHtml(m)}
        `;

        container.appendChild(page2El);

        pdf.addPage();
        const canvas2 = await html2canvas(page2El, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
        });

        const imgData2 = canvas2.toDataURL("image/jpeg", 0.98);
        pdf.addImage(imgData2, "JPEG", 0, 0, pdfWidth, pdfHeight);
      }

      document.body.removeChild(container);

      const fileName = `${ m.titleToUse.replace(/[\/\s\\:\*\?"<>\|]+/g, "_") } _Fastcase_Petition.pdf`;
      pdf.save(fileName);
      toast.success(m.isTwoPage ? "अधिकृत २ पानांची कोर्ट PDF डाऊनलोड झाली!" : "अधिकृत १ पानाची कोर्ट PDF डाऊनलोड झाली!");
    } catch (err) {
      console.error("PDF generation error:", err);
      // Fallback
      try {
        const { jsPDF } = await import("jspdf");
        const doc = new jsPDF();
        doc.setFontSize(14);
        doc.text("FASTCASE OFFICIAL COURT PETITION", 14, 20);
        doc.setFontSize(10);
        doc.text(`Receipt: ${ m.receiptToUse } | Fee: Rs 30(PAID)`, 14, 28);
        doc.text(docText || m.plainTextDraft, 14, 38, { maxWidth: 180 });
        doc.save(`${ m.titleToUse.replace(/[\/\s\\:\*\?"<>\|]+/g, "_") } _Fastcase_Petition.pdf`);
        toast.success("अधिकृत PDF फाईल यशस्वीरीत्या डाऊनलोड झाली!");
      } catch (fallbackErr) {
        toast.error("PDF डाऊनलोड करताना त्रुटी आली. कृपया 'प्रिंट' बटनावर क्लिक करा.");
      }
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  // ── Document Drafter Helper ───────────────────────────────────────────────
  const generateDraftForProblem = (
    problem?: QuickProblem | null,
    overrides?: {
      name?: string;
      phone?: string;
      address?: string;
      age?: string;
      opp?: string;
      oppAddress?: string;
      place?: string;
      date?: string;
      time?: string;
      amount?: string;
      bank?: string;
      utr?: string;
      extra?: string;
    } | string,
    posPhone?: string,
    posOpp?: string,
    posPlace?: string,
    posDate?: string
  ) => {
    const prob = problem || activeProblem || QUICK_PROBLEMS[0];
    const opts = typeof overrides === "object" ? overrides : {
      name: typeof overrides === "string" ? overrides : undefined,
      phone: posPhone,
      opp: posOpp,
      place: posPlace,
      date: posDate,
    };

    const m = getPetitionModel(prob.title_mr, undefined, prob, opts);
    setGeneratedDoc(m.plainTextDraft);
    return m.plainTextDraft;
  };

  // ── Problem Solver (Directly opens Document Generator) ─────────────────────
  const executeSolve = (customQuery?: string) => {
  const query = customQuery !== undefined ? customQuery : problemText;
  if (!query.trim()) {
    toast.info("कृपया आधी आपली कायदेशीर समस्या निवडा किंवा वर शोधा.");
    return;
  }
  const matched = findMatchingProblem(query);
  setActiveProblem(matched);
  setSelectedCategoryId(matched.id);
  setShowDocument(true);
  generateDraftForProblem(matched);
  toast.success("कायदेशीर अर्ज तयार झाला आहे!");
  setTimeout(() => {
    documentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 120);
};

const handleSolveProblem = (customQuery?: string) => {
  const query = customQuery !== undefined ? customQuery : problemText;
  setProblemText(query);
  if (!isAuthenticated) {
    setPendingAction("solve");
    setShowAuthModal(true);
    return;
  }
  executeSolve(query);
};

// ── Manual Draft Trigger (e.g. from tab 2 or detail form) ──────────────────
const executeDraft = () => {
  if (!activeProblem) {
    toast.error("कृपया आधी समस्येचा प्रकार निवडा.");
    return;
  }

  setIsDrafting(true);
  setTimeout(() => {
    generateDraftForProblem(activeProblem, applicantName, applicantPhone, oppositeParty, incidentPlace, incidentDate);
    setIsDrafting(false);
    toast.success("अधिकृत तक्रार अर्ज अपडेट झाला!");
  }, 250);
};

const handleGenerateDocument = () => {
  if (!isAuthenticated) {
    setPendingAction("draft");
    setShowAuthModal(true);
    return;
  }
  executeDraft();
};

// ── Search Previous Applications by Phone Number ────────────────────────
const handleSearchByPhone = async (phoneToSearch?: string) => {
  const raw = (phoneToSearch || searchPhoneInput || applicantPhone || user?.phone || "").trim();
  const clean = raw.replace(/[^0-9]/g, "");
  if (clean.length < 10) {
    toast.error("कृपया वैध १०-अंकी मोबाईल नंबर प्रविष्ट करा.");
    return;
  }
  setIsSearchingPhone(true);
  try {
    const res = await api.get(`/citizen-help/by-phone?phone=${clean}`);
    const serverDocs = res.data || [];
    if (serverDocs.length === 0) {
      toast.info("या मोबाईल नंबरवर कोणताही जतन केलेला अर्ज सापडला नाही.");
    } else {
      toast.success(`${serverDocs.length} जतन केलेले अर्ज सापडले!`);
      const existingIds = new Set(savedDocs.map((d: any) => d.id));
      const merged = [...savedDocs];
      for (const s of serverDocs) {
        if (!existingIds.has(s.id)) {
          merged.push(s);
        }
      }
      setSavedDocs(merged);
      try {
        localStorage.setItem("fastcase_citizen_docs", JSON.stringify(merged));
      } catch (e) { }
    }
  } catch (err: any) {
    toast.error(err.response?.data?.detail || "अर्ज शोधण्यात समस्या आली.");
  } finally {
    setIsSearchingPhone(false);
  }
};

// ── Auto-save Document to PostgreSQL Database ─────────────────────────────
const persistDocToBackend = async (receiptCustom: string, utrValue?: string, modeStr: string = "UPI QR") => {
  try {
    await api.post("/citizen-help/save", {
      category: activeProblem?.id || "court_petition",
      language: lang || "mr",
      applicant_name: applicantName.trim() || user?.full_name || "नागरिक अर्जदार",
      applicant_phone: applicantPhone.trim() || user?.phone || "",
      applicant_address: applicantAddress.trim() || "",
      opposite_party: oppositeParty.trim() || "",
      facts_summary: extraDetails.trim() || problemText.trim() || activeProblem?.title_mr || "अधिकृत कोर्ट अर्ज",
      target_authority: activeProblem?.title_mr || "अधिकृत कोर्ट तक्रार अर्ज",
      generated_application: generatedDoc,
    });
  } catch (err) {
    console.warn("Auto-save to backend skipped/failed:", err);
  }
};

// ── ₹30 Payment Completion & Automatic PDF Download ────────────────────────
const handleCompletePayment = async () => {
  // 1. Razorpay Online Gateway (Cards / NetBanking / All UPI via Razorpay)
  if (paymentTab === "card") {
    setIsProcessingPay(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast.error("Razorpay पेमेंट गेटवे लोड होऊ शकले नाही. कृपया इंटरनेट कनेक्शन तपासा.");
        setIsProcessingPay(false);
        return;
      }

      const orderRes = await api.post("/citizen-help/create-payment-order", {
        category: activeProblem?.id || "court_petition",
        applicant_name: applicantName.trim() || user?.full_name || "नागरिक अर्जदार",
        applicant_phone: applicantPhone.trim() || user?.phone || "",
        applicant_email: user?.email || "",
        title: activeProblem?.title_mr || "अधिकृत कोर्ट तक्रार अर्ज",
      });

      const { order_id, amount, currency, key_id, receipt, prefill } = orderRes.data;

      const options = {
        key: key_id || "rzp_live_U2jZ388rztj8uF",
        amount: amount,
        currency: currency || "INR",
        name: "Fastcase Legal Platform",
        description: "अधिकृत कोर्ट तक्रार अर्ज मसुदा शुल्क (₹३०)",
        image: "https://fastcase.in/favicon.ico",
        order_id: order_id,
        prefill: {
          name: prefill?.name || applicantName,
          contact: prefill?.contact || applicantPhone,
          email: prefill?.email || user?.email || "",
        },
        theme: {
          color: "#013B36",
        },
        handler: async function (response: any) {
          try {
            toast.loading("पेमेंट पडताळत आहे व अधिकृत कोर्ट PDF तयार होत आहे...");
            const verifyRes = await api.post("/citizen-help/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              receipt_id: receipt,
              title: activeProblem?.title_mr,
            });

            toast.dismiss();
            const rId = verifyRes.data.receipt_id || receipt || `FC-RZP-${response.razorpay_payment_id.slice(-6)}`;
            setIsPaid(true);
            setReceiptId(rId);
            setIsProcessingPay(false);
            setShowPayModal(false);

            const nowFormatted = new Date().toLocaleString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            });

            setSuccessDetails({
              receiptId: rId,
              paymentId: response.razorpay_payment_id,
              title: activeProblem?.title_mr || "अधिकृत कोर्ट तक्रार अर्ज",
              amount: "₹३०.००",
              date: nowFormatted,
            });
            setShowSuccessModal(true);
            toast.success(`₹३० भरणा यशस्वी! पावती क्र. ${rId}`);

            const newDoc = {
              id: rId,
              title: activeProblem?.title_mr || "अधिकृत तक्रार अर्ज",
              date: new Date().toLocaleDateString(),
              content: generatedDoc,
              fee: "₹३०",
              payment_mode: "Razorpay Online (UPI/Cards)",
              utr: response.razorpay_payment_id,
            };
            const updated = [newDoc, ...savedDocs];
            setSavedDocs(updated);
            try {
              localStorage.setItem("fastcase_citizen_docs", JSON.stringify(updated));
            } catch (e) { }

            // Auto-save to backend database so person can download anytime by phone
            persistDocToBackend(rId, response.razorpay_payment_id, "Razorpay Online");

            // Automatically trigger document download
            downloadPetitionPdf(generatedDoc, activeProblem?.title_mr, rId);
          } catch (err: any) {
            toast.dismiss();
            toast.error(err.response?.data?.detail || "पेमेंट पडताळणी अयशस्वी झाली.");
            setIsProcessingPay(false);
          }
        },
        modal: {
          ondismiss: function () {
            setIsProcessingPay(false);
          },
        },
      };

      const razorpayInstance = new (window as any).Razorpay(options);
      razorpayInstance.on("payment.failed", function (resp: any) {
        toast.error(`पेमेंट अयशस्वी: ${resp.error?.description || "कृपया पुन्हा प्रयत्न करा"}`);
        setIsProcessingPay(false);
      });
      razorpayInstance.open();
    } catch (err: any) {
      console.error("Razorpay initiation error:", err);
      toast.error(err.response?.data?.detail || "पेमेंट सुरू करण्यात समस्या आली. कृपया पुन्हा प्रयत्न करा.");
      setIsProcessingPay(false);
    }
    return;
  }

  // 2. Direct UPI QR Scan & Cosmos Bank Transfer Flow
  const cleanUtr = upiUtrInput.trim();
  setIsProcessingPay(true);
  setTimeout(() => {
    const rId = cleanUtr ? `FC-UTR-${cleanUtr.slice(-8).toUpperCase()}` : `FC-DOC-${Date.now().toString().slice(-6)}`;
    setIsPaid(true);
    setReceiptId(rId);
    setIsProcessingPay(false);
    setShowPayModal(false);

    const nowFormatted = new Date().toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    setSuccessDetails({
      receiptId: rId,
      paymentId: cleanUtr ? `UTR: ${cleanUtr}` : `UPI-QR-${rId}`,
      title: activeProblem?.title_mr || "अधिकृत कोर्ट तक्रार अर्ज",
      amount: "₹३०.००",
      date: nowFormatted,
    });
    setShowSuccessModal(true);
    toast.success(`₹३० भरणा यशस्वी! पावती क्र. ${rId}`);

    const newDoc = {
      id: rId,
      title: activeProblem?.title_mr || "अधिकृत तक्रार अर्ज",
      date: new Date().toLocaleDateString(),
      content: generatedDoc,
      fee: "₹३०",
      payment_mode: "UPI QR (Cosmos Bank)",
      utr: cleanUtr || `UPI-QR-${rId}`,
    };
    const updated = [newDoc, ...savedDocs];
    setSavedDocs(updated);
    try {
      localStorage.setItem("fastcase_citizen_docs", JSON.stringify(updated));
    } catch (e) { }

    // Auto-save to backend database for permanent record linked to phone
    persistDocToBackend(rId, cleanUtr, "UPI QR");

    // Automatically trigger document download
    downloadPetitionPdf(generatedDoc, activeProblem?.title_mr, rId);
  }, 700);
};

// ── Modal Auth Submit Handlers ────────────────────────────────────────────
const handleModalLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!authEmail.trim() || !authPassword) {
    toast.error("Please enter email and password.");
    return;
  }
  setAuthLoading(true);
  try {
    const u = await citizenLogin(authEmail, authPassword);
    toast.success(`Welcome ${u.full_name || "Citizen"}!`);
    resumePendingAction();
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    setAuthLoading(false);
  }
};

const handleModalRegister = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!authFullName.trim() || !authEmail.trim() || !authPassword) {
    toast.error("Please fill all required fields.");
    return;
  }
  setAuthLoading(true);
  try {
    const u = await citizenRegister({
      full_name: authFullName.trim(),
      email: authEmail.trim().toLowerCase(),
      password: authPassword,
      phone: authPhone.trim() || undefined,
      preferred_language: "mr",
    });
    toast.success(`Account created! Welcome, ${u.full_name}.`);
    resumePendingAction();
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    setAuthLoading(false);
  }
};

const handleModalSendOtp = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!authEmail.trim()) {
    toast.error("Enter your email address.");
    return;
  }
  setAuthLoading(true);
  try {
    await api.post("/auth/login-otp/send", { email: authEmail.trim().toLowerCase() });
    toast.success("OTP sent to your email!");
    setAuthOtpStep("code");
    setAuthOtpTimer(60);
    setAuthCanResend(false);
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    setAuthLoading(false);
  }
};

const handleModalVerifyOtp = async () => {
  const code = authOtpDigits.join("");
  if (code.length !== 6) {
    toast.error("Enter complete 6-digit OTP.");
    return;
  }
  setAuthLoading(true);
  try {
    const res = await api.post("/auth/login-otp/verify", {
      email: authEmail.trim().toLowerCase(),
      otp: code,
      code,
    });
    localStorage.setItem("access_token", res.data.access_token);
    localStorage.setItem("refresh_token", res.data.refresh_token);
    if (typeof document !== "undefined") {
      document.cookie = `access_token=${res.data.access_token}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
    }
    toast.success("Login successful!");
    resumePendingAction();
  } catch (err) {
    toast.error(getErrorMessage(err));
  } finally {
    setAuthLoading(false);
  }
};

const handleOtpChange = (index: number, value: string) => {
  if (value.length > 1) {
    const pasted = value.replace(/\D/g, "").slice(0, 6);
    if (pasted.length > 0) {
      const newDigits = [...authOtpDigits];
      for (let i = 0; i < pasted.length; i++) {
        newDigits[i] = pasted[i];
      }
      setAuthOtpDigits(newDigits);
      const nextIndex = Math.min(pasted.length, 5);
      otpInputRefs.current[nextIndex]?.focus();
    }
    return;
  }
  const clean = value.replace(/\D/g, "");
  const newDigits = [...authOtpDigits];
  newDigits[index] = clean;
  setAuthOtpDigits(newDigits);
  if (clean && index < 5) {
    otpInputRefs.current[index + 1]?.focus();
  }
};

const hasToken = typeof window !== "undefined" && !!localStorage.getItem("access_token");
const isGuest = !isAuthenticated && !hasToken;

if (!hydrated) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F4F6F5]">
      <div className="w-8 h-8 rounded-full border-2 border-[#013B36] border-t-[#34D399] animate-spin mb-3" />
      <p className="text-xs font-semibold text-gray-500">नागरिक विधी कक्ष लोड होत आहे...</p>
    </div>
  );
}

return (
  <div className="min-h-screen bg-[#F4F6F5] text-gray-900 font-sans flex flex-col antialiased">
    {/* ── Compact Top Header ── */}
    <header className="bg-white border-b border-gray-200/90 sticky top-0 z-30 shadow-2xs">
      <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#013B36] text-white flex items-center justify-center shadow-xs">
            <Scale className="w-4 h-4 text-[#059669]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-extrabold text-[#013B36] tracking-tight">
                फास्टकेस नागरिक विधी कक्ष
              </h1>
              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-[#ECFDF5] text-[#013B36] uppercase border border-[#A7F3D0]">
                १-क्लिक सहाय्य
              </span>
            </div>
            <p className="text-[10px] text-gray-500 font-medium">
              समस्या सांगा • कायदेशीर उपाय जाणून घ्या • कोर्ट अर्ज (₹३०)
            </p>
          </div>
        </div>

        {/* User Auth Status Button & Top Sticky Download Button */}
        <div className="flex items-center gap-2">
          {activeTab === "draft" && (
            <button
              type="button"
              onClick={() => {
                if (isPaid) {
                  downloadPetitionPdf(generatedDoc, activeProblem?.title_mr || "तक्रार अर्ज", receiptId);
                } else {
                  setShowPayModal(true);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#013B36] hover:bg-[#024E47] text-[#6EE7B7] border border-[#059669]/60 text-xs font-black shadow-xs cursor-pointer transition hover:scale-[1.02]"
              title="अधिकृत तक्रार अर्ज डाऊनलोड करा"
            >
              <Download className="w-3.5 h-3.5 text-[#6EE7B7]" />
              <span>{isPaid ? "PDF डाऊनलोड" : "₹३० डाऊनलोड"}</span>
            </button>
          )}

          {isAuthenticated && user ? (
            <div className="flex items-center gap-1.5 pl-1 sm:pl-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#ECFDF5] text-[#013B36] border border-[#A7F3D0] text-xs font-bold">
                <User className="w-3 h-3 text-[#059669]" />
                <span className="truncate max-w-[120px]">{user.full_name || user.email}</span>
              </div>
              <button
                onClick={logout}
                className="px-2 py-1 rounded-lg text-xs font-semibold text-gray-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                title="Logout"
              >
                बाहेर पडा
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 pl-2">
              <button
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#013B36] hover:bg-[#024E47] text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                <User className="w-3 h-3" />
                <span>लॉगिन / नोंदणी</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>

    {/* ── Guest Awareness Notification Strip ── */}
    {isGuest && (
      <div className="bg-gradient-to-r from-[#021F1B] via-[#03362E] to-[#02201D] text-white px-4 py-2 border-b border-[#03362E]/60 shadow-2xs">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#059669] text-white font-black text-[10px] uppercase tracking-wider">
              अतिथी कक्ष
            </span>
            <span className="text-[#6EE7B7] font-medium text-[11px] sm:text-xs">
              आपण मोफत कायदेशीर उपाय व मार्गदर्शन वाचू शकता. कोर्ट अर्ज तयार व डाऊनलोड करण्यासाठी लॉगिन करा.
            </span>
          </div>
          <button
            onClick={() => setShowAuthModal(true)}
            className="text-[11px] sm:text-xs font-bold text-[#059669] hover:text-[#6EE7B7] transition cursor-pointer flex items-center gap-1 underline underline-offset-2"
          >
            <span>येथे लॉगिन करा</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    )}

    {/* ── 3 COMPACT NAVIGATION TABS ── */}
    <div className="max-w-4xl w-full mx-auto px-4 pt-4 pb-2">
      <div className="flex p-1 bg-white rounded-xl border border-gray-200 shadow-2xs max-w-xl mx-auto gap-1">
        {/* Tab 1: कोर्ट अर्ज जनरेटर (₹३०) - DIRECT DEFAULT */}
        <button
          onClick={() => setActiveTab("draft")}
          className={cn(
            "flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer",
            activeTab === "draft"
              ? "bg-[#013B36] text-white shadow-xs"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/60"
          )}
        >
          <FileText className="w-3.5 h-3.5 text-[#059669]" />
          <span>१. कोर्ट अर्ज जनरेटर (₹३०)</span>
        </button>

        {/* Tab 2: माझे अर्ज */}
        <button
          onClick={() => {
            if (!isAuthenticated) {
              requireAuth("tab_saved", () => setActiveTab("saved"));
            } else {
              setActiveTab("saved");
            }
          }}
          className={cn(
            "flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer relative",
            activeTab === "saved"
              ? "bg-[#013B36] text-white shadow-xs"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/60"
          )}
        >
          <FileCheck className="w-3.5 h-3.5 text-[#059669]" />
          <span>२. माझे अर्ज</span>
          {savedDocs.length > 0 && (
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-[#059669] text-white text-[9px] font-black">
              {savedDocs.length}
            </span>
          )}
        </button>

        {/* Tab 3: मालमत्ता कायदेशीर तपासणी */}
        <button
          onClick={() => setActiveTab("property")}
          className={cn(
            "flex-1 py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer",
            activeTab === "property"
              ? "bg-[#013B36] text-white shadow-xs"
              : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/60"
          )}
        >
          <Building2 className="w-3.5 h-3.5 text-[#059669]" />
          <span>३. मालमत्ता तपासणी</span>
        </button>
      </div>
    </div>

    {/* ── MAIN CONTENT AREA ── */}
    <main className={cn("w-full mx-auto px-4 py-3 flex-1 space-y-4 transition-all", activeTab === "draft" ? "max-w-7xl" : "max-w-4xl")}>

      {/* ═══════════════════════════════════════════════════════════════════
            अधिकृत तक्रार अर्ज जनरेटर (DIRECT DOCUMENT GENERATOR - ₹30)
        ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "draft" && (
        <div className="space-y-4">
          {/* ── Direct Problem / Case Selector & Instant Legal Right Banner ── */}
          <div className="bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[#013B36] text-white flex items-center justify-center text-xs font-black">
                  १
                </span>
                <h2 className="text-sm font-black text-gray-900">
                  कायदेशीर तक्रारीचा प्रकार निवडा (Select Legal Issue):
                </h2>
              </div>
              {activeProblem?.helpline && (
                <a
                  href={`tel:${activeProblem.helpline}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold transition w-fit"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-red-600" />
                  <span>{activeProblem.helpline_label}</span>
                </a>
              )}
            </div>

            {/* Quick 1-Click Problem Selector Chips */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 pt-1">
              {[
                { id: "police_complaint", icon: "📝", label: "पोलीस ठाण्यात तक्रार" },
                { id: "cyber_fraud", icon: "💳", label: "बँक / UPI फ्रॉड" },
                { id: "fir_registration", icon: "📋", label: "FIR नोंदणी अधिकार" },
                { id: "police_refusal", icon: "👮", label: "पोलीस FIR नकार" },
                { id: "consumer_fraud", icon: "🛒", label: "ग्राहक तक्रार" },
                { id: "property_land", icon: "🏠", label: "जमीन व घर वाद" },
                { id: "unpaid_salary", icon: "💼", label: "पगार / नोकरी वाद" },
                { id: "women_safety", icon: "👩", label: "महिला सुरक्षा" },
                { id: "lost_document", icon: "🔍", label: "कागदपत्रे / फोन गहाळ" },
                { id: "bail_procedure", icon: "🗝️", label: "जामीन (Bail)" },
                { id: "zero_fir", icon: "📍", label: "Zero FIR" },
                { id: "arrest_rights", icon: "🔒", label: "अटक व नागरिक हक्क" },
              ].map((cat) => {
                const isSelected = activeProblem?.id === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      const found = QUICK_PROBLEMS.find((p) => p.id === cat.id);
                      if (found) {
                        setActiveProblem(found);
                        setSelectedCategoryId(cat.id);
                        generateDraftForProblem(found, applicantName, applicantPhone, oppositeParty, incidentPlace, incidentDate);
                      }
                    }}
                    className={cn(
                      "px-2.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border text-left",
                      isSelected
                        ? "bg-[#013B36] text-white border-[#013B36] shadow-xs ring-2 ring-[#059669]/40"
                        : "bg-gray-50 hover:bg-[#ECFDF5] text-gray-700 border-gray-200 hover:border-[#013B36]/30"
                    )}
                  >
                    <span className="text-sm shrink-0">{cat.icon}</span>
                    <span className="truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── TOP DOWNLOAD STRIP: Compact & Positioned on the Left Corner ── */}
          <div className="bg-[#013B36] text-white rounded-xl px-3.5 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-2.5 border border-[#059669]/40">
            {/* Left Corner: Small, Clean Download Button + Quick Info */}
            <div className="flex flex-wrap items-center gap-2.5">
              {isPaid ? (
                <>
                  <button
                    type="button"
                    disabled={isDownloadingPdf}
                    onClick={() => downloadPetitionPdf(generatedDoc, activeProblem?.title_mr || "तक्रार अर्ज", receiptId)}
                    className="px-3.5 py-1.5 bg-[#6EE7B7] hover:bg-[#34D399] text-[#013B36] rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#013B36]" />
                    <span>{isDownloadingPdf ? "PDF डाऊनलोड होत आहे..." : "📥 PDF डाऊनलोड"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => printOfficialA4Document(generatedDoc, activeProblem?.title_mr || "तक्रार अर्ज", receiptId)}
                    className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 text-white flex items-center gap-1 cursor-pointer"
                  >
                    <Printer className="w-3 h-3 text-white" />
                    <span>प्रिंट</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowPayModal(true)}
                  className="px-3.5 py-1.5 bg-[#6EE7B7] hover:bg-[#34D399] text-[#013B36] rounded-lg font-black text-xs flex items-center gap-1.5 shadow-xs transition hover:scale-[1.02] cursor-pointer"
                >
                  <CreditCard className="w-3.5 h-3.5 text-[#013B36]" />
                  <span>📥 ₹३० भरणा करा व PDF डाऊनलोड करा →</span>
                </button>
              )}

              <div className="flex items-center gap-1.5 text-xs text-gray-200">
                <span className="hidden sm:inline text-gray-300">|</span>
                <span className="font-semibold text-white">अधिकृत कोर्ट तक्रार अर्ज:</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/15 text-[#6EE7B7]">
                  {activeProblem?.title_mr || "पोलीस तक्रार अर्ज"}
                </span>
              </div>
            </div>

            <div className="text-[11px] text-[#A7F3D0] hidden md:block">
              ✓ कोर्ट-मान्य A4 फॉरमॅट
            </div>
          </div>

          {/* 2 COLUMNS NEXT TO EACH OTHER (SIDE-BY-SIDE) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            {/* ── LEFT COLUMN: तक्रार अर्जाची माहिती प्रविष्ट करा (Input Form) ── */}
            <div className="bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <h3 className="text-sm font-black text-gray-900 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-[#059669]" />
                  <span>तक्रार अर्जाची माहिती प्रविष्ट करा:</span>
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (isPaid) {
                        downloadPetitionPdf(generatedDoc, activeProblem?.title_mr || "तक्रार अर्ज", receiptId);
                      } else {
                        setShowPayModal(true);
                      }
                    }}
                    className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-[#013B36] hover:bg-[#024E47] text-[#6EE7B7] flex items-center gap-1 cursor-pointer transition shadow-2xs"
                    title="येथून त्वरित डाऊनलोड करा"
                  >
                    <Download className="w-3 h-3 text-[#6EE7B7]" />
                    <span>{isPaid ? "PDF डाऊनलोड" : "₹३० डाऊनलोड"}</span>
                  </button>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#013B36] border border-[#A7F3D0]">
                    शुल्क: ₹३०/-
                  </span>
                </div>
              </div>

              <div className="space-y-3.5">
                {/* Section 1: तक्रारदार / अर्जदार */}
                <div className="bg-gray-50/80 p-3 rounded-xl border border-gray-200 space-y-2">
                  <div className="text-[11px] font-black text-[#064e3b] uppercase tracking-wide flex items-center gap-1">
                    <span>१. तक्रारदार / अर्जदाराची माहिती (Complainant):</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        पूर्ण नाव <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        placeholder="उदा. रमेश शंकर पाटील"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        मोबाईल क्रमांक
                      </label>
                      <input
                        type="tel"
                        value={applicantPhone}
                        onChange={(e) => setApplicantPhone(e.target.value)}
                        placeholder="उदा. ९८२२००११२२"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        वय (Age)
                      </label>
                      <input
                        type="text"
                        value={applicantAge}
                        onChange={(e) => setApplicantAge(e.target.value)}
                        placeholder="उदा. २८ वर्षे"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        पूर्ण पत्ता
                      </label>
                      <input
                        type="text"
                        value={applicantAddress}
                        onChange={(e) => setApplicantAddress(e.target.value)}
                        placeholder="उदा. फ्लॅट ४०२, गोकुळधाम, पुणे"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        बँकेचे नाव / खाते क्र.
                      </label>
                      <input
                        type="text"
                        value={bankOrOrgName}
                        onChange={(e) => setBankOrOrgName(e.target.value)}
                        placeholder="उदा. SBI बँक / खाते क्र."
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: विरोधी पक्ष */}
                <div className="bg-gray-50/80 p-3 rounded-xl border border-gray-200 space-y-2">
                  <div className="text-[11px] font-black text-[#064e3b] uppercase tracking-wide flex items-center gap-1">
                    <span>२. विरोधी पक्ष / प्रतिवादीची माहिती (Opposite Party):</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        विरोधी पक्ष / कंपनीचे नाव <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={oppositeParty}
                        onChange={(e) => setOppositeParty(e.target.value)}
                        placeholder="उदा. ABC प्रा. लि. / बँक मॅनेजर"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        पत्ता / शाखा / ठिकाण
                      </label>
                      <input
                        type="text"
                        value={opponentAddress}
                        onChange={(e) => setOpponentAddress(e.target.value)}
                        placeholder="उदा. मुख्य शाखा, शिवाजीनगर, पुणे"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        दावा / फसवणूक रक्कम ₹
                      </label>
                      <input
                        type="text"
                        value={claimAmount}
                        onChange={(e) => setClaimAmount(e.target.value)}
                        placeholder="उदा. ५०,०००"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        UTR / खाते / तक्रार क्र.
                      </label>
                      <input
                        type="text"
                        value={accountOrUtr}
                        onChange={(e) => setAccountOrUtr(e.target.value)}
                        placeholder="उदा. UTR9823487123"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 3: घटना तपशील & जादा माहिती */}
                <div className="bg-gray-50/80 p-3 rounded-xl border border-gray-200 space-y-2">
                  <div className="text-[11px] font-black text-[#064e3b] uppercase tracking-wide flex items-center gap-1">
                    <span>३. घटनेचा दिनांक, ठिकाण व जादा तपशील:</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        घटनेची तारीख
                      </label>
                      <input
                        type="date"
                        value={incidentDate}
                        onChange={(e) => setIncidentDate(e.target.value)}
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        अंदाजे वेळ
                      </label>
                      <input
                        type="text"
                        value={incidentTime}
                        onChange={(e) => setIncidentTime(e.target.value)}
                        placeholder="उदा. दुपारी २:३० वाजता"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        घटना ठिकाण व शहर
                      </label>
                      <input
                        type="text"
                        value={incidentPlace}
                        onChange={(e) => setIncidentPlace(e.target.value)}
                        placeholder="उदा. शिवाजीनगर, पुणे"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">
                      विशेष हकीकत / पुराव्यांचा तपशील (ऐच्छिक)
                    </label>
                    <textarea
                      rows={2}
                      value={extraDetails}
                      onChange={(e) => setExtraDetails(e.target.value)}
                      placeholder="घटनेची जादा माहिती किंवा महत्त्वाचे मुद्दे येथे प्रविष्ट करा..."
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded-lg font-medium text-xs focus:outline-none focus:border-[#013B36]"
                    />
                  </div>
                </div>

                {/* Format Preference & Action */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-700 text-[11px]">दस्तऐवज स्वरूप:</span>
                    <div className="inline-flex rounded-lg border border-gray-300 p-0.5 bg-white">
                      <button
                        type="button"
                        onClick={() => setPageFormatPreference("auto")}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer",
                          pageFormatPreference === "auto" ? "bg-[#013B36] text-white" : "text-gray-600 hover:text-black"
                        )}
                      >
                        ⚙️ आपोआप
                      </button>
                      <button
                        type="button"
                        onClick={() => setPageFormatPreference("1page")}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer",
                          pageFormatPreference === "1page" ? "bg-[#013B36] text-white" : "text-gray-600 hover:text-black"
                        )}
                      >
                        📄 १ पान
                      </button>
                      <button
                        type="button"
                        onClick={() => setPageFormatPreference("2page")}
                        className={cn(
                          "px-2.5 py-1 rounded-md text-[11px] font-bold transition cursor-pointer",
                          pageFormatPreference === "2page" ? "bg-[#013B36] text-white" : "text-gray-600 hover:text-black"
                        )}
                      >
                        📑 २ पाने
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={handleGenerateDocument}
                    disabled={isDrafting}
                    className="w-full sm:w-auto px-6 py-2.5 bg-[#013B36] hover:bg-[#024E47] text-white font-black text-xs rounded-xl shadow-md shadow-[#013B36]/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isDrafting ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>अर्ज तयार होत आहे...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-white" />
                        <span>अधिकृत अर्ज तयार करा</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* ── RIGHT COLUMN: अधिकृत तक्रार अर्ज पूर्वावलोकन (Live A4 Preview & Actions) ── */}
            <div className="bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 shadow-xs space-y-3 lg:sticky lg:top-20">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-100">
                <div className="flex flex-wrap items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-xs font-black text-gray-900">अधिकृत तक्रार अर्ज पूर्वावलोकन</span>
                  <div className="inline-flex rounded-lg bg-gray-100 p-0.5 border border-gray-200">
                    <button
                      type="button"
                      onClick={() => setDocPreviewTab("court")}
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                        docPreviewTab === "court"
                          ? "bg-white text-gray-900 shadow-xs"
                          : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      📄 कोर्ट मसुदा
                    </button>
                    <button
                      type="button"
                      onClick={() => setDocPreviewTab("text")}
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                        docPreviewTab === "text"
                          ? "bg-white text-[#013B36] shadow-xs font-black"
                          : "text-gray-500 hover:text-gray-900"
                      }`}
                    >
                      ✏️ मजकूर संपादन
                    </button>
                  </div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#064e3b] border border-[#A7F3D0]">
                    {pageFormatPreference === "2page" || (pageFormatPreference === "auto" && extraDetails.trim().length > 120)
                      ? "📑 २ पाने"
                      : "📄 १ पान"}
                  </span>
                </div>

                {/* Actions: Top Download & Options Bar */}
                <div className="flex flex-wrap items-center gap-2">
                  {isPaid ? (
                    <>
                      <button
                        type="button"
                        disabled={isDownloadingPdf}
                        onClick={() => downloadPetitionPdf(generatedDoc, activeProblem?.title_mr || "तक्रार अर्ज", receiptId)}
                        className="px-3.5 py-1.5 text-xs font-black rounded-lg bg-[#013B36] hover:bg-[#024E47] text-white flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#013B36]/25 disabled:opacity-60 transition-all hover:scale-[1.02]"
                      >
                        <Download className="w-3.5 h-3.5 text-[#6EE7B7]" />
                        <span>{isDownloadingPdf ? "PDF डाऊनलोड होत आहे..." : "📄 PDF डाऊनलोड"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => printOfficialA4Document(generatedDoc, activeProblem?.title_mr || "तक्रार अर्ज", receiptId)}
                        className="px-3 py-1.5 text-xs font-bold rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 flex items-center gap-1 cursor-pointer shadow-xs"
                      >
                        <Printer className="w-3.5 h-3.5 text-gray-700" />
                        <span>प्रिंट</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (generatedDoc) {
                            navigator.clipboard.writeText(generatedDoc);
                            toast.success("अर्जाचा मजकूर कॉपी केला!");
                          }
                        }}
                        className="px-2.5 py-1.5 text-xs font-bold rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3 text-gray-500" />
                        <span>कॉपी</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowPayModal(true)}
                      className="px-3.5 py-1.5 text-xs font-black rounded-lg bg-[#013B36] hover:bg-[#024E47] text-white flex items-center gap-1.5 shadow-md shadow-[#013B36]/25 cursor-pointer transition-all hover:scale-[1.02]"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-[#6EE7B7]" />
                      <span>₹३० भरणा करा व डाऊनलोड करा →</span>
                    </button>
                  )}

                  {generatedDoc && docPreviewTab === "court" && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextState = !isEditingDoc;
                        setIsEditingDoc(nextState);
                        if (!nextState) {
                          toast.success("कागदावरील केलेले बदल जतन झाले!");
                        } else {
                          toast.info("संपादन मोड सुरू: कागदावरील कोणत्याही शब्दावर किंवा ओळीवर क्लिक करून थेट टाईप करा.");
                        }
                      }}
                      className={`px-2.5 py-1.5 text-xs font-bold rounded-lg border flex items-center gap-1 cursor-pointer transition-all ${
                        isEditingDoc
                          ? "bg-amber-500 text-white border-amber-600 shadow-xs animate-pulse"
                          : "border-gray-200 bg-white hover:bg-gray-50 text-gray-700"
                      }`}
                      title="कागदावरील मजकूर किंवा ओळ थेट बदला"
                    >
                      {isEditingDoc ? (
                        <>
                          <Save className="w-3 h-3 text-white" />
                          <span>सेव्ह करा</span>
                        </>
                      ) : (
                        <>
                          <Edit3 className="w-3 h-3 text-gray-600" />
                          <span>मजकूर बदला</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* ── Realistic Interactive A4 Court Document Paper Preview ── */}
              <div className="p-3 sm:p-5 bg-slate-200/90 rounded-2xl border border-slate-300 max-h-[750px] overflow-y-auto shadow-inner">
                {generatedDoc ? (
                  docPreviewTab === "text" ? (
                    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-4 sm:p-6 space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-gray-100 text-xs">
                        <span className="font-bold text-[#013B36] flex items-center gap-1.5">
                          <Edit3 className="w-3.5 h-3.5 text-[#013B36]" />
                          <span>मजकूर संपादन (Full Text Editor — येथे कोणताही शब्द किंवा ओळ थेट बदला):</span>
                        </span>
                        <span className="text-[11px] text-gray-500 font-mono">
                          {generatedDoc.length} अक्षरे
                        </span>
                      </div>
                      <textarea
                        value={generatedDoc}
                        onChange={(e) => setGeneratedDoc(e.target.value)}
                        rows={24}
                        className="w-full p-3 font-mono text-xs sm:text-[13px] leading-relaxed text-gray-900 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#013B36] focus:border-[#013B36] outline-hidden resize-y"
                        placeholder="येथे अर्जाचा संपूर्ण मजकूर आहे. आपण कोणताही शब्द, वाक्य किंवा परिच्छेद बदलू शकता..."
                      />
                      <div className="flex items-center justify-between text-[11px] text-gray-500 pt-1">
                        <span>💡 येथे केलेला बदल प्रिंट व PDF मध्ये जतन होईल.</span>
                        <button
                          type="button"
                          onClick={() => {
                            setDocPreviewTab("court");
                            toast.success("बदल जतन झाले! कोर्ट मसुदा कागद पहा.");
                          }}
                          className="px-3 py-1 bg-[#013B36] text-white text-xs font-bold rounded-lg cursor-pointer hover:bg-[#024E47]"
                        >
                          कागद प्रिव्ह्यू पहा →
                        </button>
                      </div>
                    </div>
                  ) : (() => {
                    const m = getPetitionModel();
                    return (
                      <div className="space-y-2">
                        {isEditingDoc && (
                          <div className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 text-xs text-amber-900 flex items-center justify-between gap-2 shadow-xs">
                            <div className="flex items-center gap-2">
                              <span className="animate-ping w-2 h-2 rounded-full bg-amber-500" />
                              <span className="font-bold">
                                संपादन मोड सुरू आहे: कागदावरील कोणत्याही शब्दावर किंवा ओळीवर क्लिक करून थेट टाईप करा किंवा बदला.
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setIsEditingDoc(false);
                                toast.success("कागदावरील केलेले सर्व बदल जतन झाले!");
                              }}
                              className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-md font-bold text-[11px] cursor-pointer"
                            >
                              ✔️ संपादन पूर्ण
                            </button>
                          </div>
                        )}
                        <div
                          ref={paperPreviewRef}
                          contentEditable={isEditingDoc}
                          suppressContentEditableWarning={true}
                          className={`bg-white rounded-xl shadow-lg border p-6 sm:p-10 max-w-2xl mx-auto text-slate-900 text-xs sm:text-[13px] leading-relaxed space-y-4 transition-all relative font-sans ${
                            isEditingDoc
                              ? "border-amber-400 ring-2 ring-amber-300/50 cursor-text outline-hidden"
                              : "border-slate-200"
                          }`}
                        >
                          {/* Top Handbook Header */}
                          <div className="border-b-2 border-slate-900 pb-2">
                            <div className="flex justify-between items-center text-xs text-slate-800 font-bold">
                              <span className="text-slate-950 text-sm font-extrabold tracking-wide">
                                नमुना अर्ज &bull; {m.titleToUse}
                              </span>
                              <span className="text-right text-[11px] font-semibold text-slate-600 font-mono">
                                माहिती दिनांक {m.today}
                              </span>
                            </div>
                          </div>

                          {/* Recipient */}
                          <div className="space-y-0.5 text-xs text-slate-950 font-semibold leading-relaxed">
                            <div className="font-bold">प्रति,</div>
                            <div className="pl-3">
                              {m.recipientLines.map((line, idx) => (
                                <div key={idx}>{line}</div>
                              ))}
                            </div>
                          </div>

                          {/* Subject */}
                          <div className="bg-slate-50 border-l-3 border-l-slate-900 p-2.5 rounded text-xs space-y-1">
                            <div>
                              <span className="font-bold text-slate-950">विषय: </span>
                              <span className="underline font-bold text-slate-950">
                                {m.subjectText}
                              </span>
                            </div>
                          </div>

                          {/* Applicant Opening */}
                          <div className="text-xs text-slate-950 space-y-1">
                            <div className="font-bold">महोदय/महोदया,</div>
                            <p className="leading-relaxed indent-3">
                              {m.applicantLine}
                            </p>
                          </div>

                          {/* Timeline */}
                          <div className="space-y-1.5 text-xs text-slate-900 text-justify mb-3.5">
                            <div className="font-bold text-slate-950 underline mb-1">घटनाक्रम:</div>
                            <div className="space-y-1 pl-2">
                              {m.timelinePoints.map((pt, idx) => (
                                <p key={idx} className="leading-relaxed mb-1.5">
                                  <b>{["१", "२", "३", "४", "५", "६", "७"][idx] || idx + 1}.</b> {pt}
                                </p>
                              ))}
                            </div>
                          </div>

                          {/* Statutory Note */}
                          <div
                            className="text-xs text-slate-800 bg-slate-50 border border-slate-200 rounded p-2.5 leading-relaxed text-justify mt-3 mb-3.5"
                            dangerouslySetInnerHTML={{ __html: m.statutoryNoteHtml }}
                          />

                          {/* Relief */}
                          <div className="space-y-1 text-xs">
                            <div className="font-bold text-slate-950 underline">विनंती:</div>
                            <div className="space-y-0.5 pl-2 text-slate-900 leading-relaxed">
                              {m.reliefList.map((r, idx) => (
                                <div key={idx}>{r}</div>
                              ))}
                            </div>
                          </div>

                          {/* Enclosures */}
                          <div className="text-xs text-slate-700 space-y-0.5">
                            <div className="font-bold text-slate-950">जोडपत्रे:</div>
                            <div className="pl-2">
                              {m.enclosuresList.map((e, idx) => (
                                <div key={idx}>{e}</div>
                              ))}
                            </div>
                          </div>

                          {/* Footer & Signature */}
                          <div className="flex justify-between items-end pt-3 text-xs">
                            <div>
                              <div><b>ठिकाण:</b> {m.place || "स्थानिक"}</div>
                              <div><b>दिनांक:</b> {m.date || m.today}</div>
                            </div>
                            <div className="text-right min-w-[200px]">
                              <div className="text-slate-600 mb-1">आपला/आपली विश्वासू,</div>
                              <div className="h-8 border-b border-dashed border-slate-400 w-28 ml-auto mb-1 flex items-end justify-center text-[10px] text-slate-400">[सही]</div>
                              <div className="font-bold text-slate-950">{m.applicant}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="text-center py-20 text-slate-400 space-y-2">
                    <FileText className="w-10 h-10 mx-auto opacity-30 text-[#013B36]" />
                    <p className="text-xs font-semibold text-slate-600">
                      डाव्या बाजूला माहिती भरा किंवा 'अधिकृत अर्ज तयार करा' वर क्लिक करा.
                    </p>
                    <p className="text-[11px] text-slate-400">
                      येथे थेट कोर्ट-मान्य A4 अर्जाचे पूर्वावलोकन दिसेल.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
            TAB 3: माझे अर्ज (SAVED DOCUMENTS & CLOUD LOOKUP)
        ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "saved" && (
        <div className="bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
            <h3 className="text-sm font-black text-gray-900 flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-[#059669]" />
              <span>माझे जतन केलेले अर्ज ({savedDocs.length})</span>
            </h3>
            <span className="text-[11px] text-gray-500 font-medium">
              आपले सर्व अर्ज क्लाऊड डेटाबेसमध्ये सुरक्षित जतन आहेत
            </span>
          </div>

          {/* Mobile Number Record Lookup Box */}
          <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl p-3.5 space-y-2">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#013B36]" />
              <span className="text-xs font-bold text-[#013B36]">
                आधीचे अर्ज शोधा (Find Previous Records by Mobile Number):
              </span>
            </div>
            <p className="text-[11px] text-gray-600">
              तुम्ही यापूर्वी तयार केलेले अर्ज कोणत्याही डिव्हाइसवर पुन्हा पाहण्यासाठी व डाऊनलोड करण्यासाठी तुमचा १०-अंकी मोबाईल नंबर प्रविष्ट करा.
            </p>
            <div className="flex gap-2">
              <input
                type="tel"
                value={searchPhoneInput}
                onChange={(e) => setSearchPhoneInput(e.target.value.replace(/[^0-9]/g, "").slice(0, 10))}
                placeholder="उदा. 9876543210 (तुमचा मोबाईल नंबर)"
                className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-xl font-mono text-xs focus:outline-none focus:border-[#013B36] focus:ring-1 focus:ring-[#059669]/20"
              />
              <button
                type="button"
                onClick={() => handleSearchByPhone()}
                disabled={isSearchingPhone}
                className="px-4 py-2 bg-[#013B36] hover:bg-[#024E47] text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSearchingPhone ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>शोधत आहे...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-3.5 h-3.5" />
                    <span>अर्ज शोधा</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {savedDocs.length === 0 ? (
            <div className="text-center py-8 text-gray-400 space-y-2">
              <FileText className="w-8 h-8 mx-auto opacity-40" />
              <p className="text-xs font-semibold">अद्याप कोणताही अर्ज जतन केलेला नाही.</p>
              <button
                onClick={() => setActiveTab("draft")}
                className="text-xs font-bold text-[#059669] hover:underline cursor-pointer"
              >
                नवीन अर्ज तयार करा →
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {savedDocs.map((doc, i) => (
                <div
                  key={doc.id || i}
                  className="p-3 bg-gray-50 rounded-xl border border-gray-200/80 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <strong className="text-gray-900 font-bold block">{doc.title}</strong>
                    <span className="text-[10px] text-gray-500 font-medium">
                      तारीख: {doc.date} &bull; पावती क्र.: {doc.id} {doc.applicant_name ? `• अर्जदार: ${doc.applicant_name}` : ""}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(doc.content);
                        toast.success("मजकूर कॉपी केला!");
                      }}
                      className="px-2 py-1 text-xs font-bold rounded-lg border border-gray-200 bg-white hover:bg-gray-100 flex items-center gap-1 cursor-pointer"
                    >
                      <Copy className="w-3 h-3 text-gray-600" />
                      <span>कॉपी</span>
                    </button>
                    <button
                      onClick={() => {
                        setGeneratedDoc(doc.content);
                        setActiveTab("draft");
                        setIsPaid(true);
                      }}
                      className="px-2.5 py-1 text-xs font-bold rounded-lg border border-[#013B36] bg-[#013B36] hover:bg-[#024E47] text-[#6EE7B7] flex items-center gap-1 cursor-pointer"
                    >
                      <Printer className="w-3 h-3 text-[#6EE7B7]" />
                      <span>पहा / प्रिंट</span>
                    </button>
                    <button
                      type="button"
                      disabled={isDownloadingPdf}
                      onClick={() => downloadPetitionPdf(doc.content, doc.title, doc.id)}
                      className="px-2.5 py-1 text-xs font-bold rounded-lg bg-[#013B36] hover:bg-[#024E47] text-white flex items-center gap-1 cursor-pointer shadow-xs disabled:opacity-60"
                      title="PDF डाऊनलोड करा"
                    >
                      <Download className="w-3 h-3 text-white" />
                      <span>PDF डाऊनलोड</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedDoc(doc.id)}
                      className="px-2 py-1 text-xs font-bold rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 flex items-center gap-1 cursor-pointer transition-all"
                      title="हा अर्ज यादीतून हटवा"
                    >
                      <Trash2 className="w-3 h-3 text-red-600" />
                      <span>हटवा</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════
            TAB 4: मालमत्ता कायदेशीर तपासणी (PROPERTY LEGAL CHECK & COURT SEARCH)
        ══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "property" && (
        <PropertyLegalCheck lang={lang} />
      )}
    </main>

    {/* ── Integrated ₹30 Payment Modal ── */}
    {showPayModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 overflow-y-auto">
        <div className="w-full max-w-md bg-white rounded-2xl p-5 sm:p-6 shadow-2xl border border-gray-100 space-y-4 my-8">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] text-[#013B36] flex items-center justify-center border border-[#A7F3D0]">
                <CreditCard className="w-4 h-4 text-[#059669]" />
              </div>
              <div>
                <h4 className="text-sm font-black text-gray-900">अधिकृत कोर्ट अर्ज - सुरक्षित भरणा</h4>
                <p className="text-[10px] text-gray-500 font-medium">Fastcase Legal ERP &bull; 256-bit SSL Secure</p>
              </div>
            </div>
            <button
              onClick={() => setShowPayModal(false)}
              className="text-gray-400 hover:text-gray-600 text-xs p-1 rounded-lg hover:bg-gray-100 cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Price Banner */}
          <div className="p-3.5 bg-[#ECFDF5] rounded-xl border border-[#A7F3D0] flex items-center justify-between">
            <div>
              <span className="text-[11px] text-[#013B36] font-bold block">एकवेळ अधिकृत ड्राफ्टिंग शुल्क:</span>
              <span className="text-[10px] text-gray-600">वकिलांचे ₹१,५०० वाचवा &bull; कोर्ट-मान्य A4 PDF</span>
            </div>
            <div className="text-2xl font-black text-[#013B36]">₹३०/-</div>
          </div>

          {/* Payment Method Tabs */}
          <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-xl gap-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setPaymentTab("upi_qr")}
              className={cn(
                "py-2 px-2 rounded-lg transition text-center flex items-center justify-center gap-1.5 cursor-pointer",
                paymentTab === "upi_qr"
                  ? "bg-white text-[#013B36] shadow-2xs font-black ring-1 ring-gray-200"
                  : "text-gray-600 hover:text-gray-900"
              )}
            >
              <QrCode className="w-4 h-4 text-[#059669]" />
              <span>📱 UPI QR स्कॅन</span>
            </button>
            <button
              type="button"
              onClick={() => setPaymentTab("card")}
              className={cn(
                "py-2 px-2 rounded-lg transition text-center flex items-center justify-center gap-1.5 cursor-pointer",
                paymentTab === "card"
                  ? "bg-white text-[#013B36] shadow-2xs font-black ring-1 ring-gray-200"
                  : "text-gray-600 hover:text-gray-900"
              )}
            >
              <CreditCard className="w-4 h-4 text-[#059669]" />
              <span>💳 कार्ड / Razorpay</span>
            </button>
          </div>

          {/* Tab 1: Direct UPI QR (Default Open!) */}
          {paymentTab === "upi_qr" && (
            <div className="space-y-3 text-center">
              <div className="p-3 bg-white rounded-xl border border-gray-200 inline-block shadow-2xs mx-auto">
                <img
                  src="https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi%3A%2F%2Fpay%3Fpa%3D087100108358%40cosb0000087.ifsc.npci%26pn%3DSOSM%2520SERVICES%2520PRIVATE%2520LIMITED%26am%3D30%26cu%3DINR%26tn%3DCourt%2520Petition%2520Draft"
                  alt="Cosmos Bank UPI QR Code"
                  className="w-44 h-44 mx-auto rounded-lg"
                />
              </div>
              <p className="text-xs font-bold text-gray-700">
                कोणत्याही UPI अ‍ॅपद्वारे (PhonePe, GPay, Paytm) स्कॅन करून ₹३० पाठवा
              </p>

              {/* Company Account Info Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-left text-[11px] space-y-1">
                <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                  <span className="text-gray-500 font-medium">कंपनी नाव:</span>
                  <span className="font-bold text-gray-900 text-right">SOSM SERVICES PRIVATE LIMITED</span>
                </div>
                <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                  <span className="text-gray-500 font-medium">बँक खाते क्र.:</span>
                  <div className="flex items-center gap-1">
                    <span className="font-mono font-bold text-[#013B36]">087100108358</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText("087100108358");
                        toast.success("खाते क्रमांक कॉपी केला!");
                      }}
                      className="text-[#059669] hover:text-[#013B36] p-0.5 cursor-pointer"
                      title="Copy Account Number"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-500 font-medium">बँक / IFSC:</span>
                  <div className="flex items-center gap-1">
                    <span className="font-mono font-bold text-[#013B36]">COSB0000087</span>
                    <span className="text-[10px] text-gray-500">(Cosmos Bank)</span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText("COSB0000087");
                        toast.success("IFSC कोड कॉपी केला!");
                      }}
                      className="text-[#059669] hover:text-[#013B36] p-0.5 cursor-pointer"
                      title="Copy IFSC Code"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-1 text-left">
                <label className="block text-[11px] font-bold text-gray-700 mb-1">
                  पेमेंट केल्यानंतर १२-अंकी UPI Ref / UTR क्र. (पावतीसाठी):
                </label>
                <input
                  type="text"
                  value={upiUtrInput}
                  onChange={(e) => setUpiUtrInput(e.target.value.replace(/[^0-9a-zA-Z]/g, ""))}
                  placeholder="उदा. 432109876543 (पर्यायी)"
                  maxLength={18}
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl font-mono text-xs focus:outline-none focus:border-[#013B36] focus:ring-1 focus:ring-[#059669]/20"
                />
              </div>
            </div>
          )}

          {/* Tab 2: Razorpay Online Payment (UPI, Cards, NetBanking) */}
          {paymentTab === "card" && (
            <div className="space-y-3 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
              <div className="w-11 h-11 rounded-full bg-[#ECFDF5] text-[#059669] flex items-center justify-center mx-auto ring-4 ring-[#ECFDF5]">
                <ShieldCheck className="w-6 h-6 text-[#059669]" />
              </div>
              <div>
                <h5 className="font-extrabold text-gray-900 text-sm">सुरक्षित Razorpay ऑनलाइन पेमेंट</h5>
                <p className="text-[11px] text-gray-600 mt-1">
                  Google Pay, PhonePe, Paytm, BHIM UPI, सर्व डेबिट/क्रेडिट कार्ड व नेटबँकिंगद्वारे तत्काळ ₹३० भरणा करा.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[10px] font-bold text-gray-700 pt-1">
                <span className="px-2 py-0.5 bg-white border border-gray-200 rounded shadow-2xs text-[#5f259f]">🟣 PhonePe</span>
                <span className="px-2 py-0.5 bg-white border border-gray-200 rounded shadow-2xs text-[#0f9d58]">🟢 GPay</span>
                <span className="px-2 py-0.5 bg-white border border-gray-200 rounded shadow-2xs text-[#00b9f5]">🔵 Paytm</span>
                <span className="px-2 py-0.5 bg-white border border-gray-200 rounded shadow-2xs text-gray-800">💳 Cards & NetBanking</span>
              </div>
              <div className="text-[10px] text-emerald-800 bg-emerald-50 py-1.5 px-3 rounded-lg border border-emerald-200 font-medium">
                ✓ भरणा थेट अधिकृत <b>SOSM SERVICES PRIVATE LIMITED</b> खात्यात जमा होतो.
              </div>
            </div>
          )}

          {/* Complete Payment Button */}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={handleCompletePayment}
              disabled={isProcessingPay}
              className="w-full py-3 bg-[#013B36] hover:bg-[#024E47] text-white font-black text-xs sm:text-sm rounded-xl shadow-md shadow-[#013B36]/25 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isProcessingPay ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>भरणा पडताळत आहे व PDF डाऊनलोड होत आहे...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>
                    {paymentTab === "card"
                      ? "Razorpay द्वारे ₹३० भरणा करा →"
                      : "भरणा पूर्ण झाला (Verify & Download PDF) →"}
                  </span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowPayModal(false)}
              className="w-full py-1.5 text-xs font-bold text-gray-400 hover:text-gray-700 transition cursor-pointer"
            >
              रद्द करा (Cancel)
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ── Payment Successful Popup Modal ── */}
    {showSuccessModal && successDetails && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4 overflow-y-auto">
        <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl border border-gray-100 space-y-4 my-8 text-center animate-in fade-in zoom-in-95 duration-200">
          {/* Animated Green Checkmark */}
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-50">
            <CheckCircle2 className="w-10 h-10 text-emerald-600" />
          </div>

          <div>
            <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 text-[11px] font-black rounded-full uppercase tracking-wider mb-2">
              ✓ भरणा यशस्वी व प्रमाणित
            </span>
            <h3 className="text-xl font-black text-gray-900">
              ₹३० भरणा यशस्वी झाला! 🎉
            </h3>
            <p className="text-xs text-gray-600 mt-1">
              आपला अधिकृत कोर्ट तक्रार अर्ज मसुदा तयार झाला आहे व कायदेशीररित्या प्रमाणित करण्यात आला आहे.
            </p>
          </div>

          {/* Receipt Summary Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-2 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-gray-500 font-medium">ई-पावती क्र. (Receipt No):</span>
              <span className="font-mono font-bold text-[#013B36]">{successDetails.receiptId}</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-gray-500 font-medium">व्यवहार आयडी / UTR:</span>
              <span className="font-mono text-gray-800 text-[11px] truncate max-w-[200px]">{successDetails.paymentId}</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-gray-500 font-medium">जमा झालेले खाते:</span>
              <span className="font-bold text-gray-900 text-[11px]">SOSM SERVICES PRIVATE LIMITED</span>
            </div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-gray-500 font-medium">तपशील:</span>
              <span className="font-medium text-gray-700 truncate max-w-[200px]">{successDetails.title}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 font-medium">भरलेली रक्कम:</span>
              <span className="font-black text-emerald-700 text-sm">{successDetails.amount}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={() => {
                downloadPetitionPdf(generatedDoc, activeProblem?.title_mr, successDetails.receiptId);
              }}
              disabled={isDownloadingPdf}
              className="w-full py-3 bg-[#013B36] hover:bg-[#024E47] text-white font-black text-sm rounded-xl shadow-lg shadow-[#013B36]/25 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4 text-white" />
              <span>📄 अधिकृत कोर्ट अर्ज (PDF) डाऊनलोड करा</span>
            </button>

            <button
              type="button"
              onClick={() => {
                printOfficialA4Document(generatedDoc, activeProblem?.title_mr, successDetails.receiptId);
              }}
              className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4 text-gray-600" />
              <span>🖨️ पावतीसह प्रिंट करा (Print A4)</span>
            </button>

            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              className="w-full py-2 text-xs font-bold text-gray-500 hover:text-gray-800 transition cursor-pointer"
            >
              पूर्ण झाले (Done / Close)
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ── Sign In / Register Modal (if session expires or needed) ── */}
    {showAuthModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl p-5 shadow-2xl border border-gray-100 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100">
            <h4 className="text-sm font-black text-gray-900">नागरिक लॉगिन / नोंदणी</h4>
            <button onClick={() => setShowAuthModal(false)} className="text-gray-400 hover:text-gray-600 text-xs p-1">
              ✕
            </button>
          </div>

          <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-xl gap-1 text-xs font-bold">
            <button
              onClick={() => setAuthModalTab("login")}
              className={cn("py-1.5 rounded-lg transition", authModalTab === "login" ? "bg-white text-[#013B36] shadow-2xs font-black ring-1 ring-gray-200" : "text-gray-600")}
            >
              लॉगिन
            </button>
            <button
              onClick={() => setAuthModalTab("register")}
              className={cn("py-1.5 rounded-lg transition", authModalTab === "register" ? "bg-white text-[#013B36] shadow-2xs font-black ring-1 ring-gray-200" : "text-gray-600")}
            >
              नवीन नोंदणी
            </button>
          </div>

          {authModalTab === "login" ? (
            <form onSubmit={handleModalLogin} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">ईमेल आयडी</label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="citizen@example.com"
                  className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-[#013B36]"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-gray-700">पासवर्ड</label>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("otp");
                      setAuthOtpStep("email");
                    }}
                    className="text-[11px] font-bold text-[#059669] hover:underline cursor-pointer"
                  >
                    पासवर्ड विसरलात? OTP लॉगिन वापरा →
                  </button>
                </div>
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-[#013B36]"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 bg-[#013B36] hover:bg-[#024E47] text-[#6EE7B7] font-black text-xs rounded-xl shadow-xs transition"
              >
                {authLoading ? "लॉगिन होत आहे..." : "लॉगिन करा →"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleModalRegister} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">पूर्ण नाव</label>
                <input
                  type="text"
                  value={authFullName}
                  onChange={(e) => setAuthFullName(e.target.value)}
                  placeholder="आपले नाव"
                  className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-[#013B36]"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">ईमेल आयडी</label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="citizen@example.com"
                  className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-[#013B36]"
                />
              </div>
              <div>
                <label className="block font-bold text-gray-700 mb-1">पासवर्ड</label>
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 border rounded-xl focus:outline-none focus:border-[#013B36]"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 bg-[#013B36] hover:bg-[#024E47] text-[#6EE7B7] font-black text-xs rounded-xl shadow-xs transition"
              >
                {authLoading ? "नोंदणी होत आहे..." : "खाते तयार करा →"}
              </button>
            </form>
          )}
        </div>
      </div>
    )}

    {/* ── Reset Credentials / Forgot Password Modal ── */}
    {showForgotModal && (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-2xs p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-2xl border border-gray-100 space-y-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#ECFDF5] flex items-center justify-center text-[#065F46] border border-[#A7F3D0]">
              <Scale className="w-5 h-5 text-[#059669]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-gray-900">Reset Credentials</h3>
              <p className="text-xs text-gray-500">Fastcase Security Assistance</p>
            </div>
          </div>
          <p className="text-xs text-gray-600 leading-relaxed">
            If you have forgotten your password or need to recover your email, please use <strong>OTP Sign-In</strong> or email{" "}
            <a href="mailto:support@fastcase.in" className="font-bold text-gray-900 hover:text-[#059669] underline">
              support@fastcase.in
            </a>.
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setShowForgotModal(false);
                setAuthMode("otp");
                setAuthOtpStep("email");
              }}
              className="flex-1 py-2.5 bg-[#013B36] text-white font-bold text-xs rounded-xl hover:bg-[#024E47] transition cursor-pointer text-center"
            >
              Use OTP Login
            </button>
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="py-2.5 px-4 bg-gray-100 text-gray-700 font-bold text-xs rounded-xl hover:bg-gray-200 transition cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    )}
  </div>
);
}
