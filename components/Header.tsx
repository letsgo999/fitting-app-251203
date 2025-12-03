
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 py-6 text-center">
        <h1 className="text-3xl md:text-4xl font-extrabold text-indigo-600">
          모델과 장소에 어울리는 의상피팅스튜디오
        </h1>
        <p className="text-lg text-gray-600 mt-2">
          AI 모델에게 의상을 입혀 상품 이미지를 자동으로 생성해보세요.
        </p>
      </div>
    </header>
  );
};

export default Header;
