
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-white mt-12">
      <div className="container mx-auto px-4 py-6 text-center text-gray-500">
        <p>&copy; {new Date().getFullYear()} AI 가상 피팅 스튜디오. All rights reserved.</p>
        <p className="text-sm mt-1">Google Gemini 기반 서비스</p>
      </div>
    </footer>
  );
};

export default Footer;
