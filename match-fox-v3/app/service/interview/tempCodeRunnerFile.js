// const fetchAllInterviews = async () => {

//   try {
//     const response = await fetch(`/api/interview/get-interviews`, {
//       method: 'GET',
//       headers: {
//         'Content-Type': 'application/json',
//       }, 
//       cache: 'no-store',
//     });

//     const result = await response.json();

//     if (!response.ok) {
//       throw new Error(result?.error || 'Failed to fetch interview list');
//     }

//     if (!result?.data) {
//       return {
//         state: false,
//         error: 'No interview list found',
//         message: 'No data',
//       };
//     }

//     return {
//       state: true,
//       data: result.data,
//       message: result.message || 'Success',
//     };

//   } catch (err) {
//     console.error('Interview fetch error:', err); // Remove or replace with monitoring logger
//     return {
//       state: false,
//       error: err.message || 'Something went wrong',
//       message: 'Failed',
//     };
//   }
// };

// export default fetchAllInterviews;


// File: app/service/interview/fetchAllInterviews.js

const fetchAllInterviews = async () => {
  try {
    const response = await fetch(`/api/interview/get-interviews`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    const result = await response.json();

    if (!response.ok) {
      // Improved error logging
      console.error('API Error:', { status: response.status, result });
      // Handle specific error cases
      if (response.status === 401) {
        throw new Error('Please log in to view your interviews');
      }
      if (response.status === 403) {
        throw new Error('Access denied. Please check your account status.');
      }
      if (response.status === 429) {
        throw new Error('Too many requests. Please try again later.');
      }
      throw new Error(result?.error || 'Failed to fetch interviews');
    }

    // Return interviews array, defaulting to empty array if no data
    return {
      state: true,
      data: result.data || [],
      message: result.message || 'Success',
    };

  } catch (err) {
    console.error('Interview fetch error:', err);
    // Return a user-friendly error response
    return {
      state: false,
      error: err.message || 'Failed to load interviews',
      message: 'Failed',
      data: [], // Return empty array so UI doesn't break
    };
  }
};

export default fetchAllInterviews;