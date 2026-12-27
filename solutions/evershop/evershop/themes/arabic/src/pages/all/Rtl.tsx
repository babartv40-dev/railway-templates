import React, { useEffect } from 'react';

export default function Rtl() {
  useEffect(() => {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
  }, []);
  return (
    <style>{`
      html { direction: rtl; }
      body { font-family: "Segoe UI", Tahoma, Arial, sans-serif; text-align: right; }
      input, textarea, select { text-align: right; }
      input[type="email"], input[type="tel"], input[type="number"] { direction: ltr; text-align: left; }
    `}</style>
  );
}

export const layout = {
  areaId: 'body',
  sortOrder: 0
};
