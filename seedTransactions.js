import mongoose from "mongoose";
import { User, Account, Transaction, Card } from "./server.js";

const MONGO_URI = process.env.MONGODB_URI;

const types = ["deposit", "withdrawal", "transfer", "payment", "crypto"];
const cryptoTypes = ["BTC", "ETH", "USDT"];
const networks = ["Bitcoin", "Ethereum", "Tron"];
const names = ["Calvin Brunson", "Joseph Garner", "Bob Johnson", "Klein Brown"];

const descriptions = {
  deposit: ["Salary deposit", "Bank transfer", "Cash deposit"],
  withdrawal: ["ATM withdrawal", "Bank withdrawal"],
  transfer: ["Transfer to savings", "Internal transfer"],
  payment: ["Electricity bill", "Internet subscription", "Groceries", "Rent"],
  crypto: ["Crypto purchase", "Crypto swap", "Wallet transfer"],
};

function random(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomAmount() {
  return parseFloat((Math.random() * 2000 + 20).toFixed(2));
}

// last 8 months range
function randomDate() {
  const now = new Date();
  const past = new Date();
  past.setMonth(now.getMonth() - 8);

  return new Date(
    past.getTime() + Math.random() * (now.getTime() - past.getTime()),
  );
}

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to DB");

  const user = await User.findOne({ email: "nolanwhudson@gmail.com" }); // or pick specific user
  const account = await Account.findOne({ userId: user._id });

  if (!user || !account) {
    console.log("Missing user/account");
    return;
  }

  const transactions = [];

  for (let i = 0; i < 150; i++) {
    const type = random(types);
    const isCrypto = type === "crypto";

    const tx = {
      userId: user._id,
      accountId: account._id,
      type,
      amount: randomAmount(),
      description: random(descriptions[type]),
      status: "completed",
      date: randomDate(),
    };

    if (isCrypto) {
      tx.cryptoType = random(cryptoTypes);
      tx.recipientAddress = `0x${Math.random().toString(16).substring(2, 42)}`;
      tx.network = random(networks);
      tx.networkFee = parseFloat((Math.random() * 5).toFixed(4));
    }

    if (type === "transfer") {
      tx.recipientAccount = `ACC${Math.floor(Math.random() * 999999)}`;
    }

    if (type === "payment") {
      tx.recipientAccount = `ACC${Math.floor(Math.random() * 999999)}`;
    }

    transactions.push(tx);
  }

  await Transaction.insertMany(transactions);

  console.log("✅ 150 transactions seeded");

  mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  mongoose.disconnect();
});
