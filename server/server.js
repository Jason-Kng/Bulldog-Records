import express from "express";
import authRouter from "./routes/auth.js";
import userRouter from "./routes/user.js";
import listingRouter from "./routes/listing.js";
import sellerRoutes from "./routes/seller.js";
import cartRouter from "./routes/cart.js";
import currentSeller from "./middleware/tempSeller.js";
import 'dotenv/config';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import db from './database/database.js';

import sellerApprovalRouter from './routes/sellerApproval.js';
import adminRouter from './routes/admin.js';
import adminListingsRouter from './routes/listingApproval.js';
import ordersRouter from './routes/orders.js';
import returnRouter from './routes/returns.js';

const app = express();
const port = 3000;

app.use(cors());
app.use("/uploads", express.static("uploads"))

app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api/user', userRouter);
app.use('/api/admin', sellerApprovalRouter);
app.use('/api/admin', adminRouter);

app.use("/api/listing", listingRouter);
app.use("/api/seller", currentSeller, sellerRoutes);
app.use("/api/cart", cartRouter);
app.use('/api/admin', adminListingsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/returns', returnRouter);

const httpServer = createServer(app);
const io = new Server(httpServer);
app.set("io", io);

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error("Not logged in"));
  }
  jwt.verify(token, process.env.ACCESS_TOKEN_SECRET, (err, user) => {
    if (err) {
      return next(new Error("Invalid or expired token"));
    }
    socket.user = user;
    next();
  });
});

io.on("connection", (socket) => {
  socket.join(`user:${socket.user.userID}`);

  socket.on("watchOrder", (orderID) => {
    const order = db.prepare(`
      SELECT Orders.orderID FROM Orders
      JOIN Buyer ON Orders.buyerID = Buyer.buyerID
      WHERE Orders.orderID = ? AND Buyer.userID = ?
    `).get(orderID, socket.user.userID);
    if (order) {
      socket.join(`order:${orderID}`);
    }
  });
});
httpServer.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
