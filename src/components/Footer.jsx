import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const [openSection, setOpenSection] = useState(null);

  const footerSections = [
    {
      title: "About Us",
      links: ["About Jiji", "We are hiring", "Terms and Conditions", "Privacy and Policy"]
    },
    {
      title: "Support",
      links: ["Help Center", "Contact Us", "FAQ", "Safety Tips"]
    },
    {
      title: "Our Apps",
      links: ["Download on App Store", "Get it on Google Play"]
    },
    {
      title: "Our Resources",
      links: ["Blog", "Selling Guide", "Buying Guide", "Success Stories"]
    },
    {
      title: "Hot Links",
      links: ["Latest Ads", "Popular Categories", "Featured Sellers", "Special Offers"]
    }
  ];

  const toggleSection = (index) => {
    setOpenSection(openSection === index ? null : index);
  };

  return (
    <>
      <footer className="bg-[#00b53f] py-8 md:py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          {/* Mobile Accordion */}
          <div className="md:hidden space-y-2">
            {footerSections.map((section, index) => (
              <div key={index} className="border-b border-green-600">
                <button
                  onClick={() => toggleSection(index)}
                  className="w-full text-left py-4 flex justify-between items-center text-green-600 font-bold text-lg"
                >
                  {section.title}
                  <i className={`bx bx-chevron-${openSection === index ? 'up' : 'down'} text-xl`}></i>
                </button>
                {openSection === index && (
                  <div className="pb-4">
                    <ul className="space-y-2">
                      {section.links.map((link, linkIndex) => (
                        <li key={linkIndex}>
                          <Link 
                            to="#" 
                            className="text-white hover:text-green-200 transition-colors duration-200 text-sm block py-1"
                          >
                            {link}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </footer>
      
      {/* Country Flags Section */}
    <section className="bg-[#00b53f] py-3 md:py-4 border-t border-green-600">
        <div className="max-w-7xl mx-auto flex justify-center items-center px-4">
        <span className="text-white text-sm md:text-base font-medium">
        © 2025 OnlineAuction.  All rights Reserved. 
    </span>
  </div>
</section>

    </>
  );
};

export default Footer;