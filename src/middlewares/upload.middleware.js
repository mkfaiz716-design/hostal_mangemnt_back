const upload = require('../config/multer');

const uploadStudentPhoto = upload.single('photo');
const uploadStaffPhoto = upload.single('photo');

module.exports = { uploadStudentPhoto, uploadStaffPhoto };
