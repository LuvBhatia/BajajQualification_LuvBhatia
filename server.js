require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const myEmail = process.env.OFFICIAL_EMAIL;


async function getAIAnswer(question) {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              { text: `Answer in ONE WORD only: ${question}` }
            ]
          }
        ]
      }
    );

    const text =
      response.data.candidates[0].content.parts[0].text;

    return text.trim().split(" ")[0];

  } catch (err) {
    console.log("REAL GEMINI ERROR:");
    console.log(err.response?.data || err.message);
    throw new Error("AI API Failed");
  }
}




function getFibonacci(num) {
  if (num < 0) throw new Error("Number cannot be negative");

  let arr = [0, 1];

  for (let i = 2; i < num; i++) {
    arr.push(arr[i - 1] + arr[i - 2]);
  }

  return arr.slice(0, num);
}

function checkPrime(n) {
  if (n < 2) return false;

  for (let i = 2; i <= Math.sqrt(n); i++) {
    if (n % i === 0) return false;
  }

  return true;
}

function getGCD(a, b) {
  if (b === 0) return a;
  return getGCD(b, a % b);
}

function getHCF(numbers) {
  return numbers.reduce((a, b) => getGCD(a, b));
}

function getLCM(numbers) {
  return numbers.reduce((a, b) => (a * b) / getGCD(a, b));
}



app.get("/health", (req, res) => {
  res.json({
    is_success: true,
    official_email: myEmail,
  });
});

app.post("/bfhl", async (req, res) => {
  try {
    const { fibonacci, prime, lcm, hcf, AI } = req.body;

    const providedKeys = [fibonacci, prime, lcm, hcf, AI].filter(
      (v) => v !== undefined
    );

    if (providedKeys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        message: "Please send only one operation at a time",
      });
    }

    let output;

    if (fibonacci !== undefined) {
      output = getFibonacci(fibonacci);
    } 
    else if (prime !== undefined) {
      output = prime.filter(checkPrime);
    } 
    else if (lcm !== undefined) {
      output = getLCM(lcm);
    } 
    else if (hcf !== undefined) {
      output = getHCF(hcf);
    } 
    else if (AI !== undefined) {
      output = await getAIAnswer(AI);
    }

    return res.json({
      is_success: true,
      official_email: myEmail,
      data: output,
    });

  } catch (err) {
    return res.status(500).json({
      is_success: false,
      message: err.message,
    });
  }
});



app.listen(PORT, () => {
  console.log(`API running on port ${PORT}`);
});