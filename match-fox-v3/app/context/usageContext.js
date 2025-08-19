// //match-fox-v3\app\context\usageContext.js
'use client';

// import { createContext, useState, useEffect, useContext } from 'react';
// import fetchUsage from '../service/interview/fetchUsage';

// export const UsageContext = createContext();

// export function UsageContextProvider({ children }) {
//   const [usage, setUsage] = useState(null);
//   const [usageLoading, setUsageLoading] = useState(true);

//   useEffect(() => {
//     const getUsage = async () => {
//       const result = await fetchUsage();
//       setUsage(result?.data?.remaining_minutes || null);
//       setUsageLoading(false);
//     };

//     getUsage();
//   }, []);

//   return (
//     <UsageContext.Provider value={{ usage, setUsage, usageLoading }}>
//       {children}
//     </UsageContext.Provider>
//   );
// }

// import { useUser } from '@clerk/nextjs';
import { createContext, useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import fetchUsage from '../service/interview/fetchUsage.js';

export const UsageContext = createContext();

export function UsageContextProvider({ children }) {
  const { user } = useUser();
  const [usage, setUsage] = useState(50);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.id) return;
    
    const loadUsage = async () => {
      setLoading(true);
      const usageData = await fetchUsage(user.id);
      setUsage(usageData.credits_remaining);
      setLoading(false);
    };

    loadUsage();
  }, [user?.id]);

  return (
    <UsageContext.Provider value={{ usage, setUsage, loading }}>
      {children}
    </UsageContext.Provider>
  );
}