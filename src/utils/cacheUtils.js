const CACHE_DURATION = 1000 * 60 * 30; // 30 minutes

let cache = null;

export const getCache = () => {
   if (cache && Date.now() - cache.timestamp < CACHE_DURATION) {
      return cache.email;
   }
   cache = null;
   return null;
};

export const setCache = (email) => {
   cache = {
      email,
      timestamp: Date.now(),
   };
};

export const clearCache = () => {
   cache = null;
};
