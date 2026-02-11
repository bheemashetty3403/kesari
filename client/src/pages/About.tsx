import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { motion } from "framer-motion";

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Header */}
      <div className="bg-primary pt-32 pb-20 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=2074&auto=format&fit=crop')] bg-cover bg-center opacity-20"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h1 className="text-5xl font-display font-bold mb-4">Our Story</h1>
          <p className="text-xl max-w-2xl mx-auto opacity-90">Rooted in tradition, growing with nature.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto space-y-12">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="prose prose-lg prose-headings:font-display prose-headings:text-primary max-w-none"
          >
            <h2>Who We Are</h2>
            <p>
              Sri Yuva Kesari Society is a community-driven initiative dedicated to bringing you the finest quality organic jaggery products. 
              Founded with the vision of promoting sustainable agriculture and healthy living, we work directly with local farmers who 
              practice chemical-free farming methods.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="bg-card p-8 rounded-2xl border border-border shadow-sm"
            >
              <h3 className="text-2xl font-display font-bold text-primary mb-4">Our Mission</h3>
              <p className="text-muted-foreground leading-relaxed">
                To provide authentic, pure, and nutritious jaggery products while supporting the livelihoods of organic sugarcane farmers 
                and preserving traditional jaggery-making techniques.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="bg-card p-8 rounded-2xl border border-border shadow-sm"
            >
              <h3 className="text-2xl font-display font-bold text-primary mb-4">Our Vision</h3>
              <p className="text-muted-foreground leading-relaxed">
                A world where every household has access to chemical-free natural sweeteners, leading to healthier generations and a greener planet.
              </p>
            </motion.div>
          </div>

          <motion.div 
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             className="bg-secondary/30 p-10 rounded-3xl"
          >
            <h2 className="text-3xl font-display font-bold text-center mb-8">Our Process</h2>
            <div className="grid md:grid-cols-3 gap-8 text-center">
              <div>
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-2xl font-bold text-primary mx-auto mb-4 shadow-sm">1</div>
                <h4 className="font-bold text-lg mb-2">Organic Farming</h4>
                <p className="text-sm text-muted-foreground">We source sugarcane only from certified organic farms that use natural fertilizers.</p>
              </div>
              <div>
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-2xl font-bold text-primary mx-auto mb-4 shadow-sm">2</div>
                <h4 className="font-bold text-lg mb-2">Traditional Processing</h4>
                <p className="text-sm text-muted-foreground">Juice extraction and boiling is done in iron vessels using plant-based clarificants (Okra stems).</p>
              </div>
              <div>
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-2xl font-bold text-primary mx-auto mb-4 shadow-sm">3</div>
                <h4 className="font-bold text-lg mb-2">Hygienic Packaging</h4>
                <p className="text-sm text-muted-foreground">Products are packed in food-grade, eco-friendly materials to retain freshness.</p>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
      <Footer />
    </div>
  );
}
