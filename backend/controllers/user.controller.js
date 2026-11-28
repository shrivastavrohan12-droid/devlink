const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/user.model');
const Profile = require('../models/profile.model');
const Post = require('../models/post.model');
const ConnectionRequest = require('../models/connections.model');
const generateResumePdf = require('../utils/generateResumePdf');
const { cloudinary } = require('../config/cloudinary');

/**
 * Register a new user
 * POST /register
 */
const register = async (req, res, next) => {
  try {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({ message: 'All fields (name, username, email, password) are required.' });
    }

    const cleanUsername = username.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();

    // Check existing username
    const existingUsername = await User.findOne({ username: cleanUsername });
    if (existingUsername) {
      return res.status(400).json({ message: 'Username is already taken.' });
    }

    // Check existing email
    const existingEmail = await User.findOne({ email: cleanEmail });
    if (existingEmail) {
      return res.status(400).json({ message: 'Email is already registered.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Generate session token
    const token = crypto.randomBytes(32).toString('hex');

    // Create user
    const newUser = await User.create({
      name: name.trim(),
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
      token,
    });

    // Create empty profile
    const newProfile = await Profile.create({
      userId: newUser._id,
      bio: '',
      currentPost: '',
      pastWork: [],
      education: [],
    });

    const userObj = newUser.toJSON();

    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: userObj,
      profile: newProfile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 * POST /login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email/username and password.' });
    }

    const cleanInput = email.trim().toLowerCase();

    // Allow login by email or username
    const user = await User.findOne({
      $or: [{ email: cleanInput }, { username: cleanInput }],
      active: true,
    }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials. Incorrect password.' });
    }

    // Generate fresh session token
    const token = crypto.randomBytes(32).toString('hex');
    user.token = token;
    await user.save();

    const profile = await Profile.findOne({ userId: user._id });
    const userObj = user.toJSON();

    return res.status(200).json({
      message: 'Logged in successfully',
      token,
      user: userObj,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user and populated profile
 * GET /get_user_and_profile
 */
const getUserAndProfile = async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ userId: req.user._id });
    return res.status(200).json({
      message: 'User and profile fetched successfully',
      user: req.user,
      profile: profile || {},
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user basic details (name, username, email)
 * POST /user_update
 */
const userUpdate = async (req, res, next) => {
  try {
    const { name, username, email } = req.body;
    const user = req.user;

    if (name) user.name = name.trim();

    if (username) {
      const cleanUsername = username.trim().toLowerCase();
      if (cleanUsername !== user.username) {
        const exists = await User.findOne({ username: cleanUsername });
        if (exists) {
          return res.status(400).json({ message: 'Username is already taken.' });
        }
        user.username = cleanUsername;
      }
    }

    if (email) {
      const cleanEmail = email.trim().toLowerCase();
      if (cleanEmail !== user.email) {
        const exists = await User.findOne({ email: cleanEmail });
        if (exists) {
          return res.status(400).json({ message: 'Email is already registered.' });
        }
        user.email = cleanEmail;
      }
    }

    await user.save();
    return res.status(200).json({
      message: 'User updated successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update profile data (bio, currentPost, pastWork, education)
 * POST /update_profile_data
 */
const updateProfileData = async (req, res, next) => {
  try {
    const { bio, currentPost, pastWork, education } = req.body;

    let profile = await Profile.findOne({ userId: req.user._id });
    if (!profile) {
      profile = new Profile({ userId: req.user._id });
    }

    if (bio !== undefined) profile.bio = bio;
    if (currentPost !== undefined) profile.currentPost = currentPost;
    if (pastWork !== undefined) profile.pastWork = pastWork;
    if (education !== undefined) profile.education = education;

    await profile.save();

    return res.status(200).json({
      message: 'Profile updated successfully',
      profile,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update profile picture
 * POST /update_profile_picture
 */
// Update profile picture using Cloudinary
// Expects req.file with `path` (secure URL) and `filename` (public_id)
const updateProfilePicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please upload an image file.' });
    }

    const user = req.user;
    // Delete previous Cloudinary image if it exists and is not default
    if (user.profilePictureId) {
      try {
        await cloudinary.uploader.destroy(user.profilePictureId);
      } catch (e) {
        console.error('Cloudinary deletion error:', e);
      }
    }

    // Save new image details
    user.profilePicture = req.file.path; // secure URL
    user.profilePictureId = req.file.filename; // public_id
    await user.save();

    return res.status(200).json({
      message: 'Profile picture updated successfully',
      profilePicture: user.profilePicture,
      profilePictureId: user.profilePictureId,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete profile picture and revert to default avatar
 * DELETE /delete_profile_picture | POST /delete_profile_picture
 */
const deleteProfilePicture = async (req, res, next) => {
  try {
    const user = req.user;

    if (user.profilePictureId) {
      try {
        await cloudinary.uploader.destroy(user.profilePictureId);
      } catch (e) {
        console.error('Cloudinary deletion error:', e);
      }
    }

    user.profilePicture = 'default.jpg';
    user.profilePictureId = '';
    await user.save();

    return res.status(200).json({
      message: 'Profile picture deleted successfully',
      profilePicture: user.profilePicture,
      profilePictureId: user.profilePictureId,
      user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all users and profiles (for Discover and Top Profiles)
 * GET /user/get_all_users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({ active: true }).select('name username profilePicture createdAt');
    const profiles = await Profile.find().populate('userId', 'name username profilePicture');

    // Combine or send both formatted
    const userList = users.map((u) => {
      const prof = profiles.find((p) => p.userId && p.userId._id.toString() === u._id.toString());
      return {
        _id: u._id,
        name: u.name,
        username: u.username,
        profilePicture: u.profilePicture,
        profile: prof || null,
      };
    });

    return res.status(200).json({
      message: 'Users fetched successfully',
      users: userList,
      profiles,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Download resume as PDF
 * GET /user/download_resume?id=
 */
const downloadResume = async (req, res, next) => {
  try {
    const targetId = req.query.id;
    if (!targetId) {
      return res.status(400).json({ message: 'User ID is required in query parameter ?id=' });
    }

    let user = null;
    if (targetId.match(/^[0-9a-fA-F]{24}$/)) {
      user = await User.findById(targetId);
    } else {
      user = await User.findOne({ username: targetId });
    }

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const profile = await Profile.findOne({ userId: user._id });

    generateResumePdf(user, profile, res);
  } catch (error) {
    next(error);
  }
};

/**
 * Send connection request
 * POST /user/send_connection_request
 */
const sendConnectionRequest = async (req, res, next) => {
  try {
    const { connectionId } = req.body;

    if (!connectionId) {
      return res.status(400).json({ message: 'Target connectionId is required.' });
    }

    if (connectionId.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot connect with yourself.' });
    }

    const targetUser = await User.findById(connectionId);
    if (!targetUser) {
      return res.status(404).json({ message: 'Target user not found.' });
    }

    // Check if any request exists between the two
    const existing = await ConnectionRequest.findOne({
      $or: [
        { userId: req.user._id, connectionId },
        { userId: connectionId, connectionId: req.user._id },
      ],
    });

    if (existing) {
      if (existing.status_accepted === true) {
        return res.status(400).json({ message: 'You are already connected with this user.' });
      }
      if (existing.status_accepted === null) {
        return res.status(400).json({ message: 'A connection request is already pending.' });
      }
    }

    const newRequest = await ConnectionRequest.create({
      userId: req.user._id,
      connectionId,
      status_accepted: null,
    });

    return res.status(201).json({
      message: 'Connection request sent successfully',
      request: newRequest,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get connection requests sent by current user
 * GET /user/getConnectionRequests
 */
const getConnectionRequestsSent = async (req, res, next) => {
  try {
    const requests = await ConnectionRequest.find({ userId: req.user._id })
      .populate('connectionId', 'name username profilePicture email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Sent connection requests fetched',
      requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get connection requests received by current user (pending)
 * GET /user/user_connection_request
 */
const getUserConnectionRequestReceived = async (req, res, next) => {
  try {
    // Both pending and accepted can be retrieved, or pending specifically
    const receivedRequests = await ConnectionRequest.find({
      connectionId: req.user._id,
    })
      .populate('userId', 'name username profilePicture email')
      .sort({ createdAt: -1 });

    // Also get all accepted connections for My Network
    const acceptedConnections = await ConnectionRequest.find({
      $or: [{ userId: req.user._id }, { connectionId: req.user._id }],
      status_accepted: true,
    })
      .populate('userId', 'name username profilePicture email')
      .populate('connectionId', 'name username profilePicture email');

    // Extract the other user in each connection
    const network = acceptedConnections.map((conn) => {
      if (conn.userId._id.toString() === req.user._id.toString()) {
        return conn.connectionId;
      }
      return conn.userId;
    });

    return res.status(200).json({
      message: 'Connection requests fetched',
      requests: receivedRequests,
      network,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Accept or reject a connection request
 * POST /user/accept_connection_request
 */
const acceptConnectionRequest = async (req, res, next) => {
  try {
    const { requestId, action } = req.body;

    if (!requestId || !action) {
      return res.status(400).json({ message: 'requestId and action ("accept" | "reject") are required.' });
    }

    const request = await ConnectionRequest.findOne({
      _id: requestId,
      connectionId: req.user._id,
    });

    if (!request) {
      return res.status(404).json({ message: 'Connection request not found or not addressed to you.' });
    }

    if (action === 'accept') {
      request.status_accepted = true;
      await request.save();
      return res.status(200).json({ message: 'Connection request accepted successfully', request });
    } else if (action === 'reject') {
      request.status_accepted = false;
      await request.save();
      return res.status(200).json({ message: 'Connection request rejected', request });
    } else {
      return res.status(400).json({ message: 'Invalid action. Must be "accept" or "reject".' });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * Get profile based on username (for SSR and public profile view)
 * POST /user/get_profile_based_on_username
 */
const getProfileBasedOnUsername = async (req, res, next) => {
  try {
    const { username } = req.body;

    if (!username) {
      return res.status(400).json({ message: 'Username is required.' });
    }

    const cleanUsername = username.trim().toLowerCase();
    const user = await User.findOne({ username: cleanUsername, active: true }).select(
      'name username profilePicture email createdAt'
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const profile = await Profile.findOne({ userId: user._id });
    const posts = await Post.find({ userId: user._id, active: true })
      .populate('userId', 'name username profilePicture')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Profile fetched successfully',
      user,
      profile: profile || {},
      posts: posts || [],
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getUserAndProfile,
  userUpdate,
  updateProfileData,
  updateProfilePicture,
  deleteProfilePicture,
  getAllUsers,
  downloadResume,
  sendConnectionRequest,
  getConnectionRequestsSent,
  getUserConnectionRequestReceived,
  acceptConnectionRequest,
  getProfileBasedOnUsername,
};
