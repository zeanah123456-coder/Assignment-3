const fs = require("fs");

const readableStream = fs.createReadStream("./big.txt", {
  encoding: "utf8",
  highWaterMark: 64
});

readableStream.on("data", (chunk) => {
  console.log("Chunk:");
  console.log(chunk);
  console.log("----------");
});

readableStream.on("end", () => {
  console.log("Finished reading file");
});

readableStream.on("error", (err) => {
  console.error(err.message);
});



const fs = require("fs");

const source = fs.createReadStream("./source.txt");
const destination = fs.createWriteStream("./dest.txt");

source.pipe(destination);

destination.on("finish", () => {
  console.log("File copied using streams");
});



const fs = require("fs");
const zlib = require("zlib");
const { pipeline } = require("stream");

pipeline(
  fs.createReadStream("./data.txt"),
  zlib.createGzip(),
  fs.createWriteStream("./data.txt.gz"),
  (err) => {
    if (err) console.error(err);
    else console.log("File compressed successfully");
  }
);




{
  "users": [
    { "id": 1, "name": "User 1", "age": 27, "email": "user@email.com" }
  ]
}



const http = require("http");
const fs = require("fs");
const path = require("path");

const USERS_FILE = path.join(__dirname, "users.json");

function readData() {
  return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
}

function writeData(data) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
}

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");

  // ADD 
  if (req.method === "POST" && req.url === "/user") {
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const newUser = JSON.parse(body);
      const data = readData();

      const exists = data.users.find(u => u.email === newUser.email);
      if (exists) {
        res.end(JSON.stringify({ message: "Email already exists." }));
        return;
      }

      newUser.id = Date.now();
      data.users.push(newUser);
      writeData(data);

      res.end(JSON.stringify({ message: "User added successfully." }));
    });
  }

  // UPDATE 
  else if (req.method === "PATCH" && req.url.startsWith("/user/")) {
    const id = Number(req.url.split("/")[2]);
    let body = "";
    req.on("data", chunk => body += chunk);
    req.on("end", () => {
      const updates = JSON.parse(body);
      const data = readData();

      const user = data.users.find(u => u.id === id);
      if (!user) {
        res.end(JSON.stringify({ message: "User ID not found." }));
        return;
      }

      Object.assign(user, updates);
      writeData(data);

      res.end(JSON.stringify({ message: "User updated successfully." }));
    });
  }

  // DELETE 
  else if (req.method === "DELETE" && req.url.startsWith("/user/")) {
    const id = Number(req.url.split("/")[2]);
    const data = readData();

    const index = data.users.findIndex(u => u.id === id);
    if (index === -1) {
      res.end(JSON.stringify({ message: "User ID not found." }));
      return;
    }

    data.users.splice(index, 1);
    writeData(data);

    res.end(JSON.stringify({ message: "User deleted successfully." }));
  }

  // GET ALL 
  else if (req.method === "GET" && req.url === "/user") {
    const data = readData();
    res.end(JSON.stringify(data.users));
  }

  // GET USER BY ID
  else if (req.method === "GET" && req.url.startsWith("/user/")) {
    const id = Number(req.url.split("/")[2]);
    const data = readData();

    const user = data.users.find(u => u.id === id);
    if (!user) {
      res.end(JSON.stringify({ message: "User not found." }));
      return;
    }

    res.end(JSON.stringify(user));
  }

  else {
    res.statusCode = 404;
    res.end(JSON.stringify({ message: "Route not found" }));
  }
});

server.listen(3000, () => {
  console.log("Server running on port 3000");
});
