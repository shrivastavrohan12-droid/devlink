const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { uploadProfileImage } = require('../middleware/upload');
const userController = require('../controllers/user.controller');

// Public auth endpoints
router.post('/register', userController.register);
router.post('/login', userController.login);

// Authenticated current user endpoints
router.get('/get_user_and_profile', authMiddleware, userController.getUserAndProfile);
router.post('/user_update', authMiddleware, userController.userUpdate);
router.post('/update_profile_data', authMiddleware, userController.updateProfileData);
router.post(
  '/update_profile_picture',
  authMiddleware,
  uploadProfileImage,
  userController.updateProfilePicture
);
router.delete(
  '/delete_profile_picture',
  authMiddleware,
  userController.deleteProfilePicture
);
router.post(
  '/delete_profile_picture',
  authMiddleware,
  userController.deleteProfilePicture
);

// All users for Discover / Top Profiles
router.get('/user/get_all_users', userController.getAllUsers);
router.get('/get_all_users', userController.getAllUsers);

// Resume download
router.get('/user/download_resume', userController.downloadResume);
router.get('/download_resume', userController.downloadResume);

// Connections
router.post('/user/send_connection_request', authMiddleware, userController.sendConnectionRequest);
router.post('/send_connection_request', authMiddleware, userController.sendConnectionRequest);

router.get('/user/getConnectionRequests', authMiddleware, userController.getConnectionRequestsSent);
router.get('/getConnectionRequests', authMiddleware, userController.getConnectionRequestsSent);

router.get('/user/user_connection_request', authMiddleware, userController.getUserConnectionRequestReceived);
router.get('/user_connection_request', authMiddleware, userController.getUserConnectionRequestReceived);

router.post('/user/accept_connection_request', authMiddleware, userController.acceptConnectionRequest);
router.post('/accept_connection_request', authMiddleware, userController.acceptConnectionRequest);

// SSR Profile fetching
router.post('/user/get_profile_based_on_username', userController.getProfileBasedOnUsername);
router.post('/get_profile_based_on_username', userController.getProfileBasedOnUsername);

module.exports = router;
