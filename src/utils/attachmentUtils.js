export const processFiles = async (files) => {
   const newAttachments = files.map((file) => {
      return new Promise((resolve, reject) => {
         const reader = new FileReader();
         reader.onload = (e) => {
            resolve({
               name: file.name,
               type: file.type,
               size: file.size,
               content: e.target.result, // base64 encoded string
            });
         };
         reader.onerror = reject;
         reader.readAsDataURL(file);
      });
   });

   return await Promise.all(newAttachments);
};
