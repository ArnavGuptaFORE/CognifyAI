import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Helper function to truncate content to fit within context limits
function truncateContent(content: string, maxLength: number = 6000): string {
  if (content.length <= maxLength) return content;
  return content.substring(0, maxLength) + "\n\n[Content truncated due to length...]";
}

// Helper function to extract JSON from AI response
function extractJSON(response: string): any {
  // Clean the response first
  let cleanResponse = response.trim();
  
  // First try to parse as-is
  try {
    return JSON.parse(cleanResponse);
  } catch {
    // Try to extract JSON from response
    const jsonMatch = cleanResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      let jsonStr = jsonMatch[0];
      
      // Clean up common JSON issues
      jsonStr = jsonStr
        .replace(/,\s*}/g, '}') // Remove trailing commas before }
        .replace(/,\s*]/g, ']') // Remove trailing commas before ]
        .replace(/\\(?!["\\\/bfnrt])/g, '\\\\') // Fix invalid escape sequences
        .replace(/[\u0000-\u001F\u007F-\u009F]/g, '') // Remove control characters
        .replace(/\n/g, '\\n') // Escape newlines properly
        .replace(/\r/g, '\\r') // Escape carriage returns
        .replace(/\t/g, '\\t') // Escape tabs
        .replace(/'options":/g, '"options":') // Fix common single quote issues
        .replace(/'([^']*)':/g, '"$1":') // Replace single quotes around property names
        .replace(/:\s*'([^']*)'/g, ': "$1"') // Replace single quotes around values
        // Fix specific malformed patterns from the terminal logs
        .replace(/"question":\s*"([^"]*)"([^,}]*)"options"/g, '"question": "$1", "options"') // Fix mixed question/options
        .replace(/","([A-D]\)\s*[^"]*)"}/g, '"], "correctAnswer": 0}') // Fix malformed options
        .replace(/("question":\s*"[^"]*"),\s*"([A-D]\)[^"]*)",\s*"([A-D]\)[^"]*)",\s*"([A-D]\)[^"]*)",\s*"([A-D]\)[^"]*)"}/g, '$1, "options": ["$2", "$3", "$4", "$5"], "correctAnswer": 0}'); // Fix inline options
      
      try {
        return JSON.parse(jsonStr);
      } catch (e) {
        console.error('JSON parsing failed even after cleaning:', e);
        console.error('Cleaned JSON string:', jsonStr.substring(0, 1000) + '...');
        
        // Try to fix truncated JSON by completing incomplete structures
        try {
          let fixedJson = jsonStr;
          
          // Count braces and brackets to see what's missing
          const openBraces = (fixedJson.match(/\{/g) || []).length;
          const closeBraces = (fixedJson.match(/\}/g) || []).length;
          const openBrackets = (fixedJson.match(/\[/g) || []).length;
          const closeBrackets = (fixedJson.match(/\]/g) || []).length;
          
          console.log(`Brace count: ${openBraces} open, ${closeBraces} close`);
          console.log(`Bracket count: ${openBrackets} open, ${closeBrackets} close`);
          
          // Remove any trailing incomplete text after the last valid punctuation
          fixedJson = fixedJson.replace(/[^}\]",]*$/, '');
          
          // Add missing closing brackets
          for (let i = closeBrackets; i < openBrackets; i++) {
            fixedJson += ']';
          }
          
          // Add missing closing braces  
          for (let i = closeBraces; i < openBraces; i++) {
            fixedJson += '}';
          }
          
          console.log('Attempting to parse fixed JSON...');
          return JSON.parse(fixedJson);
        } catch (fixError) {
          console.error('Failed to fix truncated JSON:', fixError);
          throw new Error('No valid JSON found in response after cleaning and fixing attempts');
        }
      }
    }
    throw new Error('No valid JSON found in response');
  }
}

