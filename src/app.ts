import express from "express";
import morgan from "morgan";
import cors from "cors";
import { errorMiddleware } from "./middlewares/error.middleware";
import authRoutes from "./models/auth/auth.route";
import testRoutes from "./models/test/test.route";
import followRoutes from "./models/follow/follow.route";
import commentRoutes from "./models/comment/comment.route";
import likeRoutes from "./models/like/like.route";
import postRoutes from "./models/post/post.route";
import notificationRoutes from "./models/notification/notification.route";


const app = express();

// Middleware
app.use(cors());
app.use(morgan("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/auth", authRoutes);
app.use("/test", testRoutes);
app.use("/follow", followRoutes);
app.use("/comment", commentRoutes);
app.use("/like", likeRoutes);
app.use("/post", postRoutes);
app.use("/notification", notificationRoutes);

// Error middleware - alays last
app.use(errorMiddleware);

export default app;