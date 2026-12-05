import { useState, useMemo } from "react";
import {
  HiUserCircle as UserCircle,
  HiXMark as X,
  HiWallet as Wallet,
  HiCreditCard as CreditCard,
  HiCheckCircle as CheckCircle2,
  HiCalendarDays as Calendar,
  HiBookOpen as BookOpen,
  HiPhone as Phone,
  HiEnvelope as Mail,
  HiMapPin as MapPin,
  HiTrash as Trash2,
  HiDocumentText as FileText,
  HiEye as Eye,
  HiSquare3Stack3D as Layers,
  HiClock as Clock,
  HiLockClosed as Lock
} from "react-icons/hi2";
import {
  RiCashFill as Banknote,
  RiContactsFill as Contact,
  RiPulseFill as Activity,
  RiAwardFill as Award,
  RiDownload2Fill as Download,
  RiExternalLinkFill as ExternalLink,
  RiLoader4Line as Loader2
} from "react-icons/ri";
import { FaIndianRupeeSign as IndianRupee } from "react-icons/fa6";
import { StudentInvoiceModal } from "./StudentInvoiceModal";
import { MASTER_COURSE_MODULES } from "./BatchModal";
import { API_BASE_URL, getApiUrl } from "../../../utils/api";

const getOrdinal = (n: number) => {
   const s = ["th", "st", "nd", "rd"];
   const v = n % 100;
   return s[(v - 20) % 10] || s[v] || s[0];
};