export async function generateSummary(content: string, topic: string): Promise<string> {
  try {
    const truncatedContent = truncateContent(content);
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are an AI tutor that creates comprehensive, easy-to-understand study summaries. Create well-structured summaries with clear headings, bullet points, and key concepts highlighted. IMPORTANT: Base your summary ONLY on the provided content. Do not add information from your training data or make assumptions about the topic."
        },
        {
          role: "user",
          content: `Create a detailed study summary for the topic "${topic}" based STRICTLY on this provided content. Do not add external information:\n\n${truncatedContent}`
        }
      ],
      model: "llama3-8b-8192",
      temperature: 0.7,
      max_tokens: 2048,
    });

    return completion.choices[0]?.message?.content || '';
  } catch (error) {
    console.error('Error generating summary:', error);
    if (error && typeof error === 'object' && 'status' in error && error.status === 429) {
      throw new Error('⏰ Rate limit exceeded. Please wait a few minutes before trying again, or upgrade your Groq plan for higher limits.');
    }
    throw new Error('Failed to generate summary');
  }
}

export async function generateQuiz(content: string, topic: string): Promise<any> {
  try {
    const truncatedContent = truncateContent(content);
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are an AI tutor that creates educational quizzes. Generate exactly 5 multiple-choice questions with 4 options each. IMPORTANT: Return ONLY valid JSON with no additional text or explanations. Base questions ONLY on the provided content, not external knowledge.\n\nEXACT JSON FORMAT:\n{\n  \"questions\": [\n    {\n      \"question\": \"Question text here?\",\n      \"options\": [\"Option A\", \"Option B\", \"Option C\", \"Option D\"],\n      \"correctAnswer\": 0,\n      \"explanation\": \"Explanation text\"\n    }\n  ]\n}\n\nDo NOT add any text before or after the JSON. Do NOT mix options into the question field."
        },
        {
          role: "user",
          content: `Create a quiz for the topic "${topic}" based STRICTLY on this provided content. Return ONLY the JSON object:\n\n${truncatedContent}`
        }
      ],
      model: "llama3-8b-8192",
      temperature: 0.5,
      max_tokens: 2048,
    });

    const response = completion.choices[0]?.message?.content || '';
    return extractJSON(response);
  } catch (error) {
    console.error('Error generating quiz:', error);
    if (error && typeof error === 'object' && 'status' in error && error.status === 429) {
      throw new Error('⏰ Rate limit exceeded. Please wait a few minutes before trying again, or upgrade your Groq plan for higher limits.');
    }
    throw new Error('Failed to generate quiz');
  }
}

export async function generateMindMap(content: string, topic: string): Promise<any> {
  try {
    const truncatedContent = truncateContent(content);
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "Create a concise mind map JSON structure. Return ONLY valid JSON. Format: {\"nodes\":[{\"id\":\"root\",\"label\":\"Main Topic\",\"level\":0},{\"id\":\"branch1\",\"label\":\"Branch 1\",\"level\":1,\"parent\":\"root\"}],\"links\":[{\"source\":\"root\",\"target\":\"branch1\"}]}. Keep labels short (max 5 words). Max 15 nodes total."
        },
        {
          role: "user",
          content: `Create a mind map structure for the topic "${topic}" based STRICTLY on this provided content. Do not use external knowledge:\n\n${truncatedContent}`
        }
      ],
      model: "llama3-8b-8192", 
      temperature: 0.6,
      max_tokens: 2048,
    });

    const response = completion.choices[0]?.message?.content || '';
    return extractJSON(response);
  } catch (error) {
    console.error('Error generating mind map:', error);
    if (error && typeof error === 'object' && 'status' in error && error.status === 429) {
      throw new Error('⏰ Rate limit exceeded. Please wait a few minutes before trying again, or upgrade your Groq plan for higher limits.');
    }
    throw new Error('Failed to generate mind map');
  }
}

export async function generateRecommendations(topic: string): Promise<any> {
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are an AI that recommends educational resources. IMPORTANT: Return ONLY valid JSON with no additional text. Generate 5 educational recommendations as JSON with 'recommendations' array. Each item should have 'title', 'url' (use realistic educational URLs), 'description', and 'type' (article, video, course, book)."
        },
        {
          role: "user",
          content: `Recommend educational resources for learning about: ${topic}`
        }
      ],
      model: "llama3-8b-8192",
      temperature: 0.7,
      max_tokens: 1536,
    });

    const response = completion.choices[0]?.message?.content || '';
    return extractJSON(response);
  } catch (error) {
    console.error('Error generating recommendations:', error);
    if (error && typeof error === 'object' && 'status' in error && error.status === 429) {
      throw new Error('⏰ Rate limit exceeded. Please wait a few minutes before trying again, or upgrade your Groq plan for higher limits.');
    }
    throw new Error('Failed to generate recommendations');
  }
}

export default groq;