import React from 'react';
import {  FaTwitter, FaInstagram, FaYoutube } from 'react-icons/fa';
import { FaFacebook } from "react-icons/fa";
import 'bootstrap/dist/css/bootstrap.min.css';

const Footer: React.FC = () => {
  return (
    <footer className="bg-dark text-light py-4 mt-auto">


      <div className="container text-center">
        <h5 className="mb-3">Follow Us</h5>
        <div className="d-flex justify-content-center gap-4 mb-3">
          <a href="https://facebook.com" className="text-light" target="_blank" rel="noopener noreferrer">
            <FaFacebook size={24} />
          </a>
          <a href="https://twitter.com" className="text-light" target="_blank" rel="noopener noreferrer">
            <FaTwitter size={24} />
          </a>
          <a href="https://instagram.com" className="text-light" target="_blank" rel="noopener noreferrer">
            <FaInstagram size={24} />
          </a>
          <a href="https://youtube.com" className="text-light" target="_blank" rel="noopener noreferrer">
            <FaYoutube size={24} />
          </a>
        </div>
        <p className="mb-0">&copy; {new Date().getFullYear()} Flipkart. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
