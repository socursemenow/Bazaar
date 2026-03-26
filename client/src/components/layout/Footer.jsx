export default function Footer() {
  return (
    <footer className="bg-gray-800 text-gray-400 text-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
        <div>
          <h4 className="text-white font-semibold mb-3">Bazaar</h4>
          <p className="text-xs leading-relaxed">Your local marketplace for everything you need.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Shop</h4>
          <ul className="space-y-1 text-xs">
            <li>New Arrivals</li><li>Best Sellers</li><li>Deals</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Sell</h4>
          <ul className="space-y-1 text-xs">
            <li>Start Selling</li><li>Seller Center</li><li>FAQs</li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-3">Help</h4>
          <ul className="space-y-1 text-xs">
            <li>Contact Us</li><li>Return Policy</li><li>Privacy Policy</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-gray-700 text-center text-xs py-3">
        © {new Date().getFullYear()} Bazaar. All rights reserved.
      </div>
    </footer>
  );
}