export function StudentDetailsModal({ student, onClose, onDelete, onModulesUpdated }: any) {
   // Extract and normalize all payments from student.fee and student.admissions
   const allPayments = useMemo(() => {
      const list: {
         id?: string;
         amount: number;
         paymentMethod: string;
         payment_method: string;
         utrNumber: string;
         utr_Number: string;
         date: string;
      }[] = [];

      // 1. From student.admissions
      if (Array.isArray(student?.admissions) && student.admissions.length > 0) {
         student.admissions.forEach((adm: any) => {
            if (Array.isArray(adm?.payments) && adm.payments.length > 0) {
               adm.payments.forEach((p: any) => {
                  if (p && (Number(p.amount) > 0 || p.date)) {
                     const amt = Number(p.amount) || 0;
                     const utr = String(p.utrNumber || p.utr_Number || "").trim();
                     const meth = p.paymentMethod || p.payment_method || (utr ? "Online" : "Cash");
                     list.push({
                        id: p._id || p.id,
                        amount: amt,
                        paymentMethod: meth,
                        payment_method: meth,
                        utrNumber: utr,
                        utr_Number: utr,
                        date: p.date ? new Date(p.date).toISOString() : new Date().toISOString()
                     });
                  }
               });
            }
         });
      }

      // 2. Also check student.fee (root fee array)
      if (Array.isArray(student?.fee) && student.fee.length > 0) {
         student.fee.forEach((f: any) => {
            if (f && (Number(f.amount) > 0 || f.date)) {
               const amt = Number(f.amount) || 0;
               const utr = String(f.utr_Number || f.utrNumber || "").trim();
               const dateStr = f.date ? new Date(f.date).toISOString().split('T')[0] : "";

               const alreadyExists = list.some(existing => {
                  const exUtr = existing.utrNumber.trim();
                  if (utr && exUtr && utr.toLowerCase() === exUtr.toLowerCase()) return true;
                  const exDateStr = existing.date ? new Date(existing.date).toISOString().split('T')[0] : "";
                  return existing.amount === amt && exDateStr === dateStr;
               });

               if (!alreadyExists) {
                  const meth = f.payment_method || f.paymentMethod || (utr ? "Online" : "Cash");
                  list.push({
                     id: f._id || f.id,
                     amount: amt,
                     paymentMethod: meth,
                     payment_method: meth,
                     utrNumber: utr,
                     utr_Number: utr,
                     date: f.date ? new Date(f.date).toISOString() : new Date().toISOString()
                  });
               }
            }
         });
      }

      // Sort chronologically
      list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      return list;
   }, [student]);

   // Choose appropriate initial tab: default to "installment" if installment count > 1 or multiple payments recorded
   const initialTab = useMemo<"one-time" | "installment">(() => {
      const instCount = Number(student?.feesInstallment) || 0;
      if (instCount > 1 || allPayments.length > 1) return "installment";
      return "one-time";
   }, [student?.feesInstallment, allPayments.length]);

   const [paymentTab, setPaymentTab] = useState<"one-time" | "installment">(initialTab);
   const [invoiceModalState, setInvoiceModalState] = useState<{ isOpen: boolean; paymentIndex?: number }>({ isOpen: false });
   const [downloadingCert, setDownloadingCert] = useState(false);
   const [previewModalOpen, setPreviewModalOpen] = useState(false);
   const [selectedCertUrl, setSelectedCertUrl] = useState<string | null>(null);
   const [selectedCertTitle, setSelectedCertTitle] = useState<string>("");
   const [completedModules, setCompletedModules] = useState<string[]>(
      Array.isArray(student?.completed_modules) ? student.completed_modules : []
   );
   const [savingModule, setSavingModule] = useState(false);

   const handleToggleModule = async (modName: string) => {
      const next = completedModules.includes(modName)
         ? completedModules.filter((m) => m !== modName)
         : [...completedModules, modName];
      setCompletedModules(next);
      setSavingModule(true);
      try {
         const token = localStorage.getItem("adminAuthToken");
         const res = await fetch(getApiUrl(`/student-modules/${encodeURIComponent(student.id)}`), {
            method: "PUT",
            headers: {
               "Content-Type": "application/json",
               Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ completed_modules: next }),
         });
         const data = await res.json();
         if (res.ok && data.success) {
            onModulesUpdated?.(student.id, next);
         }
      } catch (err) {
         console.error("Failed to update student modules:", err);
      } finally {
         setSavingModule(false);
      }
   };

   // Calculate percentages for chart
   const total = Number(student.totalFees) || 0;
   const paid = Number(student.paidFees) || 0;
   const paidPercent = total > 0 ? Math.round((paid / total) * 100) : 0;

   const isFeeClear = student.feesStatus === "Clear" || (!student.pendingFees || Number(student.pendingFees) <= 0);

   // Collect all certificates for this student (only if fee is 100% clear)
   const studentCerts = useMemo(() => {
      const certs: { courseName: string; url: string; date?: string }[] = [];
      if (!isFeeClear) return certs;
      
      if (Array.isArray(student.certificates)) {
         student.certificates.forEach((c: any) => {
            const url = c.certificatePath || c.certificate_path || c.url;
            if (url) {
               certs.push({
                  courseName: c.courseName || c.course_name || "Course Certificate",
                  url,
                  date: c.date || c.issuedAt || c.issued_at
               });
            }
         });
      }
      
      if (Array.isArray(student.admissions)) {
         student.admissions.forEach((adm: any) => {
            const admFeePending = adm.feesStatus !== 'Clear' || (adm.pendingFee && Number(adm.pendingFee) > 0);
            if (admFeePending) return;
            if (Array.isArray(adm.certificates)) {
               adm.certificates.forEach((c: any) => {
                  const url = c.certificatePath || c.certificate_path || c.url;
                  if (url && !certs.some(item => item.url === url)) {
                     certs.push({
                        courseName: c.courseName || c.course_name || (adm.courses && adm.courses[0]) || "Course Certificate",
                        url,
                        date: c.date || c.issuedAt || c.issued_at
                     });
                  }
               });
            }
         });
      }
      
      if (student.certificate_photo && !certs.some(item => item.url === student.certificate_photo)) {
         const cName = Array.isArray(student.course) ? student.course[0] : (student.course || "Course Certificate");
         certs.push({ courseName: cName, url: student.certificate_photo, date: student.startDate });
      }
      
      return certs;
   }, [student, isFeeClear]);

   const primaryCourse = (studentCerts.length > 0 ? studentCerts[0].courseName : (Array.isArray(student.course) ? student.course[0] : student.course)) || "Course";

   const handleDownloadCertificate = async (specificCourse?: string, directUrl?: string) => {
      if (!isFeeClear) {
         alert(`❌ Cannot download certificate: Student has pending fees (Pending: ₹${student.pendingFees || 0}). Both Course Completion and 100% Fee Clearance are strictly required.`);
         return;
      }
      setDownloadingCert(true);
      try {
         const courseName = specificCourse || primaryCourse;
         const filename = `Certificate_${(student.name || 'Student').replace(/[^a-zA-Z0-9]/g, '_')}_${(courseName || 'Course').replace(/[^a-zA-Z0-9]/g, '_')}.png`;

         // 1. If directUrl provided or known in certs
         let targetUrl = directUrl;
         if (!targetUrl && studentCerts.length > 0) {
            if (specificCourse) {
               const found = studentCerts.find(c => c.courseName.toLowerCase().includes(specificCourse.toLowerCase()) || specificCourse.toLowerCase().includes(c.courseName.toLowerCase()));
               if (found) targetUrl = found.url;
            } else {
               targetUrl = studentCerts[0].url;
            }
         }

         // 2. If targetUrl is available, resolve and download
         if (targetUrl) {
            let fullUrl = targetUrl;
            if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://") && !targetUrl.startsWith("data:") && !targetUrl.startsWith("blob:")) {
               const clean = targetUrl.startsWith("/") ? targetUrl : `/${targetUrl}`;
               fullUrl = `${API_BASE_URL}${clean}`;
            }

            try {
               const res = await fetch(fullUrl);
               if (res.ok) {
                  const blob = await res.blob();
                  const blobUrl = window.URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = blobUrl;
                  link.download = filename;
                  document.body.appendChild(link);
                  link.click();
                  document.body.removeChild(link);
                  setTimeout(() => window.URL.revokeObjectURL(blobUrl), 1000);
                  return;
               }
            } catch (e) {
               // fallback to backend download endpoint
            }
         }

         // 3. Fallback: Trigger backend download directly
         const downloadEndpoint = getApiUrl(`/api/certificate/download?id=${encodeURIComponent(student.id)}&course=${encodeURIComponent(courseName)}&force=1`);
         const link = document.createElement("a");
         link.href = downloadEndpoint;
         link.download = filename;
         link.target = "_blank";
         document.body.appendChild(link);
         link.click();
         document.body.removeChild(link);
      } catch (err: any) {
         console.error("Certificate download error:", err);
         alert("Error downloading certificate: " + (err.message || "Unknown error"));
      } finally {
         setDownloadingCert(false);
      }
   };

   return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
         <div className="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm" onClick={onClose}></div>
         
         <div className="relative w-full max-w-6xl max-h-[90vh] bg-[#f8fafc] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
            {/* Header */}
            <div className="flex items-center justify-between px-8 py-5 bg-white border-b border-neutral-100 shrink-0">
               <h2 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
                  <UserCircle className="text-blue-600" /> Student Details
               </h2>
               <div className="flex items-center gap-3">
                  <button 
                     onClick={() => setInvoiceModalState({ isOpen: true })} 
                     className="flex items-center gap-1.5 px-3 py-1.5 bg-[#FF5A36]/10 text-[#FF5A36] hover:bg-[#FF5A36]/20 font-semibold rounded-xl text-xs transition-colors cursor-pointer border border-[#FF5A36]/20 shadow-2xs"
                     title="Generate / Print Fee Invoice Bill"
                  >
                     <FileText size={15} />
                     Fee Bill / Invoice
                  </button>

                  {/* Certificate Download Button */}
                  <button 
                     onClick={() => handleDownloadCertificate()}
                     disabled={downloadingCert || !isFeeClear}
                     className={`flex items-center gap-1.5 px-3.5 py-1.5 font-bold rounded-xl text-xs transition-all shadow-xs ${
                        isFeeClear
                           ? "bg-emerald-500 hover:bg-emerald-600 text-white cursor-pointer hover:shadow-md disabled:opacity-60"
                           : "bg-neutral-100 text-neutral-400 border border-neutral-200 cursor-not-allowed opacity-60"
                     }`}
                     title={isFeeClear ? "Download Official Course Certificate (HD)" : `Fee pending (₹${student.pendingFees || 0}). Both Course Completion and Fee Clearance required.`}
                  >
                     {downloadingCert ? <Loader2 size={15} className="animate-spin" /> : isFeeClear ? <Award size={15} /> : <Lock size={14} />}
                     <span>{downloadingCert ? "Downloading..." : (isFeeClear ? "Download Certificate" : "Fee Pending")}</span>
                  </button>

                  {onDelete && (
                     <button 
                        onClick={onDelete} 
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 font-semibold rounded-xl text-xs transition-colors cursor-pointer border border-red-100"
                        title="Delete Student"
                     >
                        <Trash2 size={15} />
                        Delete Student
                     </button>
                  )}
                  <button onClick={onClose} className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-full transition-colors cursor-pointer">
                     <X size={20} />
                  </button>
               </div>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 md:p-8 overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-200 flex-1 space-y-6">
               
               {/* Top 3 Analytics Boxes */}
               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Box 1 */}
                  <div className="bg-linear-to-br from-blue-600 to-indigo-700 p-6 rounded-3xl text-white relative overflow-hidden shadow-lg group hover:-translate-y-1 transition-transform">
                     <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:scale-110 transition-transform"><UserCircle size={80} /></div>
                     <div className="relative z-10">
                        <div className="text-blue-100 text-sm font-semibold mb-1 uppercase tracking-wider">Student Profile</div>
                        <div className="text-2xl font-bold mb-1 truncate">{student.name}</div>
                        <div className="text-blue-200 font-mono text-sm opacity-90">{student.id}</div>
                     </div>
                  </div>
                  
                  {/* Box 2 */}
                  <div className="bg-white p-6 rounded-3xl border border-neutral-200 relative overflow-hidden shadow-sm group hover:-translate-y-1 transition-transform">
                     <div className="absolute top-0 right-0 p-4 text-neutral-100 group-hover:scale-110 transition-transform"><Banknote size={80} /></div>
                     <div className="relative z-10 flex items-start gap-4">
                        <div className="w-12 h-12 bg-neutral-100 text-neutral-600 rounded-2xl flex items-center justify-center shrink-0">
                           <IndianRupee size={24} />
                        </div>
                        <div>
                           <div className="text-neutral-500 text-sm font-semibold mb-1 uppercase tracking-wider">Total Fee</div>
                           <div className="text-2xl font-bold text-neutral-900">₹{total.toLocaleString()}</div>
                        </div>
                     </div>
                  </div>

                  {/* Box 3 */}
                  <div className="bg-white p-6 rounded-3xl border border-neutral-200 relative overflow-hidden shadow-sm group hover:-translate-y-1 transition-transform">
                     <div className="absolute top-0 right-0 p-4 text-green-50 group-hover:scale-110 transition-transform"><Wallet size={80} /></div>
                     <div className="relative z-10 flex items-start gap-4">
                        <div className="w-12 h-12 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center shrink-0">
                           <Wallet size={24} />
                        </div>
                        <div>
                           <div className="text-neutral-500 text-sm font-semibold mb-1 uppercase tracking-wider">Paid Fee</div>
                           <div className="text-2xl font-bold text-green-600">₹{paid.toLocaleString()}</div>
                        </div>
                     </div>
                  </div>
               </div>

            {/* Payment Details & Chart Section */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
               {/* Left Box: Payment History */}
               <div className="lg:col-span-3 bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm flex flex-col">
                  <h3 className="text-lg font-bold text-neutral-900 mb-6 flex items-center gap-2">
                     <CreditCard className="text-purple-600" size={20} /> Payment History
                  </h3>
                  
                  <div className="flex bg-neutral-100 p-1 rounded-xl mb-6">
                     <button onClick={() => setPaymentTab("one-time")} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${paymentTab === "one-time" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-700"}`}>One Time</button>
                     <button onClick={() => setPaymentTab("installment")} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${paymentTab === "installment" ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-500 hover:text-neutral-700"}`}>Installments</button>
                  </div>

                  <div className="flex-1 overflow-y-auto pr-2 max-h-[400px] scrollbar-thin scrollbar-thumb-neutral-200">
                     {paymentTab === "one-time" && (
                        <div className="space-y-4">
                           {allPayments.length > 0 ? (
                              allPayments.length === 1 ? (
                                 <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-5 hover:border-blue-200 transition-colors">
                                    <div className="flex items-center justify-between mb-4">
                                       <div className="flex items-center gap-3">
                                          <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
                                             <CheckCircle2 size={20} />
                                          </div>
                                          <div>
                                             <div className="font-bold text-neutral-900">Total Payment</div>
                                             <div className="text-xs text-neutral-500">Status: {paid >= total && total > 0 ? "Clear" : "Pending"}</div>
                                          </div>
                                       </div>
                                       <div className="text-right">
                                          <div className="font-bold text-neutral-900 text-lg">₹{paid.toLocaleString()}</div>
                                          <div className="text-xs text-green-600 font-semibold bg-green-100 px-2 py-0.5 rounded-md inline-block">Success</div>
                                       </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4 text-sm bg-white p-4 rounded-xl border border-neutral-100">
                                       <div>
                                          <div className="text-neutral-500 text-xs mb-1">Payment Date</div>
                                          <div className="font-semibold text-neutral-900 flex items-center gap-1">
                                             <Calendar size={14} className="text-neutral-400" /> 
                                             {allPayments[0].date ? new Date(allPayments[0].date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : "N/A"}
                                          </div>
                                       </div>
                                       <div>
                                          <div className="text-neutral-500 text-xs mb-1">Mode / UTR</div>
                                          <div className="font-mono font-semibold text-neutral-900 truncate" title={allPayments[0].utr_Number || allPayments[0].payment_method || 'Cash'}>
                                             {allPayments[0].utr_Number ? `${allPayments[0].payment_method || 'Online'} (${allPayments[0].utr_Number})` : (allPayments[0].payment_method || 'Cash')}
                                          </div>
                                       </div>
                                    </div>
                                    <button
                                       onClick={() => setInvoiceModalState({ isOpen: true, paymentIndex: 0 })}
                                       className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-white hover:bg-neutral-50 text-[#FF5A36] border border-[#FF5A36]/30 hover:border-[#FF5A36] rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
                                    >
                                       <FileText size={14} /> View / Print Fee Bill
                                    </button>
                                 </div>
                              ) : (
                                 <div className="space-y-3">
                                    <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs text-blue-900">
                                       <span className="font-semibold">{allPayments.length} Payment Records Found</span>
                                       <span className="font-bold">Total Paid: ₹{paid.toLocaleString()}</span>
                                    </div>
                                    {allPayments.map((pmt, idx) => (
                                       <div key={idx} className="bg-neutral-50 border border-neutral-100 rounded-2xl p-4 hover:border-blue-200 transition-colors">
                                          <div className="flex items-center justify-between mb-3">
                                             <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-xs">
                                                   #{idx + 1}
                                                </div>
                                                <div>
                                                   <div className="font-bold text-neutral-900 text-sm">Payment Record #{idx + 1}</div>
                                                   <div className="text-xs text-neutral-500 flex items-center gap-1">
                                                      <Calendar size={11} className="text-neutral-400" />
                                                      {pmt.date ? new Date(pmt.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : "N/A"}
                                                   </div>
                                                </div>
                                             </div>
                                             <div className="text-right">
                                                <div className="font-bold text-neutral-900 text-base">₹{Number(pmt.amount).toLocaleString()}</div>
                                                <div className="text-[10px] text-green-600 font-semibold bg-green-100 px-2 py-0.5 rounded-md inline-block">Success</div>
                                             </div>
                                          </div>
                                          <div className="flex justify-between items-center text-xs bg-white px-3 py-2 rounded-xl border border-neutral-100 mb-2.5">
                                             <span className="text-neutral-500 font-medium">{pmt.utr_Number ? "UTR No:" : "Payment Mode:"}</span>
                                             <span className="font-mono font-semibold text-neutral-900 truncate max-w-[180px]">
                                                {pmt.utr_Number ? `${pmt.payment_method || 'Online'} (${pmt.utr_Number})` : (pmt.payment_method || 'Cash')}
                                             </span>
                                          </div>
                                          <button
                                             onClick={() => setInvoiceModalState({ isOpen: true, paymentIndex: idx })}
                                             className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 bg-white hover:bg-neutral-50 text-[#FF5A36] border border-[#FF5A36]/30 hover:border-[#FF5A36] rounded-xl text-xs font-bold transition-all cursor-pointer shadow-2xs"
                                          >
                                             <FileText size={13} /> View / Print Bill #{idx + 1}
                                          </button>
                                       </div>
                                    ))}
                                 </div>
                              )
                           ) : paid > 0 ? (
                              <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-5 hover:border-blue-200 transition-colors">
                                 <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                       <div className="w-10 h-10 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                                          <Wallet size={20} />
                                       </div>
                                       <div>
                                          <div className="font-bold text-neutral-900">Total Paid Amount</div>
                                          <div className="text-xs text-neutral-500 font-medium italic">Record exists in database</div>
                                       </div>
                                    </div>
                                    <div className="text-right">
                                       <div className="font-bold text-neutral-900 text-lg">₹{paid.toLocaleString()}</div>
                                       <div className="text-xs text-green-600 font-semibold bg-green-100 px-2 py-0.5 rounded-md inline-block">Paid</div>
                                    </div>
                                 </div>
                              </div>
                           ) : (
                              <div className="flex flex-col items-center justify-center py-20 text-neutral-400">
                                 <Banknote size={48} className="opacity-20 mb-4" />
                                 <p>No payment records found.</p>
                              </div>
                           )}
                        </div>
                     )}

                     {paymentTab === "installment" && (
                        <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-linear-to-b before:from-transparent before:via-neutral-200 before:to-transparent pt-2 pb-8">
                           {(() => {
                              const recordedCount = allPayments.length;
                              const configuredCount = Number(student.feesInstallment) || 0;
                              const pendingBalance = Math.max(0, total - paid);
                              // Show all recorded payments, plus any awaited installments if configuredCount > recordedCount OR if there is pending fee remaining
                              const numInstallments = Math.max(
                                 configuredCount,
                                 recordedCount + (pendingBalance > 0 && configuredCount <= recordedCount ? 1 : 0),
                                 1
                              );
                              const rows = [];
                              
                              for (let i = 0; i < numInstallments; i++) {
                                 const payment = allPayments[i];
                                 const isPaid = !!payment;
                                 const pendingShare = pendingBalance > 0 
                                    ? Math.round(pendingBalance / Math.max(1, numInstallments - recordedCount))
                                    : 0;
                                 
                                 rows.push(
                                    <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                                       <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 border-white shadow-sm shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 ${
                                          isPaid ? 'bg-blue-500 text-white font-bold' : 'bg-neutral-200 text-neutral-500 font-semibold'
                                       }`}>
                                          {i + 1}
                                       </div>
                                       <div className={`w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-white p-4 rounded-2xl border shadow-sm transition-all hover:shadow-md ${
                                          isPaid ? 'border-neutral-200 hover:border-blue-300' : 'border-neutral-100 opacity-70'
                                       }`}>
                                          <div className="flex justify-between items-start mb-3">
                                             <div className="font-bold text-neutral-900">{i + 1}{getOrdinal(i + 1)} Installment</div>
                                             <div className={`${isPaid ? 'text-blue-600' : 'text-neutral-500'} font-bold text-lg`}>
                                                ₹{isPaid ? Number(payment.amount).toLocaleString('en-IN') : pendingShare.toLocaleString('en-IN')}
                                             </div>
                                          </div>
                                          <div className="text-xs text-neutral-500 flex flex-col gap-1.5">
                                             <div className="flex justify-between items-center bg-neutral-50 p-2 rounded-lg">
                                                <span className="flex items-center gap-1">
                                                   <Calendar size={12} /> 
                                                   {isPaid ? new Date(payment.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : "Pending"}
                                                </span>
                                                <span className={`${isPaid ? 'text-green-600 bg-green-100' : 'text-orange-600 bg-orange-100'} font-bold px-2 py-0.5 rounded text-[10px]`}>
                                                   {isPaid ? 'Success' : 'Awaited'}
                                                </span>
                                             </div>
                                             <div className="flex justify-between items-center px-1">
                                                <span>{isPaid && payment?.utr_Number ? "UTR No:" : "Mode:"}</span>
                                                <span className={`font-mono font-semibold ${isPaid ? 'text-neutral-900' : 'text-neutral-400'} truncate max-w-[150px]`} title={isPaid ? (payment.utr_Number || payment.payment_method || 'Cash') : '---'}>
                                                   {isPaid ? (payment.utr_Number ? payment.utr_Number : (payment.payment_method || 'Cash')) : '---'}
                                                </span>
                                             </div>
                                          </div>
                                          {isPaid && (
                                             <button
                                                onClick={() => setInvoiceModalState({ isOpen: true, paymentIndex: i })}
                                                className="mt-2.5 w-full flex items-center justify-center gap-1 py-1.5 px-2 bg-orange-50 hover:bg-orange-100 text-[#FF5A36] border border-orange-200 rounded-lg text-xs font-semibold transition-all cursor-pointer"
                                             >
                                                <FileText size={13} /> Print Installment Bill
                                             </button>
                                          )}
                                       </div>
                                    </div>
                                 );
                              }
                              return rows;
                           })()}
                        </div>
                     )}
                  </div>
               </div>

                  {/* Right Box: 3D Fee Chart */}
                  <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm flex flex-col items-center justify-center relative overflow-hidden group">
                     <h3 className="text-lg font-bold text-neutral-900 mb-8 w-full text-left flex items-center gap-2">
                        <Activity className="text-blue-600" size={20} /> Fee Overview
                     </h3>
                     
                     <div className="relative w-56 h-32 mb-6 flex items-end justify-center">
                        <svg className="w-full h-full" viewBox="0 0 140 78">
                           <defs>
                              <linearGradient id="gauge-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                 <stop offset="0%" stopColor="#1e3a8a" />
                                 <stop offset="100%" stopColor="#60a5fa" />
                              </linearGradient>
                           </defs>
                           
                           {[...Array(12)].map((_, i) => {
                              const radius = 54;
                              const circumference = 2 * Math.PI * radius;
                              const halfCircumference = circumference / 2;
                              const numSegments = 12;
                              const gap = 4;
                              const dashLength = (halfCircumference - (numSegments - 1) * gap) / numSegments;
                              
                              const offset = -(halfCircumference + (i * (dashLength + gap)));
                              const activeCount = Math.round((paidPercent / 100) * numSegments);
                              const isActive = i < activeCount;
                              
                              return (
                                 <circle 
                                    key={i}
                                    cx="70" 
                                    cy="70" 
                                    r={radius} 
                                    fill="transparent" 
                                    stroke={isActive ? "url(#gauge-gradient)" : "#f1f5f9"} 
                                    strokeWidth="16" 
                                    strokeDasharray={`${dashLength} ${circumference - dashLength}`} 
                                    strokeDashoffset={offset} 
                                    className="transition-all duration-1000 ease-out"
                                 />
                              );
                           })}
                        </svg>
                        <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center justify-center pointer-events-none translate-y-4">
                           <div className="text-4xl font-black text-neutral-900">{paidPercent}%</div>
                           <div className="text-[10px] uppercase font-bold text-neutral-500 tracking-widest mt-1">Paid Fees</div>
                        </div>
                     </div>

                     <div className="w-full grid grid-cols-2 gap-4 mt-6">
                        <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 text-center shadow-sm hover:shadow-md transition-shadow">
                           <div className="text-xs text-neutral-500 font-semibold mb-1 uppercase tracking-wider">Paid</div>
                           <div className="font-bold text-neutral-900 text-lg">₹{paid.toLocaleString()}</div>
                        </div>
                        <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 text-center shadow-sm hover:shadow-md transition-shadow">
                           <div className="text-xs text-neutral-500 font-semibold mb-1 uppercase tracking-wider">Pending</div>
                           <div className="font-bold text-neutral-900 text-lg">₹{(total - paid).toLocaleString()}</div>
                        </div>
                     </div>
                  </div>
               </div>

               {/* Course & Personal Details Grid */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Course Details */}
                  <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm relative overflow-hidden group">
                     <div className="absolute -right-10 -bottom-10 opacity-5 group-hover:scale-110 transition-transform duration-700"><BookOpen size={200} /></div>
                     <h3 className="text-lg font-bold text-neutral-900 mb-6 flex items-center gap-2 relative z-10">
                        <BookOpen className="text-indigo-600" size={20} /> Course Details
                     </h3>
                     <div className="grid grid-cols-2 gap-4 relative z-10">
                        <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 hover:bg-indigo-50 transition-colors">
                           <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">Course Name</div>
                           <div className="font-bold text-neutral-900 text-sm">{student.course || "N/A"}</div>
                        </div>
                        <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 hover:bg-indigo-50 transition-colors">
                           <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">Duration</div>
                           <div className="font-bold text-neutral-900 text-sm">{student.duration || "N/A"}</div>
                        </div>
                        <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 hover:bg-indigo-50 transition-colors">
                           <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">Start Date</div>
                           <div className="font-bold text-neutral-900 text-sm flex items-center gap-1.5">
                              <Calendar size={14} className="text-indigo-500"/> 
                              {student.startDate ? new Date(student.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : "N/A"}
                           </div>
                        </div>
                        <div className="bg-neutral-50 p-4 rounded-2xl border border-neutral-100 hover:bg-indigo-50 transition-colors">
                           <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-1">End Date</div>
                           <div className="font-bold text-neutral-900 text-sm flex items-center gap-1.5">
                              <Calendar size={14} className="text-indigo-500"/> 
                              {student.endDate ? new Date(student.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : "N/A"}
                           </div>
                        </div>
                     </div>

                     {/* Student Module Progress Section (Completed vs Pending) */}
                     <div className="mt-5 pt-5 border-t border-neutral-100 relative z-10 space-y-3">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                           <span className="text-xs font-bold uppercase tracking-wider text-neutral-600 flex items-center gap-1.5">
                              <Layers size={14} className="text-[#ee591e]" /> Course Modules Progress
                           </span>
                           <span className="text-[10px] font-bold text-neutral-400">
                              {savingModule ? "Saving..." : "Click module to toggle status"}
                           </span>
                        </div>

                        {/* Completed Modules */}
                        <div className="space-y-1.5">
                           <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                              <CheckCircle2 size={11} className="text-emerald-600" />
                              Completed Modules ({completedModules.length}/{MASTER_COURSE_MODULES.length})
                           </div>
                           {completedModules.length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                 {MASTER_COURSE_MODULES.filter((m) => completedModules.includes(m)).map((mod) => (
                                    <button
                                       key={mod}
                                       type="button"
                                       onClick={() => handleToggleModule(mod)}
                                       title="Click to mark as Pending"
                                       className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer inline-flex items-center gap-1"
                                    >
                                       <CheckCircle2 size={11} className="text-emerald-600" />
                                       {mod}
                                    </button>
                                 ))}
                              </div>
                           ) : (
                              <p className="text-[11px] text-neutral-400 italic">No modules marked completed yet</p>
                           )}
                        </div>

                        {/* Pending Modules */}
                        <div className="space-y-1.5 pt-2 border-t border-dashed border-neutral-200">
                           <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 flex items-center gap-1">
                              <Clock size={11} className="text-amber-600" />
                              Pending Modules ({MASTER_COURSE_MODULES.length - completedModules.length}/{MASTER_COURSE_MODULES.length})
                           </div>
                           {MASTER_COURSE_MODULES.filter((m) => !completedModules.includes(m)).length > 0 ? (
                              <div className="flex flex-wrap gap-1.5">
                                 {MASTER_COURSE_MODULES.filter((m) => !completedModules.includes(m)).map((mod) => (
                                    <button
                                       key={mod}
                                       type="button"
                                       onClick={() => handleToggleModule(mod)}
                                       title="Click to mark as Completed"
                                       className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-50/80 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer inline-flex items-center gap-1"
                                    >
                                       <Clock size={11} className="text-amber-600" />
                                       {mod}
                                    </button>
                                 ))}
                              </div>
                           ) : (
                              <p className="text-[11px] text-emerald-600 font-bold">All {MASTER_COURSE_MODULES.length} modules completed!</p>
                           )}
                        </div>
                     </div>

                     {/* Course Certificate Section */}
                     <div className="mt-5 pt-5 border-t border-neutral-100 relative z-10 space-y-3">
                        <div className="flex items-center justify-between">
                           <span className="text-xs font-bold uppercase tracking-wider text-neutral-500 flex items-center gap-1.5">
                              <Award size={14} className="text-emerald-600" /> Certificate
                           </span>
                           <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              studentCerts.length > 0 ? "bg-emerald-100 text-emerald-700" : (!isFeeClear ? "bg-orange-100 text-orange-700" : "bg-neutral-100 text-neutral-600")
                           }`}>
                              {studentCerts.length > 0 ? "Issued & Available" : (!isFeeClear ? "Locked (Fee Pending)" : "Ready to Download")}
                           </span>
                        </div>

                        {studentCerts.length > 0 ? (
                           <div className="space-y-2">
                              {studentCerts.map((cert, cIdx) => (
                                 <div key={cIdx} className="bg-neutral-50 hover:bg-emerald-50/50 p-3.5 rounded-2xl border border-neutral-200/70 transition-all flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                       <div className="font-bold text-neutral-900 text-xs truncate">{cert.courseName}</div>
                                       <div className="text-[10px] text-neutral-400 font-mono">Official HD Certificate</div>
                                    </div>
                                    <div className="flex items-center gap-1.5 shrink-0">
                                       <button
                                          type="button"
                                          onClick={() => {
                                             setSelectedCertUrl(cert.url);
                                             setSelectedCertTitle(cert.courseName);
                                             setPreviewModalOpen(true);
                                          }}
                                          className="px-2.5 py-1.5 bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all shadow-2xs cursor-pointer"
                                          title="View Certificate"
                                       >
                                          <Eye size={13} /> View
                                       </button>
                                       <button
                                          type="button"
                                          onClick={() => handleDownloadCertificate(cert.courseName, cert.url)}
                                          disabled={downloadingCert}
                                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs hover:shadow-xs transition-all cursor-pointer disabled:opacity-50"
                                          title="Download Certificate"
                                       >
                                          <Download size={13} /> Download
                                       </button>
                                    </div>
                                 </div>
                              ))}
                           </div>
                        ) : !isFeeClear ? (
                           <div className="bg-orange-50/70 p-3.5 rounded-2xl border border-orange-200/80 flex items-center justify-between gap-3">
                              <div className="text-xs text-orange-900">
                                 <span className="font-bold inline-flex items-center gap-1"><Lock size={12} className="text-orange-600 shrink-0" /> Certificate Locked:</span> Student fee is pending (Pending: ₹{student.pendingFees || 0}). Both Course Completion and 100% Fee Clearance are strictly required to issue certificate.
                              </div>
                              <span className="px-2.5 py-1 bg-orange-100 text-orange-700 rounded-lg text-xs font-bold border border-orange-200 shrink-0">
                                 Fee Pending
                              </span>
                           </div>
                        ) : (
                           <div className="bg-neutral-50 p-3.5 rounded-2xl border border-dashed border-neutral-300 flex items-center justify-between gap-3">
                              <div className="text-xs text-neutral-600">
                                 <span className="font-semibold text-neutral-800">Generate or download</span> official certificate with QR code
                              </div>
                              <button
                                 type="button"
                                 onClick={() => handleDownloadCertificate()}
                                 disabled={downloadingCert}
                                 className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer shrink-0 disabled:opacity-50"
                              >
                                 {downloadingCert ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
                                 {downloadingCert ? "Generating..." : "Download"}
                              </button>
                           </div>
                        )}
                     </div>
                  </div>

                  {/* Personal Details */}
                  <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm relative overflow-hidden group">
                     <div className="absolute -right-10 -bottom-10 opacity-5 group-hover:scale-110 transition-transform duration-700"><Contact size={200} /></div>
                     <h3 className="text-lg font-bold text-neutral-900 mb-6 flex items-center gap-2 relative z-10">
                        <Contact className="text-blue-600" size={20} /> Personal Details
                     </h3>
                     <div className="space-y-3 relative z-10">
                        <div className="flex items-center gap-4 bg-white p-3.5 rounded-2xl border border-neutral-100 shadow-xs hover:shadow-md transition-shadow">
                           <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shrink-0">
                              <Phone size={18} />
                           </div>
                           <div>
                              <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-0.5">Phone Number</div>
                              <div className="font-bold text-neutral-900 text-sm">{student.phone || "N/A"}</div>
                           </div>
                        </div>
                        <div className="flex items-center gap-4 bg-white p-3.5 rounded-2xl border border-neutral-100 shadow-xs hover:shadow-md transition-shadow">
                           <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center shrink-0">
                              <Mail size={18} />
                           </div>
                           <div className="overflow-hidden">
                              <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-0.5">Email Address</div>
                              <div className="font-bold text-neutral-900 text-sm truncate">{student.email || "N/A"}</div>
                           </div>
                        </div>
                        <div className="flex items-center gap-4 bg-white p-3.5 rounded-2xl border border-neutral-100 shadow-xs hover:shadow-md transition-shadow">
                           <div className="w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center shrink-0">
                              <MapPin size={18} />
                           </div>
                           <div className="overflow-hidden">
                              <div className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider mb-0.5">Residential Address</div>
                              <div className="font-bold text-neutral-900 text-sm truncate">{student.address || "N/A"}</div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>

            </div>
         </div>

         {/* Fullscreen Certificate Preview Modal */}
         {previewModalOpen && selectedCertUrl && (
            <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
               <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[95vh]">
                  <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-neutral-100 shrink-0">
                     <div className="flex items-center gap-2">
                        <Award className="text-emerald-600" size={20} />
                        <div>
                           <h3 className="font-bold text-neutral-900 text-base">{selectedCertTitle || "Course Certificate"}</h3>
                           <p className="text-xs text-neutral-500 font-mono">{student.name} ({student.id})</p>
                        </div>
                     </div>
                     <div className="flex items-center gap-2">
                        <button
                           onClick={() => handleDownloadCertificate(selectedCertTitle, selectedCertUrl)}
                           disabled={downloadingCert}
                           className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-xs transition-all cursor-pointer disabled:opacity-50"
                        >
                           <Download size={14} /> Download HD
                        </button>
                        <a
                           href={selectedCertUrl.startsWith("http") ? selectedCertUrl : `${API_BASE_URL}${selectedCertUrl.startsWith("/") ? "" : "/"}${selectedCertUrl}`}
                           target="_blank"
                           rel="noopener noreferrer"
                           className="p-2 text-neutral-600 hover:text-neutral-900 rounded-xl hover:bg-neutral-100 transition-colors"
                           title="Open in new window"
                        >
                           <ExternalLink size={18} />
                        </a>
                        <button
                           onClick={() => setPreviewModalOpen(false)}
                           className="p-2 text-neutral-400 hover:text-neutral-700 rounded-xl hover:bg-neutral-100 transition-colors cursor-pointer"
                        >
                           <X size={20} />
                        </button>
                     </div>
                  </div>
                  <div className="p-4 bg-neutral-100 flex-1 overflow-auto flex items-center justify-center">
                     <img 
                        src={selectedCertUrl.startsWith("http") ? selectedCertUrl : `${API_BASE_URL}${selectedCertUrl.startsWith("/") ? "" : "/"}${selectedCertUrl}`} 
                        alt="Certificate Preview" 
                        className="max-w-full max-h-[75vh] object-contain rounded-xl shadow-lg border border-neutral-200 bg-white"
                     />
                  </div>
               </div>
            </div>
         )}

         {invoiceModalState.isOpen && (
            <StudentInvoiceModal 
               student={{
                  ...student,
                  fee: allPayments as any
               }}
               initialPaymentIndex={invoiceModalState.paymentIndex}
               onClose={() => setInvoiceModalState({ isOpen: false })}
            />
         )}
      </div>
   );
}
