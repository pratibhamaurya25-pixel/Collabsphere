
const generateWithGemini = async (prompt) => {
  const API_KEY = process.env.GEMINI_API_KEY;

  if (!API_KEY) {
    throw new Error("Gemini API key is missing. Check your .env file.");
  }

  const MAX_ATTEMPTS = 3;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [{ text: prompt }],
              },
            ],
          }),
        }
      );

      const data = await response.json();

      if (response.status === 503 && attempt < MAX_ATTEMPTS) {
        const delay = 1000 * Math.pow(2, attempt - 1);
        console.log(`Gemini overloaded. Retrying in ${delay / 1000}s...`);

        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }

      if (!response.ok) {
        throw new Error(
          data.error?.message || "Gemini API request failed"
        );
      }

      return data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("") || "No response generated.";

    } catch (error) {
      if (attempt === MAX_ATTEMPTS) {
        throw error;
      }

      throw error;
    }
  }
};


// 1. Explain code or notes
export const explainContent = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide text to explain.",
      });
    }

    const prompt = `
      Explain the following code or notes in simple language.
      Break down important concepts and provide examples where useful.

      Content:
      ${text}
    `;

    const result = await generateWithGemini(prompt);

    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// 2. Generate code documentation
export const generateDocumentation = async (req, res) => {
  try {
    const { code, language } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide code.",
      });
    }

    const prompt = `
      Generate clear technical documentation for this code.

      Programming Language: ${language || "Not specified"}

      Include:
      - Overview
      - Purpose
      - Functions and their responsibilities
      - Parameters and return values
      - Important implementation details

      Code:
      ${code}
    `;

    const result = await generateWithGemini(prompt);

    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
  console.error("Gemini Documentation Error:", error);

  res.status(500).json({
    success: false,
    message: error.message,
  });
}
};

// 3. Generate project README
export const generateReadme = async (req, res) => {
  try {
    const {
      projectName,
      description,
      technologies,
      codeOverview,
    } = req.body;

    if (!projectName || !description) {
      return res.status(400).json({
        success: false,
        message: "Project name and description are required.",
      });
    }

    const prompt = `
      Create a professional GitHub README.md for this project.

      Project Name: ${projectName}
      Description: ${description}
      Technologies: ${technologies || "Not specified"}
      Code Overview: ${codeOverview || "Not provided"}

      Include:
      - Project title and introduction
      - Features
      - Technologies used
      - Installation steps
      - How to run the project
      - Project structure (if information is available)
      - Future improvements

      Write the README in Markdown format.
      Do not invent commands or features that were not provided.
    `;

    const result = await generateWithGemini(prompt);

    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
