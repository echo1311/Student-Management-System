const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");

const mongoUri = "mongodb://localhost:27017/student-management-app"; // update if needed

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
});
const Admin = mongoose.model("Admin", adminSchema);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function questionPrompt(query, hidden = false) {
  return new Promise((resolve) => {
    if (!hidden) {
      rl.question(query, (ans) => resolve(ans));
    } else {
      // Hide input for password
      const stdin = process.openStdin();
      process.stdin.on("data", (char) => {
        char = char + "";
        switch (char) {
          case "\n":
          case "\r":
          case "\u0004":
            stdin.pause();
            break;
          default:
            process.stdout.write("\x1B[2K\x1B[200D" + query + Array(rl.line.length + 1).join("*"));
            break;
        }
      });
      rl.question(query, (ans) => {
        rl.history = rl.history.slice(1);
        resolve(ans);
      });
    }
  });
}

async function createAdmin() {
  try {
    await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });

    const username = await questionPrompt("Enter admin username: ");
    const password = await questionPrompt("Enter admin password: ", true);

    const existingAdmin = await Admin.findOne({ username });
    if (existingAdmin) {
      console.log("Admin user already exists");
    } else {
      const passwordHash = await bcrypt.hash(password, 10);
      const admin = new Admin({ username, passwordHash });
      await admin.save();
      console.log("Admin user created");
    }
  } catch (error) {
    console.error("Error creating admin:", error);
  } finally {
    mongoose.disconnect();
    rl.close();
  }
}

createAdmin();
