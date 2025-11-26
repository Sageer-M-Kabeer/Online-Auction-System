import React from 'react';

const Brand = () => {
  return (
    <section className="bg-[#00b824]">
      <div className="location-search flex items-center flex-col py-12 md:py-16 lg:py-20 px-4">
        <p className="text-white mb-8 md:mb-12 text-base md:text-lg lg:text-xl text-center">
          Find anything in{' '}
          <span className="text-white bg-black inline-block p-2 md:p-3 rounded-md font-medium text-sm md:text-base">
            <i className="bx bx-location-plus mr-1"></i> All Nigeria
          </span>
        </p>
        <div className="container-search p-2 md:p-3 w-full max-w-xs sm:max-w-md md:max-w-lg lg:max-w-2xl bg-white rounded-lg shadow-lg flex items-center">
          <input 
            type="text" 
            placeholder="I'm looking for..." 
            className="w-full p-2 md:p-3 border-none outline-none text-sm md:text-base lg:text-lg"
          />
          <span className="text-gray-600 cursor-pointer hover:text-green-600 ml-2">
            <i className="bx bx-search text-xl md:text-2xl"></i>
          </span>
        </div>
      </div>
    </section>
  );
};

export default Brand;