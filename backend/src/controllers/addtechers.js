const {
    add_teacher,
    allTeachers,
    adminGetAllTrainers,
    updateTrainer,
    deleteTrainer,
} = require("../services/addtechers");

function makeHandler(serviceFn) {
    return async (req, res) => {
        try {
            const data = await serviceFn(req, res);
            if (data.success) {
                return res.status(200).json(data);
            }
            return res.status(400).json(data);
        } catch (error) {
            console.log("Error:", error);
            return res.status(500).json({ success: false, message: "Internal server error" });
        }
    };
}

exports.add_teacher = makeHandler(add_teacher);
exports.allTeachers = makeHandler(allTeachers);
exports.adminGetAllTrainers = makeHandler(adminGetAllTrainers);
exports.updateTrainer = makeHandler(updateTrainer);
exports.deleteTrainer = makeHandler(deleteTrainer);
