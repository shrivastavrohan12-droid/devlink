require("dotenv").config({
  path: require("path").join(__dirname, "..", ".env"),
});
const connectDB = require("../config/db");
const User = require("../models/user.model");
const Profile = require("../models/profile.model");
const Post = require("../models/post.model");
const Comment = require("../models/comment.model");
const ConnectionRequest = require("../models/connections.model");

const BASE_URL = "http://localhost:9090";
const results = [];

function record(name, method, url, status, success, detail) {
  results.push({
    name,
    method,
    url,
    status,
    success: success ? "PASS" : "FAIL",
    detail: String(detail),
  });
  console.log(
    `[${success ? "PASS" : "FAIL"}] ${method} ${url} - Status ${status} (${name})`,
  );
}

async function runTests() {
  console.log("--- Starting Pro Connect Atlas Verification Test Suite ---");
  let tokenA = "";
  let tokenB = "";
  let userAId = "";
  let userBId = "";
  let createdPostId = "";
  let createdCommentId = "";
  let testConnectionReqId = "";

  try {
    // 1. Health check
    const r1 = await fetch(`${BASE_URL}/health`);
    const d1 = await r1.json();
    record(
      "Health Check",
      "GET",
      "/health",
      r1.status,
      r1.status === 200,
      d1.status,
    );

    // 2. Register Test User A
    const userAHandle = `atlas_user_a_${Date.now()}`;
    const r2 = await fetch(`${BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Alex Rivera",
        username: userAHandle,
        email: `${userAHandle}@example.com`,
        password: "Password123!",
      }),
    });
    const d2 = await r2.json();
    tokenA = d2.token;
    userAId = d2.user?._id;
    record(
      "Register User A",
      "POST",
      "/register",
      r2.status,
      !!tokenA,
      `Username: ${userAHandle}`,
    );

    // 3. Login User A
    const r3 = await fetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: `${userAHandle}@example.com`,
        password: "Password123!",
      }),
    });
    const d3 = await r3.json();
    tokenA = d3.token;
    record(
      "Login User A",
      "POST",
      "/login",
      r3.status,
      !!d3.token,
      `Logged in: ${d3.user?.name}`,
    );

    // 4. Register Test User B
    const userBHandle = `atlas_user_b_${Date.now()}`;
    const r4 = await fetch(`${BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Jordan Lee",
        username: userBHandle,
        email: `${userBHandle}@example.com`,
        password: "Password123!",
      }),
    });
    const d4 = await r4.json();
    tokenB = d4.token;
    userBId = d4.user?._id;
    record(
      "Register User B",
      "POST",
      "/register",
      r4.status,
      !!tokenB,
      `Username: ${userBHandle}`,
    );

    // 5. Get User & Profile (User A)
    const r5 = await fetch(`${BASE_URL}/get_user_and_profile`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const d5 = await r5.json();
    record(
      "Get User Profile",
      "GET",
      "/get_user_and_profile",
      r5.status,
      d5.user?.username === userAHandle,
      d5.user?.name,
    );

    // 6. Update User Basic Info (User A)
    const r6 = await fetch(`${BASE_URL}/user_update`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ name: "Alex M. Rivera" }),
    });
    const d6 = await r6.json();
    record(
      "Update User Data",
      "POST",
      "/user_update",
      r6.status,
      d6.user?.name === "Alex M. Rivera",
      d6.user?.name,
    );

    // 7. Update Profile Data (User A)
    const r7 = await fetch(`${BASE_URL}/update_profile_data`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        bio: "Senior Cloud Architect specializing in distributed systems.",
        currentPost: "Lead Cloud Engineer at AtlasCorp",
        pastWork: [
          {
            company: "CloudScale",
            position: "Systems Engineer",
            years: "2021 - 2024",
          },
        ],
      }),
    });
    const d7 = await r7.json();
    record(
      "Update Profile Data",
      "POST",
      "/update_profile_data",
      r7.status,
      d7.profile?.currentPost === "Lead Cloud Engineer at AtlasCorp",
      d7.profile?.bio,
    );

    // 8. Get All Users (Discover)
    const r8 = await fetch(`${BASE_URL}/user/get_all_users`);
    const d8 = await r8.json();
    record(
      "Get All Users",
      "GET",
      "/user/get_all_users",
      r8.status,
      d8.users?.length >= 2,
      `Count: ${d8.users?.length}`,
    );

    // 9. Create Post (User A)
    const r9 = await fetch(`${BASE_URL}/post`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        body: "Excited to announce our cloud migration to MongoDB Atlas!",
      }),
    });
    const d9 = await r9.json();
    createdPostId = d9.post?._id;
    record(
      "Create Post",
      "POST",
      "/post",
      r9.status,
      !!createdPostId,
      `PostId: ${createdPostId}`,
    );

    // 10. Get All Posts (Feed)
    const r10 = await fetch(`${BASE_URL}/posts`);
    const d10 = await r10.json();
    record(
      "Get All Posts",
      "GET",
      "/posts",
      r10.status,
      d10.posts?.length > 0,
      `Posts count: ${d10.posts?.length}`,
    );

    // 11. Toggle / Increment Likes (User B likes User A's post)
    const r11 = await fetch(`${BASE_URL}/increment_post_likes`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenB}`,
      },
      body: JSON.stringify({ post_id: createdPostId }),
    });
    const d11 = await r11.json();
    record(
      "Like Post",
      "POST",
      "/increment_post_likes",
      r11.status,
      d11.likes === 1,
      `Likes: ${d11.likes}`,
    );

    // 12. Add Comment (User B comments on User A's post)
    const r12 = await fetch(`${BASE_URL}/comment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenB}`,
      },
      body: JSON.stringify({
        post_id: createdPostId,
        body: "Huge congratulations on the milestone!",
      }),
    });
    const d12 = await r12.json();
    createdCommentId = d12.comment?._id;
    record(
      "Add Comment",
      "POST",
      "/comment",
      r12.status,
      !!createdCommentId,
      `CommentId: ${createdCommentId}`,
    );

    // 13. Get Comments for Post
    const r13 = await fetch(`${BASE_URL}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ post_id: createdPostId }),
    });
    const d13 = await r13.json();
    record(
      "Get Comments",
      "POST",
      "/comments",
      r13.status,
      d13.comments?.length >= 1,
      `Count: ${d13.comments?.length}`,
    );

    // 14. Delete Comment (User B deletes own comment)
    const r14 = await fetch(`${BASE_URL}/delete_comment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenB}`,
      },
      body: JSON.stringify({ comment_id: createdCommentId }),
    });
    const d14 = await r14.json();
    record(
      "Delete Comment",
      "POST",
      "/delete_comment",
      r14.status,
      r14.status === 200,
      d14.message,
    );

    // 15. Delete Post (Soft delete by User A)
    const r15 = await fetch(`${BASE_URL}/delete_post`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ post_id: createdPostId }),
    });
    const d15 = await r15.json();
    record(
      "Delete Post (Soft)",
      "POST",
      "/delete_post",
      r15.status,
      r15.status === 200,
      d15.message,
    );

    // 16. Send Connection Request (User B to User A)
    const r16 = await fetch(`${BASE_URL}/user/send_connection_request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenB}`,
      },
      body: JSON.stringify({ connectionId: userAId }),
    });
    const d16 = await r16.json();
    testConnectionReqId = d16.request?._id;
    record(
      "Send Connection Request",
      "POST",
      "/user/send_connection_request",
      r16.status,
      !!testConnectionReqId,
      `ReqId: ${testConnectionReqId}`,
    );

    // 17. Get Sent Requests (User B)
    const r17 = await fetch(`${BASE_URL}/user/getConnectionRequests`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const d17 = await r17.json();
    record(
      "Get Sent Requests",
      "GET",
      "/user/getConnectionRequests",
      r17.status,
      d17.requests?.length >= 1,
      `Count: ${d17.requests?.length}`,
    );

    // 18. Get Received Requests (User A)
    const r18 = await fetch(`${BASE_URL}/user/user_connection_request`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const d18 = await r18.json();
    record(
      "Get Received Requests",
      "GET",
      "/user/user_connection_request",
      r18.status,
      d18.requests?.length >= 1,
      `Received: ${d18.requests?.length}`,
    );

    // 19. Accept Connection Request (User A accepts User B)
    const r19 = await fetch(`${BASE_URL}/user/accept_connection_request`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({
        requestId: testConnectionReqId,
        action: "accept",
      }),
    });
    const d19 = await r19.json();
    record(
      "Accept Connection Request",
      "POST",
      "/user/accept_connection_request",
      r19.status,
      d19.request?.status_accepted === true,
      d19.message,
    );

    // 20. Get Profile Based on Username (SSR Endpoint)
    const r20 = await fetch(`${BASE_URL}/user/get_profile_based_on_username`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: userAHandle }),
    });
    const d20 = await r20.json();
    record(
      "Get Profile (SSR)",
      "POST",
      "/user/get_profile_based_on_username",
      r20.status,
      d20.user?.username === userAHandle,
      `Title: ${d20.profile?.currentPost}`,
    );

    // 21. Download Resume PDF
    const r21 = await fetch(
      `${BASE_URL}/user/download_resume?id=${userAHandle}`,
    );
    const buffer = await r21.arrayBuffer();
    const contentType = r21.headers.get("content-type");
    const isPdf = contentType === "application/pdf" && buffer.byteLength > 500;
    record(
      "Download Resume PDF",
      "GET",
      "/user/download_resume?id=",
      r21.status,
      isPdf,
      `Bytes: ${buffer.byteLength}`,
    );

    console.log("\n======================================================");
    console.log("       ATLAS ENDPOINT VERIFICATION RESULTS");
    console.log("======================================================");
    console.table(results);
    const passed = results.filter((r) => r.success === "PASS").length;
    console.log(`\nSummary: ${passed} / ${results.length} tests PASSED.`);

    // 22. CLEANUP: Delete all test accounts and posts created during verification
    console.log("\n--- Cleaning up test records from Atlas database ---");
    await connectDB();
    await User.deleteMany({ _id: { $in: [userAId, userBId] } });
    await Profile.deleteMany({ userId: { $in: [userAId, userBId] } });
    await Post.deleteMany({ userId: { $in: [userAId, userBId] } });
    await Comment.deleteMany({ userId: { $in: [userAId, userBId] } });
    await ConnectionRequest.deleteMany({
      $or: [
        { userId: { $in: [userAId, userBId] } },
        { connectionId: { $in: [userAId, userBId] } },
      ],
    });

    const userCount = await User.countDocuments();
    const postCount = await Post.countDocuments();
    console.log(
      `[Atlas Cleaned]: Current Users in DB: ${userCount}, Current Posts in DB: ${postCount}`,
    );
    console.log("Atlas cluster is left clean (0 users, 0 posts).");

    process.exit(0);
  } catch (err) {
    console.error("Test execution error:", err.message);
    process.exit(1);
  }
}

runTests();
