import { Link } from "wouter";
import { Facebook, Instagram, Twitter, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          
          <div className="space-y-4">
            <h3 className="text-2xl font-display font-bold">Yuva Kesari</h3>
            <p className="text-primary-foreground/80 leading-relaxed">
              Bringing nature's finest sweetness to your home. Pure, organic, and traditionally crafted jaggery products for a healthier lifestyle.
            </p>
            <div className="flex gap-4 pt-2">
              <a href="#" className="hover:text-accent transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="hover:text-accent transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="hover:text-accent transition-colors"><Twitter className="w-5 h-5" /></a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Quick Links</h4>
            <ul className="space-y-3">
              <li><Link href="/"><span className="cursor-pointer hover:text-accent transition-colors">Home</span></Link></li>
              <li><Link href="/products"><span className="cursor-pointer hover:text-accent transition-colors">Shop</span></Link></li>
              <li><Link href="/about"><span className="cursor-pointer hover:text-accent transition-colors">About Us</span></Link></li>
              <li><Link href="/feedback"><span className="cursor-pointer hover:text-accent transition-colors">Contact</span></Link></li>
              <li><Link href="/admin"><span className="cursor-pointer hover:text-accent transition-colors">Admin Login</span></Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Products</h4>
            <ul className="space-y-3">
              <li className="text-primary-foreground/80">Organic Jaggery Powder</li>
              <li className="text-primary-foreground/80">Jaggery Cubes</li>
              <li className="text-primary-foreground/80">Liquid Jaggery</li>
              <li className="text-primary-foreground/80">Spiced Jaggery</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-lg mb-6">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 mt-0.5 text-accent" />
                <span className="text-primary-foreground/80">
                  123 Green Valley Road,<br />
                  Organic District, AP 530001
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-accent" />
                <span className="text-primary-foreground/80">+91 98765 43210</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-accent" />
                <span className="text-primary-foreground/80">hello@sriyuvakesari.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-primary-foreground/60">
          <p>© {new Date().getFullYear()} Yuva Kesari Society. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="cursor-pointer hover:text-white">Privacy Policy</span>
            <span className="cursor-pointer hover:text-white">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
