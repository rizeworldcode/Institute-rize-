const express = require("express");
const router = express.Router();

const user_auth = require("../../middleware/user_auth");
const {
allStudents,certificateissuedStudentsData,certificateunissuedStudentsData,pandingfeeStudentsData,clearfeeStudentsData,particularStudentData, totalEarningsDetails, referredStudentsData, getAllReferrers, updateReferrerPayment, getReferrerStudents, deleteReferrer, getDeletedReferrers, restoreReferrer, getDeletedStudents, restoreStudent, pauseStudent, resumeStudent, getPausedStudents, getPaymentReminders
} = require("../controllers/studentdataGet");
router.post("/allStudents",user_auth, allStudents);
router.post("/certificateissuedStudentsData",user_auth, certificateissuedStudentsData);
router.post("/certificateunissuedStudentsData",user_auth, certificateunissuedStudentsData);
router.post("/pandingfeeStudentsData",user_auth, pandingfeeStudentsData);
router.post("/clearfeeStudentsData",user_auth, clearfeeStudentsData);
router.post("/particularStudentData",user_auth, particularStudentData);
router.post("/totalEarningsDetails",user_auth, totalEarningsDetails);
router.post("/referredStudentsData",user_auth, referredStudentsData);
router.post("/getAllReferrers",user_auth, getAllReferrers);
router.post("/deleteReferrer",user_auth, deleteReferrer);
router.post("/getDeletedReferrers",user_auth, getDeletedReferrers);
router.post("/restoreReferrer",user_auth, restoreReferrer);
router.post("/getDeletedStudents",user_auth, getDeletedStudents);
router.post("/restoreStudent",user_auth, restoreStudent);
router.post("/pauseStudent",user_auth, pauseStudent);
router.post("/resumeStudent",user_auth, resumeStudent);
router.post("/getPausedStudents",user_auth, getPausedStudents);
router.post("/updateReferrerPayment",user_auth, updateReferrerPayment);
router.post("/getReferrerStudents/:id",user_auth, getReferrerStudents);

// Fee Installment Payment Reminder Routes (1 month completed with pending fee)
router.get("/paymentReminders", user_auth, getPaymentReminders);
router.post("/paymentReminders", user_auth, getPaymentReminders);

module.exports = router;