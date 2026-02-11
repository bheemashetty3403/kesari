import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProductCard } from "@/components/ProductCard";
import { useProducts } from "@/hooks/use-products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

export default function Products() {
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [search, setSearch] = useState("");
  const { data: products, isLoading } = useProducts({ category, search });

  const categories = ["Jaggery Powder", "Jaggery Cubes", "Liquid Jaggery", "Spiced Jaggery"];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Header */}
      <div className="bg-primary pt-32 pb-16 text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-display font-bold mb-4">Our Products</h1>
          <p className="text-lg opacity-80 max-w-2xl mx-auto">Explore our range of premium, organic jaggery products made with traditional care.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-6 justify-between items-center mb-10">
          <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto">
            <Button 
              variant={!category ? "default" : "outline"} 
              onClick={() => setCategory(undefined)}
              className="rounded-full"
            >
              All
            </Button>
            {categories.map((c) => (
              <Button 
                key={c}
                variant={category === c ? "default" : "outline"} 
                onClick={() => setCategory(c)}
                className="rounded-full whitespace-nowrap"
              >
                {c}
              </Button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Search products..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 rounded-full border-primary/20 focus:border-primary"
            />
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="bg-card h-96 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : products?.length === 0 ? (
          <div className="text-center py-20">
            <h3 className="text-2xl font-bold mb-2">No products found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {products?.map((product) => (
              <motion.div 
                layout 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                key={product.id}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
      <Footer />
    </div>
  );
}
