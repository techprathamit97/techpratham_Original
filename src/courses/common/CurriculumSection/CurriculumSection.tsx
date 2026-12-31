import React, { useState, useEffect, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import { CaretUpIcon } from "@radix-ui/react-icons";
import CourseCard from "./CourseCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import PhoneInput from "@/components/common/PhoneInput/PhoneInput";
import { getLeadSource, isGoogleAdsVisitor } from '@/lib/leadSourceDetection';
import { redirectToThankYou, FORM_TYPES } from '@/lib/thankYouRedirect';

const ProtectedPDFViewer = dynamic(
  () =>
    import("@/components/lms/ProtectedPDFViewer").catch((error) => {
      console.error("Failed to load ProtectedPDFViewer:", error);
      const Fallback = () => (
        <div className="rounded-lg border border-red-300 bg-red-50 p-6 text-sm text-red-700">
          Viewer failed to load.
        </div>
      );
      return { default: Fallback };
    }),
  {
    ssr: false,
    loading: () => (
      <div className="py-16 text-center text-sm text-gray-500">
        Loading curriculum...
      </div>
    ),
  }
);

const PDF_COURSES = [
  "servicenow-admin-certification",
  "servicenow-it-operations-management-itom-implementation",
  "servicenow-itsm-training",
  "servicenow-training-in-india",
  "salesforce-devops-engineering",
  "ai-for-developers",
  "sap-successfactors",

  // Guidewire courses
  "guidewire-training-in-india",
  "guidewire-training-in-hyderabad",
  "guidewire-training-in-bangalore",
  "guidewire-training-in-chennai",
  "guidewire-training-in-noida",
  "guidewire-training-in-pune",
  "guidewire-training-in-gurgaon",
  "guidewire-training-in-mumbai",
  "guidewire-training-in-chandigarh",
  "guidewire-training-in-kolkata",
  "guidewire-training-in-delhi",
  "servicenow-itsm-training",
  "servicenow-admin-certification",
  "tosca-certification-training-in-india",
  "tosca-testing-training-in-chennai",
  "tosca-testing-training-in-bangalore",
  "tosca-testing-training-in-pune",
  "tosca-testing-training-in-hyderabad",
  "tosca-testing-training-in-gurgaon",
  "tosca-testing-training-in-noida",

  "servicenow-itsm-training",
  "servicenow-admin-certification",
  "business-analyst-course",
  "salesforce-developer-certification-training",
  "salesforce-agentforce",
  "salesforce-lightning-web-components-training",
  "salesforce-administrator-certification-training",
  "salesforce-training-in-india",
  "oracle-fusion-human-capital-management",
  "software-testing-using-ai",
  "salesforce-business-analyst-certification",
  "servicenow-developer-certification-training",
  "playwright-with-python",
  "servicenow-agentic-ai-training",
  "servicenow-now-assist-training",
  "servicenow-ai-training",
  "sap-ariba-training",
  "servicenow-devops-training",
  "servicenow-integrated-risk-management-irm-grc-training",
  "servicenow-hrsd-training",
];

// PDF paths for courses - stored in /training folder
const PDF_PATHS: Record<string, string> = {
  "servicenow-admin-certification":
    "/training/Techpratham_ServiceNow_admin_ITSM_course_curriculum.pdf",

  "servicenow-it-operations-management-itom-implementation":
    "/training/ServiceNow_ITOM_Course_Content.pdf",

  "servicenow-itsm-training":
    "/training/Techpratham_ServiceNow_admin_ITSM_course_curriculum.pdf",

  "servicenow-training-in-india":
    "/training/ServiceNow_Master.pdf",

  "salesforce-devops-engineering":
    "/training/salesforce-devOps-engineering.pdf",

  "ai-for-developers":
    "/training/agentic-ai-engineering-course-content-techPratham.pdf",

  "sap-successfactors":
    "/training/TechPratham_SAP_SuccessFactors_Employee_Central.pdf",

  // Guidewire PDF
  "guidewire-training-in-india":
    "/training/guidewire_training.pdf",

  "guidewire-training-in-hyderabad":
    "/training/guidewire_training.pdf",

  "guidewire-training-in-bangalore":
    "/training/guidewire_training.pdf",

  "guidewire-training-in-chennai":
    "/training/guidewire_training.pdf",

  "guidewire-training-in-noida":
    "/training/guidewire_training.pdf",

  "guidewire-training-in-pune":
    "/training/guidewire_training.pdf",

  "guidewire-training-in-gurgaon":
    "/training/guidewire_training.pdf",

  "guidewire-training-in-mumbai":
    "/training/guidewire_training.pdf",

  "guidewire-training-in-chandigarh":
    "/training/guidewire_training.pdf",

  "guidewire-training-in-kolkata":
    "/training/guidewire_training.pdf",

  "guidewire-training-in-delhi":
    "/training/guidewire_training.pdf",
  // TOSCA PDF
  "tosca-certification-training-in-india":
    "/training/TOSCA.pdf",

  "tosca-testing-training-in-chennai":
    "/training/TOSCA.pdf",

  "tosca-testing-training-in-bangalore":
    "/training/TOSCA.pdf",

  "tosca-testing-training-in-pune":
    "/training/TOSCA.pdf",

  "tosca-testing-training-in-hyderabad":
    "/training/TOSCA.pdf",

  "tosca-testing-training-in-gurgaon":
    "/training/TOSCA.pdf",

  "tosca-testing-training-in-noida":
    "/training/TOSCA.pdf",
  "salesforce-developer-certification-training":
    "/training/Salesforce_Developer_Course_Curriculum.pdf",
  "business-analyst-course":
    "/training/Business_Analyst.pdf",
"salesforce-agentforce":
    "/training/Salesforce_Agentforce.pdf",
  "salesforce-lightning-web-components-training":
    "/training/Salesforce_Lightning.pdf",
  "salesforce-administrator-certification-training":
    "/training/Salesforce_Admin.pdf",
  "salesforce-training-in-india":
    "/training/Master_in_Salesforce.pdf",
  "oracle-fusion-human-capital-management":
    "/training/Oracle_Fusion_HCM.pdf",
  "software-testing-using-ai":
    "/training/AI_Testing_Course.pdf",
  "salesforce-business-analyst-certification":
    "/training/Salesforce_Training_Program_BA.pdf",
  "servicenow-developer-certification-training":
    "/training/ServiceNow_Developer.pdf",
  "playwright-with-python":
    "/training/Playwright_with_Python.pdf",
  "servicenow-agentic-ai-training":
    "/training/Agentic_Ai_in_ServiceNow.pdf",
  
  "servicenow-now-assist-training":
    "/training/Servicenow_Now_Assist.pdf",
  
  "servicenow-ai-training":
    "/training/ServiceNow_Now_Assist_and_Agentic_AI.pdf",
  "sap-ariba-training":
    "/training/SAP_Ariba_Training.pdf",
  "servicenow-integrated-risk-management-irm-grc-training":
    "/training/GRC_IRM.pdf",
  "servicenow-devops-training":
    "/training/ServiceNow_DevOps.pdf",
  
  "servicenow-hrsd-training":
    "/training/ServiceNow_HRSD.pdf",
};

const getPdfUrl = (courselink: string): string => {
  const courseSlug = courselink?.toLowerCase().replace(/<[^>]*>/g, '').replace(/\s+/g, "-") || "";

  // Match course slug to PDF path
  for (const [key, path] of Object.entries(PDF_PATHS)) {
    if (courseSlug.includes(key)) {
      // #toolbar=0 disables the top toolbar
      // #navpanes=0 disables the left-hand page thumbnails/bookmarks menu sidebar
      return `${path}#toolbar=0&navpanes=0`;
    }
  }

  // Default PDF
  return `/training/Techpratham_ServiceNow_admin_ITSM_course_curriculum.pdf#toolbar=0&navpanes=0`;
};

interface CurriculumItem {
  que: string;
  ans: string;
  topics?: string[];
  id?: string;
}

interface Course {
  _id: string;
  title: string;
  category: string;
  link: string;
  curriculum_data?: CurriculumItem[];
  curriculumTitle?: string;
}

export default function CurriculumSection({ id, course }: { id?: string; course: Course }) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [showAllCurriculum, setShowAllCurriculum] = useState(false);
  // const [showAllRelated, setShowAllRelated] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);

  // PDF Download Form State
  const [pdfDialogOpen, setPdfDialogOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isPhoneValid, setIsPhoneValid] = useState(false);
  const [pdfSubmitting, setPdfSubmitting] = useState(false);
  const [pdfSubmitSuccess, setPdfSubmitSuccess] = useState(false);
  const [pdfSubmitError, setPdfSubmitError] = useState("");

  const { register, handleSubmit: handlePdfSubmit, reset: resetPdfForm, setValue: setPdfValue, formState: { errors: pdfErrors } } = useForm({
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      course: course?.title ? course.title.replace(/<[^>]*>/g, "") : "",
      formType: "course-pdf-download",
      consent: true,
    },
  });

  const onPdfSubmit = async (data: any) => {
    // Allow submission even if phone validation state is not set
    // The PhoneInput component will handle validation
    if (!phoneNumber || phoneNumber.length < 5) {
      setPdfSubmitError("Please enter a valid phone number");
      return;
    }

    try {
      setPdfSubmitting(true);
      setPdfSubmitError("");

      const source = getLeadSource();

     

      const response = await fetch("/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          phone: phoneNumber,
          source: source,
        }),
      });

      if (response.ok) {
        setPdfSubmitSuccess(true);

        resetPdfForm();
        setPhoneNumber("");
        setIsPhoneValid(false);

        // Get PDF URL for download
        const pdfUrl = getPdfUrl(course?.link || "");

        // Close dialog
        setPdfDialogOpen(false);

        // Open PDF in new tab immediately
        window.open(pdfUrl, '_blank');

        // Redirect to Thank You page with conversion tracking after a short delay
        setTimeout(() => {
          redirectToThankYou({
            formType: FORM_TYPES.COURSE_CALLBACK, // PDF download is essentially a course callback
            course: course?.title?.replace(/<[^>]*>/g, '') || 'PDF Download',
            source: source,
            additionalData: {
              lead_value: 1,
              form_location: 'pdf_download',
              course_category: course?.category || '',
              pdf_downloaded: true
            }
          });
        }, 1000);

      } else {
        const errorData = await response.json();
        console.error("Form submission failed:", errorData);
        setPdfSubmitError(errorData.message || "Failed to submit form. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting PDF form:", error);
      setPdfSubmitError("Network error. Please check your connection and try again.");
    } finally {
      setPdfSubmitting(false);
    }
  };

  // Update course field when course prop changes
  useEffect(() => {
    if (course?.link) {
      setPdfValue("course", course.link.replace(/<[^>]*>/g, ""));
    }
  }, [course?.link, setPdfValue]);

  useEffect(() => {
    const fetchCourses = async () => {
      const res = await fetch("/api/course/fetch");
      const data = await res.json();
      setCourses(data);
    };
    fetchCourses();
  }, []);

  const relatedCourses = useMemo(() => {
    if (!courses.length || !course?.category) return [];
    return courses.filter(
      (c) => c.category === course.category && c._id !== course._id
    );
  }, [courses, course]);

  const visibleCourses = relatedCourses;

  function toggle(index: number) {
    setSelected(selected === index ? null : index);
  }

  const curriculumData = course.curriculum_data ?? [];

  const visibleCurriculum = curriculumData;

  // Check if this course should show PDF.
  // Matched on course.link, not course.title, because the entries in
  // PDF_COURSES and PDF_PATHS are link slugs. Titles are free text and can be
  // edited or contain HTML, so they do not match reliably.
  const courseSlug = course.link?.toLowerCase().replace(/<[^>]*>/g, '').replace(/\s+/g, "-") || "";
  const shouldShowPdf = PDF_COURSES.some(
    (pdfCourse) => courseSlug.includes(pdfCourse.toLowerCase().replace(/\s+/g, "-")) || pdfCourse.toLowerCase() === courseSlug
  );

  // PERF: Only mount the heavy PDF viewer (pdf.js ~1.4MB + the ~2MB PDF file)
  // once the curriculum section is near the viewport. This keeps those bytes and
  // the canvas rendering work off the initial page load, improving LCP/TBT/INP,
  // while the fixed-height container below prevents any layout shift (CLS).
  const pdfContainerRef = useRef<HTMLDivElement | null>(null);
  const [pdfInView, setPdfInView] = useState(false);

  // Until the PDF has actually finished loading, we show the normal accordion
  // curriculum (the same content other courses show) so the user sees the
  // syllabus immediately instead of a blank "Loading..." box. The PDF loads
  // behind it and, the moment it is ready, replaces the accordion.
  const [pdfReady, setPdfReady] = useState(false);

  // Switching between courses must bring the accordion fallback back.
  useEffect(() => {
    setPdfReady(false);
    setPdfInView(false);
  }, [course?.link]);

  useEffect(() => {
    if (!shouldShowPdf || pdfInView) return;
    const node = pdfContainerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setPdfInView(true);
          observer.disconnect();
        }
      },
      // Start loading slightly before it scrolls into view so there is no wait.
      { root: null, rootMargin: "200px", threshold: 0 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldShowPdf, pdfInView]);

  // The accordion curriculum list. Shared by the non-PDF courses and by the
  // fallback shown while a PDF course's document is still loading.
  const renderCurriculumItems = () =>
    visibleCurriculum.map((item, index) => {
      const q = item.que.toLowerCase();
      const isValueAdded =
        q.includes("value added learning with extra module recordings") ||
        (q.includes("value") && q.includes("added") && q.includes("learning"));

      const isOpen = selected === index;
      const number = String(index + 1).padStart(2, "0");

      // Special "Value Added Learning" banner — kept exactly as before,
      // only restyled to sit inside the new card stack.
      if (isValueAdded) {
        return (
          <div key={index} className="curr-item">
            <div className="relative overflow-hidden rounded-xl bg-gradient-to-tl from-[#C6151D] to-[#600A0E] text-white flex items-center justify-between px-2 py-3 shadow-md">
              <div className="flex items-center w-16 justify-center">
                <span className="arrow text-2xl text-orange-200 font-bold">❯</span>
                <span className="arrow text-2xl text-orange-200 font-bold">❯</span>
                <span className="arrow text-2xl text-orange-200 font-bold">❯</span>
              </div>
              <div
                className="text-orange-200 pl-3 font-bold text-[17px] text-center flex-1"
                dangerouslySetInnerHTML={{ __html: item.que }}
              />
              <div className="flex items-center w-16 justify-center">
                <span className="arrow text-2xl text-orange-200 font-bold">❮</span>
                <span className="arrow text-2xl text-orange-200 font-bold">❮</span>
                <span className="arrow text-2xl text-orange-200 font-bold">❮</span>
              </div>
            </div>
          </div>
        );
      }

      return (
        <div
          key={index}
          className="curr-item mb-1.5"
          style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
        >
          <div className="rounded-2xl overflow-hidden border-2 border-[#1b1340] bg-white shadow-[0_5px_0_0_#1b1340] transition-all duration-300">
            {/* Header row */}
            <button
              type="button"
              onClick={() => toggle(index)}
              className={`w-full flex items-center gap-3 px-3 py-3 text-left transition-colors duration-300 cursor-pointer ${isOpen
                ? "bg-[#ff2a3b] text-white"
                : "bg-white text-[#1b1340] hover:bg-[#f3f1fb]"
                }`}
            >
              {/* Number badge */}
              <span
                className={`shrink-0 inline-flex items-center justify-center min-w-[40px] h-8 px-1.5 rounded-md text-sm font-bold tracking-wider border-2 transition-colors duration-300 ${isOpen
                  ? "bg-white text-[#ff2a3b] border-white"
                  : "bg-white text-[#1b1340] border-[#1b1340]"
                  }`}
              >
                {number}
              </span>

              <span
                className="flex-1 text-[15px] md:text-base font-bold leading-snug"
                dangerouslySetInnerHTML={{ __html: item.que }}
              />

              <CaretUpIcon
                className={`w-5 h-5 shrink-0 transition-transform duration-300 ${isOpen ? "rotate-0" : "rotate-180"
                  }`}
              />
            </button>

            {/* Collapsible content */}
            <div
              className={`grid bg-white transition-all duration-500 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
            >
              <div className="overflow-hidden">
                <div className="curr-content px-4 py-4 text-sm text-[#1b1340] leading-relaxed border-t-2 border-[#1b1340]">
                  <div dangerouslySetInnerHTML={{ __html: item.ans }} />

                  {item?.topics?.map((topic: string, i: number) => (
                    <div
                      key={i}
                      className="flex items-start gap-2 mt-2.5 text-sm text-[#1b1340]"
                    >
                      <span className="text-[#ff2a3b] mt-0.5 leading-none">◆</span>
                      <span>{topic}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    });

  return (
    <section id={id} className="w-full bg-[#f1f3f9] ">
      <div className="flex flex-col items-center m-2 py-8">

        {/* Centered section heading */}
        <div className="w-11/12 max-w-7xl">
          <h2
            className="text-xl md:text-3xl font-extrabold text-[#1b1340] leading-tight text-center mb-6"
            dangerouslySetInnerHTML={{
              __html: shouldShowPdf
                ? "Course Curriculum"
                : (course.curriculumTitle || `${course.title} Course Curriculum`),
            }}
          />
        </div>

        <div className="w-11/12 max-w-7xl grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* LEFT SIDE */}
          <div className="lg:col-span-3 flex flex-col gap-3">

            {/* CONDITIONAL RENDER: PDF for special courses, Accordion for others */}
            {shouldShowPdf ? (
              /* PDF VIEWER */
              <div className="bg-[#f7f7f7] rounded-lg p-5 flex flex-col gap-4 h-[500px]">
                <div className="relative flex-1 min-h-0">
                  {/*
                    The PDF viewer is always mounted (once near the viewport) so
                    it can load in the background. It stays invisible until it is
                    ready; keeping it in the layout (opacity, not display:none)
                    means its width still measures correctly behind the overlay.
                  */}
                  <div
                    ref={pdfContainerRef}
                    className={`absolute inset-0 w-full h-full overflow-y-auto rounded-lg transition-opacity duration-300 ${pdfReady ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
                  >
                    {pdfInView && (
                      <ProtectedPDFViewer
                        fileUrl={getPdfUrl(course.link)}
                        maxWidth={900}
                        onReady={() => setPdfReady(true)}
                      />
                    )}
                  </div>

                  {/*
                    Accordion curriculum shown until the PDF has finished
                    loading, so the syllabus is visible immediately just like on
                    courses that have no PDF.
                  */}
                  {!pdfReady && (
                    <div className="absolute inset-0 w-full h-full overflow-y-auto rounded-lg bg-[#f7f7f7] p-2 md:p-5 flex flex-col gap-4 [&::-webkit-scrollbar]:hidden">
                      {renderCurriculumItems()}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="mt-2 inline-flex items-center justify-center px-4 py-2 bg-[#FF2A3B] text-white rounded-lg hover:bg-red-900 transition-colors cursor-pointer"
                  onClick={() => setPdfDialogOpen(true)}
                >
                  Download Curriculum PDF
                </button>

                {/* PDF Download Form Dialog */}
                <Dialog open={pdfDialogOpen} onOpenChange={setPdfDialogOpen}>
                  <DialogContent className="sm:max-w-[425px] max-w-[90vw] max-h-[90vh] overflow-y-auto bg-white">
                    <DialogHeader className="pb-2">
                      <DialogTitle className="text-xl font-bold text-center text-gray-800">
                        Download Course Curriculum
                      </DialogTitle>
                    </DialogHeader>

                    <form
                      onSubmit={handlePdfSubmit(onPdfSubmit)}
                      className="flex flex-col gap-3 mt-1"
                    >
                      {/* Success/Error Messages */}
                      {pdfSubmitSuccess && (
                        <div className="bg-green-100 border border-green-400 rounded-lg px-3 py-2 text-green-700 text-sm text-center">
                          ✅ Form submitted successfully! Downloading PDF...
                        </div>
                      )}

                      {pdfSubmitError && (
                        <div className="bg-red-100 border border-red-400 rounded-lg px-3 py-2 text-red-700 text-sm text-center">
                          ❌ {pdfSubmitError}
                        </div>
                      )}

                      {/* Name Field */}
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Full Name <span className="text-red-500">*</span></label>
                        <Input
                          {...register("fullName", { required: "Full name is required" })}
                          type="text"
                          placeholder="Enter your full name"
                          disabled={pdfSubmitting}
                          className="w-full border-gray-300 focus:border-red-500 focus:ring-red-500"
                        />
                        {pdfErrors.fullName && (
                          <span className="text-red-500 text-xs">{pdfErrors.fullName.message}</span>
                        )}
                      </div>

                      {/* Phone Number Field */}
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Contact Number <span className="text-red-500">*</span></label>
                        <PhoneInput
                          value={phoneNumber}
                          onChange={(phone) => {
                            setPhoneNumber(phone);
                            setPdfValue("phone", phone);
                          }}
                          onValidationChange={setIsPhoneValid}
                          placeholder="Enter contact number"
                          required
                          size="md"
                        />
                      </div>

                      {/* Email ID Field */}
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Email ID <span className="text-red-500">*</span></label>
                        <Input
                          {...register("email", {
                            required: "Email is required",
                            pattern: {
                              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                              message: "Invalid email address",
                            },
                          })}
                          type="email"
                          placeholder="Enter your email ID"
                          disabled={pdfSubmitting}
                          className="w-full border-gray-300 focus:border-red-500 focus:ring-red-500"
                        />
                        {pdfErrors.email && (
                          <span className="text-red-500 text-xs">{pdfErrors.email.message}</span>
                        )}
                      </div>

                      {/* Course Autofill Field */}
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">Course</label>
                        <Input
                          {...register("course")}
                          type="text"
                          disabled
                          className="w-full bg-gray-100 cursor-not-allowed font-medium text-gray-600"
                        />
                      </div>

                      {/* Submit Button */}
                      <Button
                        type="submit"
                        disabled={pdfSubmitting}
                        className="w-full mt-2 font-semibold bg-[#ff2a3b] hover:bg-red-900 text-white"
                      >
                        {pdfSubmitting ? "Submitting..." : "Download PDF"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            ) : (
              /* OLD FORMAT - Accordion */
              <div className="bg-[#f7f7f7] rounded-lg p-2 md:p-5 flex flex-col gap-4 max-h-[450px] overflow-y-auto [&::-webkit-scrollbar]:hidden">
                {renderCurriculumItems()}
              </div>
            )}
          </div>

          {/* RIGHT SIDE */}
          <div className="lg:col-span-2 flex flex-col  gap-4">
            <h3 className="text-lg font-semibold text-[#ff2a3b]">
              {course.category} Courses
            </h3>

            <div className="h-[410px] overflow-y-auto [&::-webkit-scrollbar]:hidden pr-2 flex flex-col gap-4">
              {relatedCourses.length === 0 && (
                <p className="text-sm text-gray-500">No related courses found</p>
              )}

              {relatedCourses.map((c, i) => (
                <CourseCard key={c._id} course={c} index={i} />
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Animations */}
      <style jsx>{`
        @keyframes bgMove {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        /* Staggered entrance for each curriculum card */
        .curr-item {
          animation: currFadeUp 0.5s ease both;
        }
        @keyframes currFadeUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Red diamond bullets for the HTML answer lists (matches design) */
        .curr-content :global(ul) {
          list-style: none;
          margin: 0;
          padding: 0;
        }
        .curr-content :global(ul li) {
          position: relative;
          padding-left: 1.25rem;
          margin-bottom: 0.4rem;
        }
        .curr-content :global(ul li::before) {
          content: "◆";
          position: absolute;
          left: 0;
          top: 0;
          color: #ff2a3b;
          font-size: 0.8em;
          line-height: 1.6;
        }
        .curr-content :global(p) {
          margin-bottom: 0.4rem;
        }
        .arrow {
          animation: moveArrow 1.5s linear infinite;
        }
        .arrow:nth-child(1) { 
          animation-delay: 0s; 
        }
        .arrow:nth-child(2) { 
          animation-delay: 0.2s; 
        }
        .arrow:nth-child(3) { 
          animation-delay: 0.4s; 
        }
        @keyframes moveArrow {
          0% {
            transform: translateX(0);
            opacity: 0.3;
          }
          50% {
            transform: translateX(8px);
            opacity: 1;
          }
          100% {
            transform: translateX(16px);
            opacity: 0.3;
          }
        }
      `}</style>
    </section>
  );
}