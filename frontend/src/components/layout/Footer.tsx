const Footer = () => {
  return (
    <footer className="border-t bg-white px-6 py-5 text-center">
      <p className="text-sm text-gray-500">
        © {new Date().getFullYear()} Smart Hospital. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
