import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { useProducts } from "@/hooks/use-products";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, CheckCircle, Leaf, ShieldCheck, Truck } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { data: products, isLoading } = useProducts();
  const featuredProducts = products?.slice(0, 4) || [];

  return (
    <div className="min-h-screen bg-background font-body">
      <Navbar />

      {/* Hero Section */}
      <section className="relative h-[85vh] flex items-center overflow-hidden">
        {/* Abstract organic shapes background */}
        <div className="absolute inset-0 bg-primary z-0 overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-40 mix-blend-overlay"></div>
           <div className="absolute -top-24 -right-24 w-96 h-96 bg-accent/20 rounded-full blur-3xl"></div>
           <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-background to-transparent"></div>
        </div>

        <div className="container mx-auto px-4 md:px-6 relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="text-white space-y-6"
          >
            <span className="inline-block px-4 py-1.5 rounded-full border border-white/30 text-sm font-medium tracking-wide backdrop-blur-sm bg-white/10">
              100% Organic & Natural
            </span>
            <h1 className="text-5xl md:text-7xl font-display font-bold leading-tight">
              Pure Sweetness <br />
              <span className="text-secondary font-script italic">Straight from Nature</span>
            </h1>
            <p className="text-lg md:text-xl text-primary-foreground/90 max-w-lg leading-relaxed">
              Experience the authentic taste of traditional, chemical-free jaggery products handcrafted by Sri Yuva Kesari Society.
            </p>
            <div className="flex gap-4 pt-4">
              <Link href="/products">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-white rounded-full px-8 h-14 text-lg shadow-lg shadow-accent/20">
                  Shop Now <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/about">
                <Button size="lg" variant="outline" className="border-white text-primary hover:bg-white hover:text-primary rounded-full px-8 h-14 text-lg bg-white/10 backdrop-blur-sm">
                  Our Story
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Leaf, title: "100% Organic", desc: "Sourced from naturally grown sugarcane farms without harmful chemicals." },
              { icon: ShieldCheck, title: "Quality Assured", desc: "Lab tested for purity and nutritional value. No artificial preservatives." },
              { icon: Truck, title: "Fast Delivery", desc: "Delivered fresh to your doorstep with eco-friendly packaging." },
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card p-8 rounded-2xl border border-border/50 shadow-sm hover:shadow-md transition-shadow text-center"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold font-display mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-secondary/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <span className="text-accent font-bold tracking-wider uppercase text-sm mb-2 block">Our Bestsellers</span>
              <h2 className="text-4xl font-display font-bold text-foreground">Featured Products</h2>
            </div>
            <Link href="/products">
              <Button variant="link" className="text-primary font-bold group">
                View All Products <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="bg-card h-96 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-black/10 skew-x-12"></div>
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">Why Choose Our Bella?</h2>
              <div className="space-y-6">
                <p className="text-lg opacity-90 leading-relaxed">
                  Our jaggery (Bella) is more than just a sweetener; it's a tradition. Made using age-old techniques that preserve the natural minerals and vitamins.
                </p>
                <ul className="space-y-4">
                  {["Rich in Iron and Minerals", "Boosts Immunity Naturally", "Aids Digestion", "Detoxifies the Liver"].map((benefit, i) => (
                    <li key={i} className="flex items-center gap-3">
                      <CheckCircle className="w-6 h-6 text-accent flex-shrink-0" />
                      <span className="text-lg">{benefit}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-6">
                  <Link href="/about">
                    <Button className="bg-white text-primary hover:bg-white/90 rounded-full px-8 py-6 text-lg font-bold">
                      Learn More About Us
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-accent rounded-2xl transform rotate-3"></div>
              {/* Using Unsplash for jaggery/natural product vibe */}
              {/* Jaggery/sugar cane cubes */}
              <img 
                src="https://images.unsplash.com/photo-1587326442656-78e8b61e2920?q=80&w=1000&auto=format&fit=crop" 
                alt="Premium Jaggery" 
                className="relative rounded-2xl shadow-2xl transform -rotate-3 hover:rotate-0 transition-transform duration-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4 md:px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-display font-bold mb-4">What Our Customers Say</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Join thousands of happy families who have switched to a healthier lifestyle with Sri Yuva Kesari products.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { name: "Priya S.", role: "Homemaker", text: "The quality of the jaggery powder is unmatched. My kids love the taste, and I love that it's healthy!" },
              { name: "Dr. Rajesh K.", role: "Ayurvedic Expert", text: "I highly recommend Sri Yuva Kesari for their authentic preparation method. It retains all medicinal properties." },
              { name: "Anitha M.", role: "Yoga Instructor", text: "Perfect natural sweetener for my daily teas and desserts. The liquid jaggery is so convenient to use." },
            ].map((testimonial, i) => (
              <div key={i} className="bg-card p-8 rounded-2xl shadow-sm border border-border/50 relative">
                <div className="text-accent text-6xl font-serif absolute top-4 right-6 opacity-20">"</div>
                <p className="text-lg text-foreground/80 mb-6 italic">"{testimonial.text}"</p>
                <div>
                  <h4 className="font-bold text-lg">{testimonial.name}</h4>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
      
      {/* Floating WhatsApp Button */}
      <a 
        href="https://wa.me/1234567890" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-300 flex items-center justify-center"
        title="Chat on WhatsApp"
      >
        <svg viewBox="0 0 24 24" className="w-8 h-8 fill-current">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
        </svg>
      </a>
    </div>
  );
}
