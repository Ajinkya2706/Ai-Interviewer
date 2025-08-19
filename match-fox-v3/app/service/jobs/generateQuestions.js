const generateQuestions = async (job_description, company, interview_style, position, difficulty_level, experience,) => {
  const maxRetries = 3;
  let retryCount = 0;

  while (retryCount < maxRetries) {
    try {
      const input = {
        job_description,
        company,
        interview_style,
        position,
        difficulty_level,
        experience,
      }; 
      console.log("generate question input", input);

      const response = await fetch(`/api/jobs/generate-questions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        }, 
        body: JSON.stringify(input),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Response Error:", errorText);
        
        // Check if it's a 503 error (model overloaded)
        if (response.status === 503 && retryCount < maxRetries - 1) {
          retryCount++;
          console.log(`AI model overloaded, retrying... (${retryCount}/${maxRetries})`);
          // Wait for 2 seconds before retrying
          await new Promise(resolve => setTimeout(resolve, 2000));
          continue;
        }
        
        return {
          state: false,
          error: "Failed to fetch data",
          message: 'Failed',
        };
      }

      const result = await response.json();

      console.log("result", result);

      if (!result.state) {
        return {
          state: false,
          error: "Backend returned failure",
          message: result.message || 'Failed',
        };
      }

      return {
        state: true,
        data: result.data,
        message: result.message || 'Success',
      };
    } catch (error) {
      console.error("Catch Error:", error);
      
      // Check if it's a model overload error
      if (error.message && error.message.includes('503') && retryCount < maxRetries - 1) {
        retryCount++;
        console.log(`AI model overloaded, retrying... (${retryCount}/${maxRetries})`);
        // Wait for 2 seconds before retrying
        await new Promise(resolve => setTimeout(resolve, 2000));
        continue;
      }
      
      return {
        state: false,
        error: error.message || 'Unexpected error',
        message: 'Failed',
      };
    }
  }
  
  return {
    state: false,
    error: 'AI model is currently overloaded. Please try again later.',
    message: 'Failed',
  };
};

export default generateQuestions;
