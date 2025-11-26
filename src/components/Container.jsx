import React from 'react';
import Category from './Category';
import Others from './Others';

const Container = () => {
  return (
    <section className="w-[95%] sm:w-[90%] mx-auto my-4 md:my-6 lg:my-8 flex flex-col lg:flex-row gap-4 md:gap-6 lg:gap-8">
      {/* Category Sidebar */}
      <div className="lg:w-1/4 xl:w-1/5">
        <Category />
      </div>
      
      {/* Main Content */}
      <div className="lg:w-3/4 xl:w-4/5">
        <Others />
      </div>
    </section>
  );
};

export default Container;