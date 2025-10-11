import React from "react";
import Navbar from "../commonForAll/Navbar";
import Footer from "../commonForAll/Footer";
import { Mail, Phone, MessageCircle } from "lucide-react"; 

const ProfileContact: React.FC = () => {
  return (
    <>
      <Navbar />
      <div className="min-h-screen flex flex-col justify-between bg-gray-50">
        <div className="container mx-auto px-4 py-12 flex-1">
          <h2 className="text-3xl font-extrabold text-center mb-12 text-gray-800">
            Contact & Support
          </h2>

          {/* Contact Cards */}
          <div className="grid gap-6 md:grid-cols-3">
            {/* Email */}
            <div className="bg-white shadow-md rounded-2xl p-6 flex flex-col items-center text-center hover:shadow-lg transition">
              <Mail className="w-12 h-12 text-indigo-600 mb-4" />
              <h3 className="text-lg font-semibold text-gray-700">Email</h3>
              <p className="text-gray-600 mt-2">
                <a
                  href="mailto:support@myapp.com"
                  className="text-indigo-600 hover:underline"
                >
                  support@myapp.com
                </a>
              </p>
            </div>

            {/* Phone */}
            <div className="bg-white shadow-md rounded-2xl p-6 flex flex-col items-center text-center hover:shadow-lg transition">
              <Phone className="w-12 h-12 text-green-600 mb-4" />
              <h3 className="text-lg font-semibold text-gray-700">Phone</h3>
              <p className="text-gray-600 mt-2">+1 234 567 890</p>
            </div>

            {/* Live Chat */}
            <div className="bg-white shadow-md rounded-2xl p-6 flex flex-col items-center text-center hover:shadow-lg transition">
              <MessageCircle className="w-12 h-12 text-pink-600 mb-4" />
              <h3 className="text-lg font-semibold text-gray-700">Live Chat</h3>
              <p className="text-gray-600 mt-2">Available 9am – 6pm</p>
              <button className="mt-4 px-4 py-2 bg-pink-600 text-white text-sm rounded-xl hover:bg-pink-700 transition">
                Start Chat
              </button>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
};

export default ProfileContact;
